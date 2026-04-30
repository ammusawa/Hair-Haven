import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin";
import {
  createProduct,
  deleteProduct,
  listAdminProducts,
  updateProduct,
} from "@/lib/local-store";

const createSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(8),
  category: z.string().min(2),
  imageUrl: z.string().min(2),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  featured: z.boolean().optional(),
});

const updateSchema = createSchema.extend({
  id: z.number().int().positive(),
});

const deleteSchema = z.object({
  id: z.number().int().positive(),
});

export async function GET(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  const url = new URL(request.url);
  const query = (url.searchParams.get("search") ?? "").trim();
  const page = Math.max(Number(url.searchParams.get("page") ?? "1"), 1);
  const pageSize = Math.min(Math.max(Number(url.searchParams.get("pageSize") ?? "10"), 1), 50);
  const { total, products } = await listAdminProducts({ search: query, page, pageSize });
  return NextResponse.json({
    products,
    pagination: {
      total,
      page,
      pageSize,
      totalPages: Math.max(Math.ceil(total / pageSize), 1),
    },
  });
}

export async function POST(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = createSchema.parse(await request.json());
    const product = await createProduct({
      ...payload,
      featured: payload.featured ?? false,
    });
    return NextResponse.json({ product });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create product.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = updateSchema.parse(await request.json());
    const product = await updateProduct(payload.id, {
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      category: payload.category,
      imageUrl: payload.imageUrl,
      price: payload.price,
      stock: payload.stock,
      featured: payload.featured ?? false,
    });
    if (!product) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update product.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = deleteSchema.parse(await request.json());
    const deleted = await deleteProduct(payload.id);
    if (!deleted) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete product.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
