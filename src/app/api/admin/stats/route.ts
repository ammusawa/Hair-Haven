import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/admin";
import { getAdminStats } from "@/lib/local-store";

export async function GET() {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  const { ordersCount, revenue, lowStockCount, productsCount } = await getAdminStats();

  return NextResponse.json({
    ordersCount,
    revenue,
    lowStockCount,
    productsCount,
  });
}
