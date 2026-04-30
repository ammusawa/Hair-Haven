import { NextResponse } from "next/server";
import { z } from "zod";
import { addFavorite, listFavoriteProductIds, removeFavorite } from "@/lib/local-store";
import { getRequestUser } from "@/lib/request-user";

const schema = z.object({ productId: z.number().int().positive() });

export async function GET() {
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ favorites: [] });

  const favorites = await listFavoriteProductIds(user.id);
  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ message: "Unauthorized." }, { status: 401 });

  try {
    const payload = schema.parse(await request.json());
    await addFavorite(user.id, payload.productId);
    return NextResponse.json({ message: "Added to favorites." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to add favorite.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ message: "Unauthorized." }, { status: 401 });

  try {
    const payload = schema.parse(await request.json());
    await removeFavorite(user.id, payload.productId);
    return NextResponse.json({ message: "Removed from favorites." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to remove favorite.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
