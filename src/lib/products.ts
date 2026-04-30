import type { ProductRecord } from "@/lib/local-store";
import {
  findProductBySlug,
  listNewArrivals,
  listTopSellingProducts,
  queryProducts,
} from "@/lib/local-store";
import type { ProductDTO, TopProductDTO } from "@/lib/types";

const mapProduct = (product: ProductRecord): ProductDTO => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  description: product.description,
  category: product.category,
  imageUrl: product.imageUrl,
  price: Number(product.price),
  stock: product.stock,
  featured: product.featured,
});

type ProductFilters = {
  search?: string;
  category?: string;
};

export async function getProducts(filters?: ProductFilters) {
  const products = await queryProducts(filters);
  return products.map(mapProduct);
}

export async function getProductBySlug(slug: string) {
  const product = await findProductBySlug(slug);
  return product ? mapProduct(product) : null;
}

export async function getNewArrivals(limit = 5) {
  const products = await listNewArrivals(limit);
  return products.map(mapProduct);
}

export async function getTopSellingProducts(limit = 5): Promise<TopProductDTO[]> {
  const items = await listTopSellingProducts(limit);
  return items.map((item) => ({ ...mapProduct(item.product), unitsSold: item.unitsSold }));
}
