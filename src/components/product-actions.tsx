"use client";

import Link from "next/link";
import { useState } from "react";
import type { CartItem, ProductDTO } from "@/lib/types";
import { notifyCartUpdated } from "@/lib/cart";
import { LIKES_STORAGE_KEY, notifyLikesUpdated } from "@/lib/likes";
import { CartFeedbackModal } from "@/components/cart-feedback-modal";

type Props = {
  product: ProductDTO;
};

export function ProductActions({ product }: Props) {
  const [liked, setLiked] = useState(() => {
    if (typeof window === "undefined") return false;
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return false;
    try {
      const ids = JSON.parse(raw) as number[];
      return ids.includes(product.id);
    } catch {
      return false;
    }
  });
  const [feedback, setFeedback] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);

  const persistLike = (nextLiked: boolean) => {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    const ids = raw ? ((JSON.parse(raw) as number[]) ?? []) : [];
    const next = nextLiked ? Array.from(new Set([...ids, product.id])) : ids.filter((id) => id !== product.id);
    window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(next));
    setLiked(nextLiked);
    notifyLikesUpdated();
  };

  const addToCart = () => {
    const raw = window.localStorage.getItem("hair_haven_cart");
    const items = raw ? ((JSON.parse(raw) as CartItem[]) ?? []) : [];
    const existing = items.find((item) => item.product.id === product.id);

    const next = existing
      ? items.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, product.stock),
              }
            : item,
        )
      : [...items, { product, quantity: 1 }];

    window.localStorage.setItem("hair_haven_cart", JSON.stringify(next));
    notifyCartUpdated();
    setFeedback(`${product.name} added to your cart.`);
    setShowFeedback(true);
  };

  const buyNow = () => {
    addToCart();
    window.location.href = "/cart";
  };

  return (
    <div className="mt-3">
      <div className="flex items-center gap-2">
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
        onClick={() => persistLike(!liked)}
        aria-label={liked ? "Unlike product" : "Like product"}
        title={liked ? "Unlike" : "Like"}
        className="rounded-md border border-pink-200 p-1.5 text-pink-700"
      >
        {liked ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
            <path d="M12 21s-6.7-4.4-9.6-8.1C-.6 8.8 2 3 6.8 3c2.1 0 4 1.1 5.2 2.8C13.2 4.1 15.1 3 17.2 3 22 3 24.6 8.8 21.6 12.9 18.7 16.6 12 21 12 21z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12.1 8.64l-.1.1-.11-.1C10.14 6.94 7.2 7.24 5.5 9.28c-1.63 1.97-1.4 4.89.52 6.6L12 21l5.98-5.12c1.92-1.71 2.15-4.63.52-6.6-1.7-2.04-4.64-2.34-6.4-.64z" />
          </svg>
        )}
      </button>
      <button
        type="button"
        onClick={addToCart}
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
        onClick={buyNow}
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
      {feedback && (
        <CartFeedbackModal
          open={showFeedback}
          message={feedback}
          onClose={() => {
            setShowFeedback(false);
            setFeedback("");
          }}
        />
      )}
    </div>
  );
}
