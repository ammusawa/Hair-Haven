"use client";

import { FormEvent, useState } from "react";
import { formatCurrency } from "@/lib/currency";

type TrackOrder = {
  id: number;
  customer: string;
  status: string;
  total: string;
  createdAt: string;
  trackingId: string;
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

export function HomeOrderTracker() {
  const [trackId, setTrackId] = useState("");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<TrackOrder | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trackId.trim()) return;
    setLoading(true);
    setMessage("");
    setOrder(null);

    try {
      const params = new URLSearchParams({ trackId: trackId.trim() });
      const response = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Unable to track order.");
      setOrder(data.order as TrackOrder);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to track order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-6">
      <div className="rounded-2xl border border-fuchsia-100 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-fuchsia-950">Track Your Order</h2>
        <p className="mt-1 text-sm text-fuchsia-700">
          Enter your Track ID to check your order progress.
        </p>
        <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={trackId}
            onChange={(event) => setTrackId(event.target.value)}
            placeholder="e.g. HH-123-2026"
            className="w-full rounded-md border border-slate-300 p-2 text-sm"
          />
          <button
            disabled={loading}
            className="rounded-md bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white"
          >
            {loading ? "Tracking..." : "Track"}
          </button>
        </form>
        {message && <p className="mt-3 text-sm text-pink-700">{message}</p>}
        {order && (
          <div className="mt-4 rounded-lg border border-fuchsia-100 bg-fuchsia-50/50 p-3 text-sm text-slate-700">
            <p className="font-semibold text-fuchsia-900">{order.trackingId}</p>
            <p>Customer: {order.customer}</p>
            <p>Status: {order.status}</p>
            <p>Total: {formatCurrency(Number(order.total))}</p>
            <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
            <div className="mt-3 rounded-md border border-fuchsia-100 bg-white p-3">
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
                      <p
                        className={`mt-1 text-[11px] ${
                          active ? "text-fuchsia-900" : "text-slate-500"
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
