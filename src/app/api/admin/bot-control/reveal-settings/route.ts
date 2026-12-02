import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { withErrorHandler, UnauthorizedError } from "@/lib/errors";
import { z } from "zod";

const ACCESS_SECRET = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET!);

const ENABLED_KEY = "bot_reveal_usernames_enabled";
const PASSWORD_KEY = "bot_reveal_usernames_password";

const schema = z
  .object({
    enabled: z.boolean().optional(),
    password: z
      .string()
      .min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل")
      .optional(),
  })
  .refine((v) => v.enabled !== undefined || v.password !== undefined, {
    message: "لا يوجد شيء لتحديثه",
  });

async function requireAdmin(): Promise<string> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("__Host-accessToken")?.value;
  if (!accessToken) throw new UnauthorizedError();

  const { payload } = await jwtVerify(accessToken, ACCESS_SECRET);
  if (payload.role !== "ADMIN") throw new UnauthorizedError();
  return payload.sub as string;
}

async function getSettings() {
  const [enabledRow, passwordRow] = await Promise.all([
    prisma.systemConfig.findUnique({ where: { key: ENABLED_KEY } }),
    prisma.systemConfig.findUnique({ where: { key: PASSWORD_KEY } }),
  ]);
  return {
    enabled: enabledRow?.value === "true",
    hasPassword: Boolean(passwordRow?.value),
  };
}

export const GET = withErrorHandler(async function GET() {
  await requireAdmin();
  const settings = await getSettings();
  return NextResponse.json({ success: true, ...settings });
});

export const POST = withErrorHandler(async function POST(request: NextRequest) {
  const adminId = await requireAdmin();

  const body = await request.json();
  const validation = schema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { success: false, message: validation.error.issues[0].message },
      { status: 400 },
    );
  }

  const { enabled, password } = validation.data;
  const ip = request.headers.get("x-forwarded-for") || "unknown";

  if (password) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.systemConfig.upsert({
      where: { key: PASSWORD_KEY },
      update: { value: passwordHash },
      create: { key: PASSWORD_KEY, value: passwordHash },
    });
  }

  if (enabled !== undefined) {
    if (enabled) {
      const existing = await prisma.systemConfig.findUnique({
        where: { key: PASSWORD_KEY },
      });
      if (!existing?.value) {
        return NextResponse.json(
          { success: false, message: "يجب تعيين باسورد إظهار اليوزرات أولاً" },
          { status: 400 },
        );
      }
    }
    await prisma.systemConfig.upsert({
      where: { key: ENABLED_KEY },
      update: { value: enabled ? "true" : "false" },
      create: { key: ENABLED_KEY, value: enabled ? "true" : "false" },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: adminId,
      action: "BOT_REVEAL_SETTINGS",
      severity: password ? "WARNING" : "INFO",
      description: `تحديث إعدادات إظهار يوزرات البوت (${[
        enabled !== undefined ? (enabled ? "تفعيل" : "إيقاف") : null,
        password ? "تغيير الباسورد" : null,
      ]
        .filter(Boolean)
        .join(" + ")})`,
      ipAddress: ip,
      metadata: { enabled, passwordChanged: Boolean(password) },
    },
  });

  const settings = await getSettings();
  return NextResponse.json({
    success: true,
    message: "تم حفظ الإعدادات بنجاح",
    ...settings,
  });
});
