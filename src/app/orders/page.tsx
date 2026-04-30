"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type OrderItem = {
  id: number;
  quantity: number;
  lineTotal: string;
  product: { name: string; imageUrl: string };
};

type Order = {
  id: number;
  status: string;
  trackingId: string;
  total: string;
  createdAt: string;
  orderItems: OrderItem[];
};

const flowSteps = ["Packed", "Shipped", "En Route", "Delivered"];

function getFlowIndex(status: string) {
  switch (status) {
    case "DELIVERED":
      return 3;
    case "SHIPPED":
      return 2;
    case "PAID":
      return 1;
    case "PENDING":
    default:
      return 0;
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState("Loading your orders...");
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    const loadOrders = () =>
      fetch("/api/orders/me", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 401) {
          setOrders([]);
          setShowLoginPrompt(true);
          setMessage("");
          return;
        }
        if (!response.ok) {
          throw new Error(data.message ?? "Unable to load orders.");
        }
        setShowLoginPrompt(false);
        setOrders(data.orders ?? []);
        setMessage((data.orders ?? []).length ? "" : "No orders yet.");
      })
      .catch((error) => {
        setShowLoginPrompt(false);
        setMessage(error instanceof Error ? error.message : "Unable to load orders.");
      });

    loadOrders();
    const onVisible = () => {
      if (document.visibilityState === "visible") loadOrders();
    };
    window.addEventListener("focus", loadOrders);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", loadOrders);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-10">
        <h1 className="text-3xl font-bold text-fuchsia-950">My Beauty Orders</h1>
        {showLoginPrompt ? (
          <div className="mt-6 rounded-xl border border-fuchsia-200 bg-white p-6 shadow-sm">
            <p className="text-base leading-relaxed text-slate-700">
              Sign in to see your order history, tracking updates, and past purchases. Create an account if you are new — we will keep your orders safe under your profile.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-md bg-fuchsia-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-fuchsia-900"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md border border-fuchsia-300 bg-fuchsia-50 px-4 py-2.5 text-sm font-medium text-fuchsia-900 hover:bg-fuchsia-100"
              >
                Create an account
              </Link>
              <Link href="/" className="rounded-md px-4 py-2.5 text-sm font-medium text-pink-700 hover:underline">
                Continue shopping
              </Link>
            </div>
          </div>
        ) : (
          <>
            {message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
            <div className="mt-6 space-y-4">
              {orders.map((order) => (
                <article key={order.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-slate-900">Order #{order.id}</h2>
                    <p className="text-sm text-slate-600">
                      {new Date(order.createdAt).toLocaleString()} - {order.status}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-fuchsia-700">Track ID: {order.trackingId}</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    Total: {formatCurrency(Number(order.total))}
                  </p>
                  <div className="mt-4 rounded-lg border border-fuchsia-100 bg-fuchsia-50/50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-800">
                      Delivery flow
                    </p>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                      {flowSteps.map((step, index) => {
                        const active = index <= getFlowIndex(order.status);
                        return (
                          <div key={step} className="text-center">
                            <div
                              className={`mx-auto h-3 w-3 rounded-full ${
                                active ? "bg-fuchsia-700" : "bg-slate-300"
                              }`}
                            />
                            <p className={`mt-1 text-[11px] ${active ? "text-fuchsia-900" : "text-slate-500"}`}>
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {order.orderItems.map((item) => (
                      <li key={item.id}>
                        {item.product.name} x {item.quantity} -{" "}
                        {formatCurrency(Number(item.lineTotal))}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
