import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin";
import {
  createUser,
  deleteUserById,
  findUserByEmail,
  findUserById,
  listUsers,
  updateUserById,
} from "@/lib/local-store";

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["BUYER", "ADMIN"]).default("BUYER"),
});

const updateSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["BUYER", "ADMIN"]).optional(),
});

const deleteSchema = z.object({
  id: z.number().int().positive(),
});

export async function GET() {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  const users = await listUsers();
  return NextResponse.json({
    users: users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })),
  });
}

export async function POST(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = createSchema.parse(await request.json());
    const existing = await findUserByEmail(payload.email);
    if (existing) {
      return NextResponse.json({ message: "Email already exists." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await createUser({
      name: payload.name,
      email: payload.email,
      role: payload.role,
      passwordHash,
    });
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create user.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = updateSchema.parse(await request.json());
    const target = await findUserById(payload.id);
    if (!target) return NextResponse.json({ message: "User not found." }, { status: 404 });

    if (payload.email && payload.email.toLowerCase() !== target.email.toLowerCase()) {
      const duplicate = await findUserByEmail(payload.email);
      if (duplicate) {
        return NextResponse.json({ message: "Email already exists." }, { status: 400 });
      }
    }

    const updated = await updateUserById(payload.id, {
      name: payload.name,
      email: payload.email,
      role: payload.role,
      passwordHash: payload.password ? await bcrypt.hash(payload.password, 10) : undefined,
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update user.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = deleteSchema.parse(await request.json());
    if (payload.id === admin.id) {
      return NextResponse.json({ message: "You cannot delete your own account." }, { status: 400 });
    }

    const allUsers = await listUsers();
    const target = allUsers.find((user) => user.id === payload.id);
    if (!target) return NextResponse.json({ message: "User not found." }, { status: 404 });

    if (target.role === "ADMIN") {
      const adminCount = allUsers.filter((user) => user.role === "ADMIN").length;
      if (adminCount <= 1) {
        return NextResponse.json({ message: "Cannot delete the last admin user." }, { status: 400 });
      }
    }

    await deleteUserById(payload.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete user.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
