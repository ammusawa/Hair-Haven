import { NextResponse } from "next/server";
import { z } from "zod";
import { markOrderPaid } from "@/lib/local-store";

const schema = z.object({
  orderId: z.number().int().positive(),
  reference: z.string().min(3),
});

export async function POST(request: Request) {
  try {
    const payload = schema.parse(await request.json());
    const order = await markOrderPaid(payload.orderId, payload.reference);
    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to mark order as paid.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
