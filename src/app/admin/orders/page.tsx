"use client";

import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { formatCurrency } from "@/lib/currency";

type AdminOrder = {
  id: number;
  status: "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  customer: string;
  email: string;
  total: string;
  createdAt: string;
};

const statuses = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

async function readJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [message, setMessage] = useState("Loading orders...");

  const loadOrders = async () => {
    const response = await fetch("/api/admin/orders");
    const data = await readJsonSafe(response);
    if (!response.ok) {
      throw new Error(
        typeof data.message === "string"
          ? data.message
          : "Unable to load admin orders.",
      );
    }
    const nextOrders = Array.isArray(data.orders) ? (data.orders as AdminOrder[]) : [];
    setOrders(nextOrders);
    setMessage(nextOrders.length ? "" : "No orders found.");
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders().catch((error) => {
        setMessage(error instanceof Error ? error.message : "Unable to load orders.");
      });
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const updateStatus = async (orderId: number, status: AdminOrder["status"]) => {
    setMessage("");
    const response = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    const data = await readJsonSafe(response);
    if (!response.ok) {
      setMessage(
        typeof data.message === "string" ? data.message : "Unable to update order.",
      );
      return;
    }
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order)),
    );
  };

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-bold text-fuchsia-950">Admin Beauty Order Management</h1>
        {message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">#{order.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{order.customer}</p>
                    <p className="text-xs text-slate-500">{order.email}</p>
                  </td>
                  <td className="px-4 py-3">{formatCurrency(Number(order.total))}</td>
                  <td className="px-4 py-3">{new Date(order.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(event) =>
                        updateStatus(order.id, event.target.value as AdminOrder["status"])
                      }
                      className="rounded-md border border-slate-300 px-2 py-1"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
