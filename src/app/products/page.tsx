import Link from "next/link";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProductActions } from "@/components/product-actions";
import { getNewArrivals, getProducts } from "@/lib/products";
import { formatCurrency } from "@/lib/currency";
import { getPrimaryMediaUrl, isVideoMedia } from "@/lib/media";

type PageProps = {
  searchParams?: Promise<{ search?: string; category?: string; brand?: string; new?: string }>;
};

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const search = params.search ?? "";
  const category = params.category ?? "All";
  const isNewOnly = params.new === "1" || params.new === "true";

  const products = isNewOnly
    ? await getNewArrivals(10)
    : await getProducts({ search, category });

  return (
    <main className="min-h-screen bg-slate-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">
            {isNewOnly ? "New!" : "All Products"}
          </h1>
          <Link href="/" className="text-sm text-pink-700">
            Back to home
          </Link>
        </div>
        {isNewOnly && (
          <p className="mb-4 text-sm text-fuchsia-700">
            The 10 most recently added products.
          </p>
        )}
        {!isNewOnly && (search || (category && category !== "All")) && (
          <p className="mb-4 text-sm text-fuchsia-700">
            Showing results
            {search ? ` for "${search}"` : ""}
            {category && category !== "All" ? ` in ${category}` : ""}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const primaryMediaUrl = getPrimaryMediaUrl(product.imageUrl);
            return (
            <article
              key={product.id}
              className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
            >
              <div className="relative mb-2 h-28 overflow-hidden rounded-lg bg-slate-100">
                {isVideoMedia(primaryMediaUrl) ? (
                  <video
                    src={primaryMediaUrl}
                    className="h-full w-full object-cover"
                    muted
                    autoPlay
                    loop
                    playsInline
                  />
                ) : (
                  <Image
                    src={primaryMediaUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <p className="text-sm text-pink-700">{product.category}</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">{product.name}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">{product.description}</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{formatCurrency(product.price)}</p>
              <ProductActions product={product} />
            </article>
            );
          })}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
