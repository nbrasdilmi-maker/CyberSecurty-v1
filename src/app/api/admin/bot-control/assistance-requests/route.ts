import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import redis from "@/lib/redis";
import { withErrorHandler, UnauthorizedError } from "@/lib/errors";

const ACCESS_SECRET = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET!);

export const GET = withErrorHandler(async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("__Host-accessToken")?.value;
  if (!accessToken) throw new UnauthorizedError();

  const { payload } = await jwtVerify(accessToken, ACCESS_SECRET);
  if (payload.role !== "ADMIN") throw new UnauthorizedError();

  const userIds = await redis.smembers("tig:assistance:list");
  const requests: any[] = [];
  for (const userId of userIds) {
    const raw = await redis.get<string>(`tig:assistance:${userId}`);
    if (raw) {
      requests.push(JSON.parse(raw));
    } else {
      await redis.srem("tig:assistance:list", userId);
    }
  }
  requests.sort((a, b) => b.requestedAt - a.requestedAt);
  return NextResponse.json({ success: true, requests });
});
