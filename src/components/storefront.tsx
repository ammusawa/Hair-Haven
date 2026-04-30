"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProductDTO } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { useEffect } from "react";
import type { CartItem } from "@/lib/types";
import { notifyCartUpdated } from "@/lib/cart";
import { LIKES_STORAGE_KEY, notifyLikesUpdated } from "@/lib/likes";
import { CartFeedbackModal } from "@/components/cart-feedback-modal";
import { getPrimaryMediaUrl, isVideoMedia } from "@/lib/media";

type Props = {
  products: ProductDTO[];
  initialSearch?: string;
  initialCategory?: string;
  topProductIds?: number[];
};

export function Storefront({
  products,
  initialSearch = "",
  initialCategory = "All",
  topProductIds = [],
}: Props) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState<string>("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.category)))],
    [products],
  );

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const inCategory = category === "All" || product.category === category;
      const term = search.trim().toLowerCase();
      const inSearch =
        term.length === 0 ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term);
      return inCategory && inSearch;
    });
  }, [products, search, category]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const rawCart = window.localStorage.getItem("hair_haven_cart");
      if (rawCart) {
        try {
          setCart(JSON.parse(rawCart) as CartItem[]);
        } catch {
          setCart([]);
        }
      }

      const rawLikes = window.localStorage.getItem(LIKES_STORAGE_KEY);
      if (rawLikes) {
        try {
          setLikedIds(JSON.parse(rawLikes) as number[]);
        } catch {
          setLikedIds([]);
        }
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("hair_haven_cart", JSON.stringify(cart));
    notifyCartUpdated();
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    notifyLikesUpdated();
  }, [likedIds, hydrated]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => {
        const loggedIn = Boolean(data.user?.id);
        setIsLoggedIn(loggedIn);
        if (loggedIn) {
          return fetch("/api/favorites")
            .then((res) => res.json())
            .then((favData) => setLikedIds(favData.favorites ?? []));
        }
      })
      .catch(() => setIsLoggedIn(false));
  }, []);

  const total = useMemo(
    () =>
      cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart],
  );

  const addToCart = (product: ProductDTO) => {
    setStatus(`${product.name} added to your cart.`);
    setShowFeedback(true);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const toggleLike = async (productId: number) => {
    const liked = likedIds.includes(productId);
    setLikedIds((prev) =>
      liked ? prev.filter((id) => id !== productId) : [...prev, productId],
    );

    if (!isLoggedIn) {
      return;
    }

    await fetch("/api/favorites", {
      method: liked ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[2fr_1fr]">
      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-fuchsia-900">Featured Beauty Collection</h2>
        <p className="text-sm text-fuchsia-700">
          Discover nourishing picks curated for women embracing healthy, expressive hair.
        </p>
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[2fr_1fr]">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => {
            const primaryMediaUrl = getPrimaryMediaUrl(product.imageUrl);
            return (
            <article
              key={product.id}
              className="group relative overflow-hidden rounded-xl border border-rose-100 bg-gradient-to-b from-white via-rose-50/30 to-fuchsia-50/40 p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-fuchsia-200 hover:shadow-[0_12px_30px_rgba(217,70,239,0.16)]"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-300 via-fuchsia-300 to-rose-300 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="pointer-events-none absolute -inset-y-6 -left-24 w-20 rotate-12 bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-0 blur-sm transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
              {topProductIds.includes(product.id) && (
                <div className="mb-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[11px] font-medium text-amber-700">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                    <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" />
                  </svg>
                  Top Product
                </div>
              )}
              <div className="relative mb-2 h-32 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-rose-100 transition-all duration-300 group-hover:ring-fuchsia-200">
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
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <p className="text-sm text-fuchsia-700">{product.category}</p>
              <h3 className="mt-1 text-base font-semibold text-fuchsia-950">{product.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">{product.description}</p>
              <div className="mt-3 space-y-2">
                <p className="break-words text-sm font-semibold leading-tight text-slate-900">
                  {formatCurrency(product.price)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLike(product.id)}
                    aria-label={likedIds.includes(product.id) ? "Unlike product" : "Like product"}
                    title={likedIds.includes(product.id) ? "Unlike" : "Like"}
                    className="rounded-md border border-pink-200 p-1.5 text-pink-700"
                  >
                    {likedIds.includes(product.id) ? (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M12 21s-6.7-4.4-9.6-8.1C-.6 8.8 2 3 6.8 3c2.1 0 4 1.1 5.2 2.8C13.2 4.1 15.1 3 17.2 3 22 3 24.6 8.8 21.6 12.9 18.7 16.6 12 21 12 21z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M12.1 8.64l-.1.1-.11-.1C10.14 6.94 7.2 7.24 5.5 9.28c-1.63 1.97-1.4 4.89.52 6.6L12 21l5.98-5.12c1.92-1.71 2.15-4.63.52-6.6-1.7-2.04-4.64-2.34-6.4-.64z" />
                      </svg>
                    )}
                  </button>
                  <Link
                    href={`/products/${product.slug}`}
                    aria-label="View product details"
                    title="View details"
                    className="rounded-md border border-fuchsia-200 p-1.5 text-fuchsia-800"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    disabled={product.stock === 0}
                    aria-label={product.stock === 0 ? "Out of stock" : "Add to cart"}
                    title={product.stock === 0 ? "Out of stock" : "Add to cart"}
                    className="rounded-md bg-pink-600 p-1.5 text-white disabled:bg-slate-300"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="9" cy="20" r="1" />
                      <circle cx="17" cy="20" r="1" />
                      <path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.76L21 7H7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product);
                      window.location.href = "/cart";
                    }}
                    disabled={product.stock === 0}
                    aria-label={product.stock === 0 ? "Out of stock" : "Buy now"}
                    title={product.stock === 0 ? "Out of stock" : "Buy now"}
                    className="rounded-md bg-fuchsia-900 p-1.5 text-white disabled:bg-slate-300"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </section>

      <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-fuchsia-950">Cart Snapshot</h2>
        <p className="mt-2 text-sm text-slate-600">Cart total: {formatCurrency(total)}</p>
        <ul className="mt-4 space-y-2">
          {cart.length === 0 && <li className="text-sm text-slate-500">Your cart is empty.</li>}
          {cart.map((item) => (
            <li key={item.product.id} className="flex items-center justify-between text-sm">
              <span>
                {item.product.name} x {item.quantity}
              </span>
              <button
                type="button"
                className="text-pink-700"
                onClick={() => removeFromCart(item.product.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <Link
          href="/cart"
          className="mt-6 block w-full rounded-md bg-fuchsia-900 px-4 py-2 text-center text-sm font-semibold text-white"
        >
          Go to cart and checkout
        </Link>
      </aside>
      <CartFeedbackModal
        open={showFeedback}
        message={status}
        onClose={() => {
          setShowFeedback(false);
          setStatus("");
        }}
      />
    </div>
  );
}
