"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CartItem } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { notifyCartUpdated } from "@/lib/cart";

type CheckoutPayload = {
  customer: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  country: string;
  deliveryMethod: "PICKUP" | "DELIVERY";
  items: Array<{ productId: number; quantity: number }>;
};

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const raw = window.localStorage.getItem("hair_haven_cart");
      if (raw) {
        try {
          setCart(JSON.parse(raw) as CartItem[]);
        } catch {
          setCart([]);
        }
      }
      setIsReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => setIsLoggedIn(Boolean(data.user?.id)))
      .catch(() => setIsLoggedIn(false));
  }, []);
  const [deliveryMethod, setDeliveryMethod] = useState<"PICKUP" | "DELIVERY">("DELIVERY");

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart],
  );
  const deliveryFee = deliveryMethod === "DELIVERY" ? 2500 : 0;
  const total = subtotal + deliveryFee;

  const persistCart = (next: CartItem[]) => {
    setCart(next);
    window.localStorage.setItem("hair_haven_cart", JSON.stringify(next));
    notifyCartUpdated();
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;
    const next = cart.map((item) =>
      item.product.id === productId
        ? { ...item, quantity: Math.min(quantity, item.product.stock) }
        : item,
    );
    persistCart(next);
  };

  const removeItem = (productId: number) => {
    persistCart(cart.filter((item) => item.product.id !== productId));
  };

  const buildPayload = (form: FormData): CheckoutPayload => ({
    customer: String(form.get("customer") ?? ""),
    email: String(form.get("email") ?? ""),
    phone: String(form.get("phone") ?? ""),
    address: String(form.get("address") ?? ""),
    city: String(form.get("city") ?? ""),
    country: String(form.get("country") ?? ""),
    deliveryMethod,
    items: cart.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
    })),
  });

  const placeOrder = async (payload: CheckoutPayload) => {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as {
      orderId: number;
      billingEmail?: string;
      message?: string;
    };
    if (!response.ok) {
      throw new Error(data.message ?? "Checkout failed.");
    }
    window.localStorage.removeItem("hair_haven_cart");
    notifyCartUpdated();
    persistCart([]);
    return { orderId: data.orderId, billingEmail: data.billingEmail ?? "" };
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (cart.length === 0) {
      setStatus("Your cart is empty.");
      return;
    }
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }

    setLoading(true);
    setStatus("");
    const payload = buildPayload(new FormData(form));
    try {
      const submitter = (event.nativeEvent as SubmitEvent).submitter as
        | HTMLButtonElement
        | null;
      const action = submitter?.value ?? "order";

      if (action === "paystack") {
        const { orderId, billingEmail } = await placeOrder(payload);
        const paystackEmail = billingEmail.trim() || payload.email.trim();
        if (!paystackEmail) {
          setStatus("We need an email for Paystack. Add one in the form or update your account email.");
          return;
        }
        const initResponse = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: paystackEmail,
            amountKobo: Math.round(total * 100),
            orderId,
            metadata: { source: "hair-haven" },
          }),
        });
        const initData = await initResponse.json();
        if (!initResponse.ok) {
          throw new Error(initData.message ?? "Unable to start payment.");
        }
        window.location.href = initData.authorizationUrl as string;
        return;
      }

      const { orderId } = await placeOrder(payload);
      setStatus(`Order #${orderId} placed successfully.`);
      form.reset();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Checkout failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold text-fuchsia-950">Your Beauty Bag</h1>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => persistCart([])}
                className="rounded-md border border-pink-200 px-3 py-1.5 text-sm font-medium text-pink-700 hover:bg-pink-50"
              >
                Clear all
              </button>
            )}
          </div>
          {isReady && cart.length === 0 && (
            <p className="mt-4 text-sm text-slate-600">
              Your cart is empty. <Link href="/" className="text-pink-700">Continue shopping</Link>
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {isReady &&
              cart.map((item) => (
              <li key={item.product.id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-medium text-slate-900">{item.product.name}</p>
                <p className="text-sm text-slate-600">{formatCurrency(item.product.price)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" className="rounded border px-2 py-1" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>-</button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button type="button" className="rounded border px-2 py-1" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>+</button>
                  <button type="button" className="ml-3 text-sm text-pink-700" onClick={() => removeItem(item.product.id)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold text-fuchsia-950">Checkout</h2>
          <div className="mt-2 space-y-1 text-sm text-slate-600">
            <p>Subtotal: {formatCurrency(subtotal)}</p>
            <p>Delivery fee: {formatCurrency(deliveryFee)}</p>
            <p className="font-semibold text-slate-900">Total: {formatCurrency(total)}</p>
          </div>
          <form className="mt-5 space-y-3" onSubmit={onSubmit}>
            <div className="rounded-md border border-slate-300 p-2">
              <p className="mb-2 text-sm font-medium text-slate-800">Delivery option</p>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="DELIVERY"
                  checked={deliveryMethod === "DELIVERY"}
                  onChange={() => setDeliveryMethod("DELIVERY")}
                />
                Delivery (Admin-set flat fee: {formatCurrency(2500)})
              </label>
              <label className="mt-1 flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="PICKUP"
                  checked={deliveryMethod === "PICKUP"}
                  onChange={() => setDeliveryMethod("PICKUP")}
                />
                Pickup (No delivery fee)
              </label>
            </div>
            <input name="customer" placeholder="Full name (optional)" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input type="email" name="email" placeholder="Email address (optional)" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input name="phone" placeholder="Phone (optional)" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input required name="address" placeholder="Delivery address" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input required name="city" placeholder="City" className="rounded-md border border-slate-300 p-2 text-sm" />
              <input required name="country" defaultValue="Nigeria" placeholder="Country" className="rounded-md border border-slate-300 p-2 text-sm" />
            </div>
            <button value="order" disabled={loading} className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
              {loading ? "Processing..." : "Place order (Cash/Card transfer)"}
            </button>
            <button
              type="submit"
              value="paystack"
              disabled={loading}
              className="w-full rounded-md bg-pink-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Pay with Paystack
            </button>
          </form>
          {status && <p className="mt-3 text-sm text-slate-700">{status}</p>}
        </aside>
      </div>
      <SiteFooter />
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-fuchsia-950">Login Required</h3>
            <p className="mt-2 text-sm text-slate-700">
              You must login first before placing an order.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="rounded border px-3 py-2 text-sm"
              >
                Close
              </button>
              <Link
                href="/login"
                className="rounded bg-fuchsia-800 px-3 py-2 text-sm font-medium text-white"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
