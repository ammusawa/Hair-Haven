import type { CartItem } from "@/lib/types";

export const CART_UPDATED_EVENT = "hair-haven-cart-updated";

export function getCartItemsFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem("hair_haven_cart");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function getCartItemCount(): number {
  return getCartItemsFromStorage().reduce((sum, item) => sum + item.quantity, 0);
}

export function notifyCartUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}
