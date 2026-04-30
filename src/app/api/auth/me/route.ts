import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authCookieName, verifyAuthToken } from "@/lib/auth";

export async function GET() {
  try {
    const token = (await cookies()).get(authCookieName)?.value;
    if (!token) {
      return NextResponse.json({ user: null });
    }

    const user = await verifyAuthToken(token);
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}
