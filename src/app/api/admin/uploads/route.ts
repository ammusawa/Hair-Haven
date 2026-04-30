import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/admin";

const ALLOWED_MIME_PREFIX = ["image/", "video/"];

function sanitizeExt(filename: string) {
  const ext = path.extname(filename || "").toLowerCase();
  if (!ext) return ".bin";
  return ext.replace(/[^a-z0-9.]/g, "") || ".bin";
}

export async function POST(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const formData = await request.formData();
    const media = formData.get("media");
    if (!(media instanceof File)) {
      return NextResponse.json({ message: "Media file is required." }, { status: 400 });
    }

    const isAllowed = ALLOWED_MIME_PREFIX.some((prefix) => media.type.startsWith(prefix));
    if (!isAllowed) {
      return NextResponse.json(
        { message: "Only image and video uploads are allowed." },
        { status: 400 },
      );
    }

    const bytes = await media.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const extension = sanitizeExt(media.name);
    const fileName = `${Date.now()}-${randomUUID()}${extension}`;
    const relativeDir = path.join("uploads", "products");
    const absoluteDir = path.join(process.cwd(), "public", relativeDir);

    await mkdir(absoluteDir, { recursive: true });
    await writeFile(path.join(absoluteDir, fileName), buffer);

    return NextResponse.json({
      url: `/${relativeDir.replace(/\\/g, "/")}/${fileName}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to upload media.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
