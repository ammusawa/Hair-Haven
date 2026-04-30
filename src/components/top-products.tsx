import Image from "next/image";
import Link from "next/link";
import type { TopProductDTO } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { getPrimaryMediaUrl, isVideoMedia } from "@/lib/media";

type Props = {
  products: TopProductDTO[];
};

export function TopProducts({ products }: Props) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-fuchsia-950">Top Products</h2>
        <p className="text-sm text-fuchsia-700">Best-selling favorites from our customers</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {products.map((product, index) => {
          const primaryMediaUrl = getPrimaryMediaUrl(product.imageUrl);
          return (
          <Link
            key={product.id}
            href={`/products/${product.slug}`}
            className="group relative overflow-hidden rounded-xl border border-fuchsia-100 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="pointer-events-none absolute -inset-y-6 -left-24 w-20 rotate-12 bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-0 blur-sm transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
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
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 180px"
                  className="object-cover"
                />
              )}
            </div>
            <p className="text-[11px] text-fuchsia-700">#{index + 1} Top seller</p>
            <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-fuchsia-950">
              {product.name}
            </h3>
            <p className="mt-1 text-xs text-slate-600">{formatCurrency(product.price)}</p>
            <p className="mt-1 text-xs text-pink-700">{product.unitsSold} sold</p>
          </Link>
          );
        })}
      </div>
    </section>
  );
}
