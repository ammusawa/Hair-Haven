import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authCookieName, signAuthToken } from "@/lib/auth";
import { findUserByEmail } from "@/lib/local-store";

const PRIMARY_ADMIN_EMAIL = "ilham@hairhaven.ng";

const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const payload = adminLoginSchema.parse(await request.json());
    const user = await findUserByEmail(payload.email);

    if (!user) {
      return NextResponse.json({ message: "Invalid admin email or password." }, { status: 401 });
    }

    const isValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ message: "Invalid admin email or password." }, { status: 401 });
    }

    const configured = process.env.ADMIN_EMAILS ?? "";
    const allowedEmails = configured
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const isBootstrapAdminEmail =
      user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL || allowedEmails.includes(user.email.toLowerCase());

    if (user.role !== "ADMIN" && !isBootstrapAdminEmail) {
      return NextResponse.json(
        { message: "Admin access only. Please login with an admin account." },
        { status: 403 },
      );
    }

    const adminUser = {
      ...user,
      role: "ADMIN" as const,
    };

    const token = await signAuthToken({
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
    });

    const response = NextResponse.json({
      user: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role },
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
