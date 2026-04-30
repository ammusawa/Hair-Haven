import { NextResponse } from "next/server";
import { getNewArrivals, getProducts } from "@/lib/products";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const limitParam = Number(searchParams.get("limit") ?? "0");
    const isNewOnly = searchParams.get("new") === "1" || searchParams.get("new") === "true";

    const products = isNewOnly
      ? await getNewArrivals(
          Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 10,
        )
      : await getProducts({ search, category });
    const limited =
      !isNewOnly && Number.isFinite(limitParam) && limitParam > 0
        ? products.slice(0, limitParam)
        : products;
    return NextResponse.json(limited);
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json(
      { message: "Unable to fetch products." },
      { status: 500 },
    );
  }
}
