"use client";

import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type Testimonial = {
  id: number;
  name: string;
  location: string;
  rating: number;
  feedback: string;
  approved: boolean;
};

async function readJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [message, setMessage] = useState("Loading testimonials...");

  const load = async () => {
    const response = await fetch("/api/admin/testimonials");
    const data = await readJsonSafe(response);
    if (!response.ok) {
      throw new Error(
        typeof data.message === "string"
          ? data.message
          : "Unable to load testimonials.",
      );
    }
    const nextItems = Array.isArray(data.testimonials)
      ? (data.testimonials as Testimonial[])
      : [];
    setItems(nextItems);
    setMessage(nextItems.length ? "" : "No testimonials found.");
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((error) => setMessage(error instanceof Error ? error.message : "Error"));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleApproval = async (id: number, approved: boolean) => {
    const response = await fetch("/api/admin/testimonials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    });
    const data = await readJsonSafe(response);
    if (!response.ok) {
      setMessage(
        typeof data.message === "string"
          ? data.message
          : "Unable to update testimonial.",
      );
      return;
    }
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, approved } : item)));
  };

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-bold text-fuchsia-950">Admin Testimonials</h1>
        {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}
        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-slate-900">
                  {item.name} - {item.location}
                </p>
                <select
                  value={item.approved ? "approved" : "pending"}
                  onChange={(event) =>
                    toggleApproval(item.id, event.target.value === "approved")
                  }
                  className="rounded border px-2 py-1 text-sm"
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <p className="mt-1 text-sm text-slate-600">Rating: {item.rating}/5</p>
              <p className="mt-2 text-sm text-slate-700">{item.feedback}</p>
            </article>
          ))}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
