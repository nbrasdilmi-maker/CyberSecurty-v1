import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { revealVerifyRateLimiter } from "@/lib/ratelimit";
import { withErrorHandler, UnauthorizedError } from "@/lib/errors";
import { z } from "zod";

const ACCESS_SECRET = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET!);

const PASSWORD_KEY = "bot_reveal_usernames_password";
const ENABLED_KEY = "bot_reveal_usernames_enabled";

const schema = z.object({
  password: z.string().min(1, "أدخل كلمة المرور"),
});

export const POST = withErrorHandler(async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("__Host-accessToken")?.value;
  if (!accessToken) throw new UnauthorizedError();

  const { payload } = await jwtVerify(accessToken, ACCESS_SECRET);
  if (payload.role !== "ADMIN") throw new UnauthorizedError();
  const adminId = payload.sub as string;

  const ip = request.headers.get("x-forwarded-for") || "unknown";
  const { success: allowed } = await revealVerifyRateLimiter.limit(
    `${adminId}:${ip}`,
  );
  if (!allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "محاولات كثيرة. انتظر 15 دقيقة ثم حاول مجدداً.",
      },
      { status: 429 },
    );
  }

  const body = await request.json();
  const validation = schema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { success: false, message: validation.error.issues[0].message },
      { status: 400 },
    );
  }

  const [enabledRow, passwordRow] = await Promise.all([
    prisma.systemConfig.findUnique({ where: { key: ENABLED_KEY } }),
    prisma.systemConfig.findUnique({ where: { key: PASSWORD_KEY } }),
  ]);

  if (enabledRow?.value !== "true") {
    return NextResponse.json(
      { success: false, message: "خاصية إخفاء اليوزرات غير مفعلة" },
      { status: 400 },
    );
  }

  if (!passwordRow?.value) {
    return NextResponse.json(
      { success: false, message: "لم يتم تعيين باسورد إظهار اليوزرات" },
      { status: 400 },
    );
  }

  const matches = await bcrypt.compare(validation.data.password, passwordRow.value);
  if (!matches) {
    return NextResponse.json(
      { success: false, message: "باسورد خاطئ" },
      { status: 401 },
    );
  }

  return NextResponse.json({ success: true });
});
