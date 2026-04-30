"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { formatCurrency } from "@/lib/currency";

type AdminTab = "overview" | "analytics" | "operations" | "content" | "settings";

export default function AdminHomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [stats, setStats] = useState({
    ordersCount: 0,
    revenue: 0,
    lowStockCount: 0,
    productsCount: 0,
  });
  const [message, setMessage] = useState("Loading admin metrics...");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (
      tab === "overview" ||
      tab === "analytics" ||
      tab === "operations" ||
      tab === "content" ||
      tab === "settings"
    ) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    router.replace(`/admin?tab=${tab}`);
  };

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/admin/stats");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? "Unable to load admin metrics.");
        setStats(data);
        setMessage("");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Unable to load admin metrics.");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-10">
        <h1 className="text-3xl font-bold text-fuchsia-950">Admin Panel</h1>
        <p className="mt-2 text-sm text-slate-700">
          Manage orders, product inventory, and customer testimonials.
        </p>
        {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}
        <div className="mt-5 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          {[
            { id: "overview", label: "Overview" },
            { id: "analytics", label: "Analytics" },
            { id: "operations", label: "Operations" },
            { id: "content", label: "Content" },
            { id: "settings", label: "Settings" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id as AdminTab)}
              className={`rounded-md px-3 py-2 text-sm transition ${
                activeTab === tab.id
                  ? "bg-fuchsia-800 font-medium text-white"
                  : "bg-white text-slate-700 hover:bg-fuchsia-50 hover:text-fuchsia-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-500">Orders</p>
              <p className="mt-1 text-2xl font-bold text-fuchsia-950">{stats.ordersCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-500">Revenue</p>
              <p className="mt-1 text-2xl font-bold text-fuchsia-950">
                {formatCurrency(stats.revenue)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-500">Products</p>
              <p className="mt-1 text-2xl font-bold text-fuchsia-950">{stats.productsCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-500">Low Stock</p>
              <p className="mt-1 text-2xl font-bold text-fuchsia-950">{stats.lowStockCount}</p>
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-fuchsia-100 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-fuchsia-950">Revenue Health</h2>
              <p className="mt-2 text-2xl font-bold text-fuchsia-900">{formatCurrency(stats.revenue)}</p>
              <p className="mt-1 text-xs text-slate-600">Total storefront revenue in current local data.</p>
            </div>
            <div className="rounded-xl border border-fuchsia-100 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-fuchsia-950">Order Throughput</h2>
              <p className="mt-2 text-2xl font-bold text-fuchsia-900">{stats.ordersCount}</p>
              <p className="mt-1 text-xs text-slate-600">Number of orders processed in the store.</p>
            </div>
            <div className="rounded-xl border border-fuchsia-100 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-fuchsia-950">Catalog Risk</h2>
              <p className="mt-2 text-2xl font-bold text-fuchsia-900">{stats.lowStockCount}</p>
              <p className="mt-1 text-xs text-slate-600">Products currently in low-stock threshold.</p>
            </div>
          </div>
        )}

        {activeTab === "operations" && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Link href="/admin/orders" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Orders</h2>
              <p className="mt-1 text-sm text-slate-600">Track and update order status.</p>
            </Link>
            <Link href="/admin/products" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Inventory</h2>
              <p className="mt-1 text-sm text-slate-600">Add, edit, and remove products.</p>
            </Link>
          </div>
        )}

        {activeTab === "content" && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Link href="/admin/testimonials" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Testimonials</h2>
              <p className="mt-1 text-sm text-slate-600">Approve customer feedback for display.</p>
            </Link>
            <Link href="/admin/home-hero" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Home Hero</h2>
              <p className="mt-1 text-sm text-slate-600">Change the animated hero images without code edits.</p>
            </Link>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-fuchsia-950">Admin Settings</h2>
            <p className="mt-2 text-sm text-slate-600">
              Standard settings area is ready. You can add store branding, admin access controls,
              payout preferences, notification rules, and automation switches here.
            </p>
            <div className="mt-4">
              <Link href="/admin/users" className="rounded-md border border-fuchsia-200 bg-fuchsia-50 px-3 py-2 text-sm text-fuchsia-900">
                Open User Management
              </Link>
            </div>
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
