import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin";
import { listOrdersForAdmin, updateOrderStatus } from "@/lib/local-store";

const updateSchema = z.object({
  orderId: z.number().int().positive(),
  status: z.enum(["PENDING", "PAID", "SHIPPED", "EN_ROUTE", "DELIVERED", "CANCELLED"]),
});

export async function GET() {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const orders = await listOrdersForAdmin();
    return NextResponse.json({ orders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load admin orders.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = updateSchema.parse(await request.json());
    const updated = await updateOrderStatus(payload.orderId, payload.status);
    if (!updated) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update order.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
