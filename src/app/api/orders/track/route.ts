import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/local-store";

function parseTrackId(trackId: string) {
  const match = /^HH-(\d+)-(\d{4})$/i.exec(trackId.trim());
  if (!match) return null;
  return {
    orderId: Number(match[1]),
    year: Number(match[2]),
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const trackId = (url.searchParams.get("trackId") ?? "").trim();
  if (!trackId) {
    return NextResponse.json({ message: "Track ID is required." }, { status: 400 });
  }

  const parsed = parseTrackId(trackId);
  if (!parsed) {
    return NextResponse.json({ message: "Invalid Track ID format." }, { status: 400 });
  }

  try {
    const order = await getOrderById(parsed.orderId);

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }
    if (new Date(order.createdAt).getFullYear() !== parsed.year) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      order: {
        ...order,
        trackingId: `HH-${order.id}-${new Date(order.createdAt).getFullYear()}`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to track order.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
