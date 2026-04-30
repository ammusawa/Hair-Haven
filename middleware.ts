import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const AUTH_COOKIE = "hair_haven_auth";
const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "dev-secret-change-this-in-production",
);

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!path.startsWith("/admin")) {
    return NextResponse.next();
  }

  if (path === "/admin/login") {
    const token = request.cookies.get(AUTH_COOKIE)?.value;
    if (!token) return NextResponse.next();

    try {
      const { payload } = await jwtVerify(token, secret);
      const role = payload.role as string | undefined;
      if (role === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    } catch {
      return NextResponse.next();
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    const role = payload.role as string | undefined;
    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
