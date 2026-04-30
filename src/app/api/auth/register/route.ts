import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createUser, findUserByEmail } from "@/lib/local-store";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const payload = registerSchema.parse(await request.json());
    const existing = await findUserByEmail(payload.email);

    if (existing) {
      return NextResponse.json({ message: "Email already exists." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await createUser({
      name: payload.name,
      email: payload.email,
      passwordHash,
    });

    return NextResponse.json({
      message: "Account created. Please sign in with your email and password.",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to register.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
