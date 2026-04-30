"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProductActions } from "@/components/product-actions";
import { getLikedProductIdsFromStorage, LIKES_UPDATED_EVENT } from "@/lib/likes";
import { getPrimaryMediaUrl, isVideoMedia } from "@/lib/media";

async function resolveLikedIds(): Promise<number[]> {
  const meRes = await fetch("/api/auth/me");
  const me = await meRes.json();
  if (me.user?.id) {
    const favRes = await fetch("/api/favorites");
    const favData = await favRes.json();
    return favData.favorites ?? [];
  }
  return getLikedProductIdsFromStorage();
}

export default function LikesPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const ids = await resolveLikedIds();
    const prodRes = await fetch("/api/products");
    const all = (await prodRes.json()) as ProductDTO[];
    const idSet = new Set(ids);
    setProducts(all.filter((p) => idSet.has(p.id)));
    setReady(true);
  }, []);

  useEffect(() => {
    refresh().catch(() => setReady(true));
  }, [refresh]);

  useEffect(() => {
    const onLikesChanged = () => {
      refresh().catch(() => {});
    };
    window.addEventListener(LIKES_UPDATED_EVENT, onLikesChanged);
    window.addEventListener("storage", onLikesChanged);
    return () => {
      window.removeEventListener(LIKES_UPDATED_EVENT, onLikesChanged);
      window.removeEventListener("storage", onLikesChanged);
    };
  }, [refresh]);

  return (
    <main className="min-h-screen bg-slate-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Liked products</h1>
            {!ready ? (
              <p className="mt-1 text-sm text-slate-500">Loading…</p>
            ) : (
              <p className="mt-1 text-sm text-fuchsia-700">
                {products.length === 0
                  ? "No likes yet — tap the heart on a product to save it here."
                  : `${products.length} saved ${products.length === 1 ? "item" : "items"}.`}
              </p>
            )}
          </div>
          <Link href="/products" className="text-sm text-pink-700">
            Browse products
          </Link>
        </div>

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
                    <Image src={primaryMediaUrl} alt={product.name} fill className="object-cover" />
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
