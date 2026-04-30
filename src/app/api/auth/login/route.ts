import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authCookieName, signAuthToken } from "@/lib/auth";
import { findUserByEmail } from "@/lib/local-store";

const PRIMARY_ADMIN_EMAIL = "ilham@hairhaven.ng";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const payload = loginSchema.parse(await request.json());
    const user = await findUserByEmail(payload.email);

    if (!user) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const isValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const configured = process.env.ADMIN_EMAILS ?? "";
    const allowedEmails = configured
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const isBootstrapAdmin =
      user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL ||
      allowedEmails.includes(user.email.toLowerCase());
    const resolvedRole = user.role === "ADMIN" || isBootstrapAdmin ? "ADMIN" : "BUYER";

    const token = await signAuthToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: resolvedRole,
    });
    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: resolvedRole },
    });
    response.cookies.set(authCookieName, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to login.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
