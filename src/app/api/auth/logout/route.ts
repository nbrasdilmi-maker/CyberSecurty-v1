import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SessionService } from "@/services/auth/SessionService";
import { withErrorHandler } from "@/lib/errors";

export const POST = withErrorHandler(async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("__Secure-refreshToken")?.value;
  await SessionService.logout(refreshToken || "");

  const response = NextResponse.json({
    success: true,
    message: "تم تسجيل الخروج بنجاح",
  });

  // حذف الكوكيز صراحةً مع نفس إعدادات الأمان المستخدمة عند إنشائها
  response.cookies.set("__Host-accessToken", "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
  response.cookies.set("__Secure-refreshToken", "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  // منع تخزين استجابة تسجيل الخروج في الذاكرة المؤقتة
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
});
