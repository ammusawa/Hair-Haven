import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { findUserByEmail, updateUserPasswordById } from "@/lib/local-store";

const forgotPasswordSchema = z.object({
  email: z.string().email(),
  newPassword: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const payload = forgotPasswordSchema.parse(await request.json());
    const user = await findUserByEmail(payload.email);
    if (!user) {
      return NextResponse.json({ message: "No account found with that email." }, { status: 404 });
    }

    const passwordHash = await bcrypt.hash(payload.newPassword, 10);
    await updateUserPasswordById(user.id, passwordHash);

    return NextResponse.json({ message: "Password reset successful. Please login." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reset password.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
