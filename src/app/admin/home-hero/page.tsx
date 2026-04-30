"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type HeroItem = {
  src: string;
  alt: string;
};

const SLOT_COUNT = 6;

export default function AdminHomeHeroPage() {
  const [items, setItems] = useState<HeroItem[]>(
    Array.from({ length: SLOT_COUNT }, () => ({ src: "", alt: "" })),
  );
  const [message, setMessage] = useState("Loading Home Hero media...");
  const [saving, setSaving] = useState(false);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/home-hero")
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.message ?? "Unable to load Home Hero media.");
        const incoming = (data.items ?? []) as HeroItem[];
        const normalized = Array.from({ length: SLOT_COUNT }, (_, index) => ({
          src: incoming[index]?.src ?? "",
          alt: incoming[index]?.alt ?? "",
        }));
        setItems(normalized);
        setMessage("");
      })
      .catch((error) => {
        setMessage(error instanceof Error ? error.message : "Unable to load Home Hero media.");
      });
  }, []);

  const updateItem = (index: number, key: keyof HeroItem, value: string) => {
    setItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    );
  };

  const moveItem = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
      return;
    }
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const uploadMedia = async (index: number, file: File) => {
    const formData = new FormData();
    formData.set("media", file);
    const response = await fetch("/api/admin/uploads", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message ?? "Unable to upload media.");
    }
    updateItem(index, "src", String(data.url ?? ""));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const payload = {
        items: items
          .map((item) => ({ src: item.src.trim(), alt: item.alt.trim() || "Hair care product" }))
          .filter((item) => item.src.length > 0),
      };
      if (payload.items.length === 0) {
        throw new Error("Add at least one image URL for Home Hero.");
      }

      const response = await fetch("/api/admin/home-hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Unable to save Home Hero media.");
      }
      setMessage("Home Hero media updated successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save Home Hero media.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-fuchsia-950">Home Hero Setup</h1>
          <Link
            href="/admin"
            className="rounded-md border border-fuchsia-200 bg-white px-3 py-2 text-sm text-fuchsia-800"
          >
            Back to Admin
          </Link>
        </div>
        <p className="mt-2 text-sm text-slate-700">
          Set up up to 6 images shown in the animated Home Hero grid.
        </p>
        {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}

        <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <section
              key={`${index}-${item.src}-${item.alt}`}
              draggable
              onDragStart={() => setDraggingIndex(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (draggingIndex !== null) {
                  moveItem(draggingIndex, index);
                  setDraggingIndex(null);
                  setMessage(`Moved slot ${draggingIndex + 1} to position ${index + 1}.`);
                }
              }}
              onDragEnd={() => setDraggingIndex(null)}
              className={`rounded-xl border bg-white p-4 shadow-sm transition ${
                draggingIndex === index
                  ? "border-fuchsia-300 ring-2 ring-fuchsia-100"
                  : "border-slate-200"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-fuchsia-900">Slot {index + 1}</h2>
                <span className="cursor-grab select-none rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-500 active:cursor-grabbing">
                  Drag
                </span>
              </div>
              <div className="mt-3">
                <label className="text-xs text-slate-600">Image URL</label>
                <input
                  value={item.src}
                  onChange={(event) => updateItem(index, "src", event.target.value)}
                  placeholder="/uploads/products/your-image.jpg"
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
              <div className="mt-2">
                <label className="text-xs text-slate-600">Alt text</label>
                <input
                  value={item.alt}
                  onChange={(event) => updateItem(index, "alt", event.target.value)}
                  placeholder="Hair product"
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
              <div className="mt-2">
                <label className="text-xs text-slate-600">Upload image/video</label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="mt-1 w-full rounded border p-2 text-sm"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    try {
                      await uploadMedia(index, file);
                      setMessage(`Uploaded media for slot ${index + 1}.`);
                    } catch (error) {
                      setMessage(error instanceof Error ? error.message : "Upload failed.");
                    }
                  }}
                />
              </div>
              <div className="mt-3 relative h-24 overflow-hidden rounded-md bg-slate-100">
                {item.src ? (
                  <Image src={item.src} alt={item.alt || `Slot ${index + 1}`} fill sizes="160px" className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-500">
                    No preview
                  </div>
                )}
              </div>
            </section>
          ))}

          <div className="sm:col-span-2 lg:col-span-3">
            <button
              disabled={saving}
              className="rounded bg-fuchsia-800 px-5 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Home Hero"}
            </button>
          </div>
        </form>
      </div>
      <SiteFooter />
    </main>
  );
}
