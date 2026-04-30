import { NextResponse } from "next/server";
import { listOrdersByUser } from "@/lib/local-store";
import { getRequestUser } from "@/lib/request-user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getRequestUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const orders = await listOrdersByUser(user.id);

  const normalizedOrders = orders.map((order) => ({
    ...order,
    trackingId: `HH-${order.id}-${new Date(order.createdAt).getFullYear()}`,
  }));

  return NextResponse.json({ orders: normalizedOrders });
}
