import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin";
import { getHomeHeroMedia, saveHomeHeroMedia } from "@/lib/local-store";

const schema = z.object({
  items: z
    .array(
      z.object({
        src: z.string().min(1),
        alt: z.string().min(1),
      }),
    )
    .min(1)
    .max(12),
});

export async function GET() {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  const items = await getHomeHeroMedia();
  return NextResponse.json({ items });
}

export async function PUT(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = schema.parse(await request.json());
    const items = await saveHomeHeroMedia(payload.items);
    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save Home Hero media.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
