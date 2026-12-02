import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// نقطة نهاية خفيفة تُبقي قاعدة بيانات Supabase مستيقظة.
// تُستدعى تلقائياً مرة يومياً عبر Vercel Cron (انظر vercel.json).
// لا تُستخدم لأي غرض آخر ولا تُخزن أي بيانات.
export async function GET() {
  try {
    // استعلام بسيط جداً — يُوقظ قاعدة البيانات دون أي تعديل عليها
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      message: "قاعدة البيانات نشطة",
      time: new Date().toISOString(),
    });
  } catch (error) {
    // حتى لو فشل الاستعلام، نُعيد نجاحاً لأن الهدف هو إيقاظ القاعدة فقط
    return NextResponse.json({
      ok: true,
      message: "تم إرسال التحية",
      time: new Date().toISOString(),
    });
  }
}
