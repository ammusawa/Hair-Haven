"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { getPrimaryMediaUrl, isVideoMedia } from "@/lib/media";

type Props = {
  products: ProductDTO[];
};

export function NewArrivals({ products }: Props) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (products.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % products.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [products.length]);

  if (products.length === 0) return null;
  const active = products[current];
  const activePrimaryMediaUrl = getPrimaryMediaUrl(active.imageUrl);

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-fuchsia-950">New Arrivals</h2>
        <Link href="/products" className="text-sm font-medium text-fuchsia-700">
          View all products
        </Link>
      </div>

      <div className="grid gap-4 rounded-2xl border border-fuchsia-100 bg-white p-4 shadow-sm md:grid-cols-[1.2fr_1fr]">
        <article className="relative overflow-hidden rounded-xl border border-fuchsia-100 bg-fuchsia-50">
          <div className="relative h-64 md:h-72">
            {isVideoMedia(activePrimaryMediaUrl) ? (
              <video
                src={activePrimaryMediaUrl}
                className="h-full w-full object-cover"
                muted
                autoPlay
                loop
                playsInline
              />
            ) : (
              <Image
                src={activePrimaryMediaUrl}
                alt={active.name}
                fill
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover transition duration-700 animate-[pulse_4s_ease-in-out_infinite]"
              />
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 text-white">
            <p className="text-xs uppercase tracking-wide">{active.category}</p>
            <h3 className="text-xl font-semibold">{active.name}</h3>
            <p className="text-sm">{formatCurrency(active.price)}</p>
          </div>
        </article>

        <div className="grid gap-3">
          {products.map((product, index) => {
            const primaryMediaUrl = getPrimaryMediaUrl(product.imageUrl);
            return (
            <button
              key={product.id}
              type="button"
              onClick={() => setCurrent(index)}
              className={`flex items-center gap-3 rounded-lg border p-2 text-left transition ${
                index === current
                  ? "border-fuchsia-300 bg-fuchsia-50"
                  : "border-slate-200 bg-white hover:border-fuchsia-200"
              }`}
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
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
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </div>
              <div>
                <p className="text-xs text-fuchsia-700">{product.category}</p>
                <p className="text-sm font-medium text-slate-900">{product.name}</p>
                <p className="text-xs text-slate-700">{formatCurrency(product.price)}</p>
              </div>
            </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
