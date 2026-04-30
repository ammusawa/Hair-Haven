"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPrimaryMediaUrl, isVideoMedia } from "@/lib/media";

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: string;
  imageUrl: string;
  price: string;
  stock: number;
  featured: boolean;
};

const CATEGORY_OPTIONS = [
  "Shampoo",
  "Conditioner",
  "Treatment",
  "Styling",
  "Oil",
  "Wigs",
  "Extensions",
  "Leave-In",
  "Hair Mask",
  "Scalp Care",
  "Hair Spray",
  "Tools",
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [createUseCustomCategory, setCreateUseCustomCategory] = useState(false);
  const [editUseCustomCategory, setEditUseCustomCategory] = useState(false);
  const pageSize = 10;

  const uploadMedia = async (file: File) => {
    const uploadForm = new FormData();
    uploadForm.set("media", file);
    const uploadResponse = await fetch("/api/admin/uploads", {
      method: "POST",
      body: uploadForm,
    });
    const uploadData = await uploadResponse.json();
    if (!uploadResponse.ok) {
      throw new Error(uploadData.message ?? "Unable to upload media.");
    }
    return String(uploadData.url ?? "");
  };

  const uploadMultipleMedia = async (files: File[]) => {
    const urls: string[] = [];
    for (const file of files) {
      const url = await uploadMedia(file);
      if (url) urls.push(url);
    }
    return urls;
  };

  const loadProducts = async (nextSearch = search, nextPage = page) => {
    const params = new URLSearchParams({
      search: nextSearch,
      page: String(nextPage),
      pageSize: String(pageSize),
    });
    const response = await fetch(`/api/admin/products?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message ?? "Unable to load products.");
    setProducts(data.products ?? []);
    setTotalPages(data.pagination?.totalPages ?? 1);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams({
        search: "",
        page: "1",
        pageSize: String(pageSize),
      });
      fetch(`/api/admin/products?${params.toString()}`)
        .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
          if (!ok) {
            throw new Error(data.message ?? "Unable to load products.");
          }
          setProducts(data.products ?? []);
          setTotalPages(data.pagination?.totalPages ?? 1);
        })
        .catch((error) => setMessage(error instanceof Error ? error.message : "Error"));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const mediaUrlInput = String(form.get("imageUrl") ?? "").trim();
    const mediaUrlsFromInput = mediaUrlInput
      .split(/[\n,]/g)
      .map((item) => item.trim())
      .filter(Boolean);
    const uploadedFiles = form
      .getAll("mediaFiles")
      .filter((item): item is File => item instanceof File && item.size > 0);
    const categoryFromSelect = String(form.get("category") ?? "").trim();
    const customCategory = String(form.get("customCategory") ?? "").trim();
    const selectedCategory = createUseCustomCategory ? customCategory : categoryFromSelect;
    const uploadedMediaUrls = uploadedFiles.length
      ? await uploadMultipleMedia(uploadedFiles)
      : [];
    const resolvedMediaUrls = [...uploadedMediaUrls, ...mediaUrlsFromInput];
    if (resolvedMediaUrls.length === 0) {
      setMessage("Please upload media file or provide media URL.");
      return;
    }
    if (!selectedCategory) {
      setMessage("Please select category or provide custom category.");
      return;
    }

    const payload = {
      name: String(form.get("name")),
      slug: String(form.get("slug")),
      description: String(form.get("description")),
      category: selectedCategory,
      imageUrl: resolvedMediaUrls.join("\n"),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      featured: form.get("featured") === "on",
    };
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "Unable to create product.");
      return;
    }
    event.currentTarget.reset();
    setCreateUseCustomCategory(false);
    setMessage("Product created.");
    setPage(1);
    await loadProducts(search, 1);
  };

  const onDelete = async (id: number) => {
    const confirmed = window.confirm("Are you sure you want to delete this product?");
    if (!confirmed) return;

    const response = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "Unable to delete product.");
      return;
    }
    setMessage("Product deleted.");
    await loadProducts(search, page);
  };

  const onEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const mediaUrlInput = String(form.get("imageUrl") ?? "").trim();
    const mediaUrlsFromInput = mediaUrlInput
      .split(/[\n,]/g)
      .map((item) => item.trim())
      .filter(Boolean);
    const uploadedFiles = form
      .getAll("mediaFiles")
      .filter((item): item is File => item instanceof File && item.size > 0);
    const categoryFromSelect = String(form.get("category") ?? "").trim();
    const customCategory = String(form.get("customCategory") ?? "").trim();
    const selectedCategory = editUseCustomCategory ? customCategory : categoryFromSelect;
    const uploadedMediaUrls = uploadedFiles.length
      ? await uploadMultipleMedia(uploadedFiles)
      : [];
    const resolvedMediaUrls = [...uploadedMediaUrls, ...mediaUrlsFromInput];
    if (resolvedMediaUrls.length === 0) {
      setMessage("Please upload media file or provide media URL.");
      return;
    }
    if (!selectedCategory) {
      setMessage("Please select category or provide custom category.");
      return;
    }

    const payload = {
      id: editing.id,
      name: String(form.get("name")),
      slug: String(form.get("slug")),
      description: String(form.get("description")),
      category: selectedCategory,
      imageUrl: resolvedMediaUrls.join("\n"),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      featured: form.get("featured") === "on",
    };

    const response = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "Unable to update product.");
      return;
    }
    setEditing(null);
    setEditUseCustomCategory(false);
    setMessage("Product updated.");
    await loadProducts(search, page);
  };

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-bold text-fuchsia-950">Admin Inventory</h1>
        {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}

        <form onSubmit={onCreate} className="mt-5 grid gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
          <input required name="name" placeholder="Name" className="rounded border p-2 text-sm" />
          <input required name="slug" placeholder="Slug" className="rounded border p-2 text-sm" />
          <select
            required={!createUseCustomCategory}
            name="category"
            defaultValue=""
            disabled={createUseCustomCategory}
            className="rounded border p-2 text-sm disabled:bg-slate-100"
          >
            <option value="" disabled>
              Select Category
            </option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={createUseCustomCategory}
              onChange={(event) => setCreateUseCustomCategory(event.target.checked)}
            />
            Custom category
          </label>
          <input
            name="customCategory"
            placeholder="Custom category"
            disabled={!createUseCustomCategory}
            className="rounded border p-2 text-sm disabled:bg-slate-100"
          />
          <textarea
            name="imageUrl"
            placeholder="Media URLs (one per line or comma-separated)"
            className="rounded border p-2 text-sm md:col-span-2"
          />
          <input type="file" multiple name="mediaFiles" accept="image/*,video/*" className="rounded border p-2 text-sm" />
          <input required type="number" step="0.01" name="price" placeholder="Price" className="rounded border p-2 text-sm" />
          <input required type="number" name="stock" placeholder="Stock" className="rounded border p-2 text-sm" />
          <textarea required name="description" placeholder="Description" className="rounded border p-2 text-sm md:col-span-3" />
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input type="checkbox" name="featured" />
            Featured product
          </label>
          <button className="rounded bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white">
            Add Product
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 gap-2">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, category or slug"
              className="w-full rounded border p-2 text-sm"
            />
            <button
              onClick={async () => {
                setPage(1);
                await loadProducts(search, 1);
              }}
              className="rounded bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white"
            >
              Search
            </button>
          </div>
          <button
            onClick={async () => {
              setSearch("");
              setPage(1);
              await loadProducts("", 1);
            }}
            className="rounded border px-4 py-2 text-sm"
          >
            Reset
          </button>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t">
                  <td className="px-4 py-3">
                    <div className="group relative h-12 w-12 overflow-visible rounded-md bg-slate-100">
                      {isVideoMedia(getPrimaryMediaUrl(product.imageUrl)) ? (
                        <video
                          src={getPrimaryMediaUrl(product.imageUrl)}
                          className="h-full w-full object-cover"
                          muted
                          autoPlay
                          loop
                          playsInline
                        />
                      ) : (
                        <Image
                          src={getPrimaryMediaUrl(product.imageUrl)}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      )}
                      <div className="pointer-events-none absolute left-14 top-1/2 z-30 hidden h-28 w-28 -translate-y-1/2 overflow-hidden rounded-lg border border-fuchsia-200 bg-white shadow-lg group-hover:block">
                        {isVideoMedia(getPrimaryMediaUrl(product.imageUrl)) ? (
                          <video
                            src={getPrimaryMediaUrl(product.imageUrl)}
                            className="h-full w-full object-cover"
                            muted
                            autoPlay
                            loop
                            playsInline
                          />
                        ) : (
                          <Image
                            src={getPrimaryMediaUrl(product.imageUrl)}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3">{product.price}</td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/products/${product.slug}`}
                        className="rounded-md border border-sky-200 bg-sky-50 p-1.5 text-sky-700"
                        aria-label="View product"
                        title="View"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </Link>
                      <button
                        onClick={() => setEditing(product)}
                        className="rounded-md border border-fuchsia-200 bg-fuchsia-50 p-1.5 text-fuchsia-800"
                        aria-label="Edit product"
                        title="Edit"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(product.id)}
                        className="rounded-md border border-pink-200 bg-pink-50 p-1.5 text-pink-700"
                        aria-label="Delete product"
                        title="Delete"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            disabled={page <= 1}
            onClick={async () => {
              const nextPage = Math.max(page - 1, 1);
              setPage(nextPage);
              await loadProducts(search, nextPage);
            }}
            className="rounded border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-700">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={async () => {
              const nextPage = Math.min(page + 1, totalPages);
              setPage(nextPage);
              await loadProducts(search, nextPage);
            }}
            className="rounded border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>

        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
            <form
              onSubmit={onEditSubmit}
              className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl"
            >
              <h2 className="text-xl font-semibold text-fuchsia-950">Edit Product</h2>
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                <input defaultValue={editing.name} required name="name" placeholder="Name" className="rounded border p-2 text-sm" />
                <input defaultValue={editing.slug} required name="slug" placeholder="Slug" className="rounded border p-2 text-sm" />
                <select
                  defaultValue={CATEGORY_OPTIONS.includes(editing.category) ? editing.category : ""}
                  required={!editUseCustomCategory}
                  name="category"
                  disabled={editUseCustomCategory}
                  className="rounded border p-2 text-sm disabled:bg-slate-100"
                >
                  <option value="">Select Category</option>
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editUseCustomCategory}
                    onChange={(event) => setEditUseCustomCategory(event.target.checked)}
                  />
                  Custom category
                </label>
                <input
                  defaultValue={!CATEGORY_OPTIONS.includes(editing.category) ? editing.category : ""}
                  name="customCategory"
                  placeholder="Custom category"
                  disabled={!editUseCustomCategory}
                  className="rounded border p-2 text-sm disabled:bg-slate-100"
                />
                <textarea
                  defaultValue={editing.imageUrl}
                  name="imageUrl"
                  placeholder="Media URLs (one per line or comma-separated)"
                  className="rounded border p-2 text-sm md:col-span-2"
                />
                <input type="file" multiple name="mediaFiles" accept="image/*,video/*" className="rounded border p-2 text-sm" />
                <input defaultValue={Number(editing.price)} required type="number" step="0.01" name="price" placeholder="Price" className="rounded border p-2 text-sm" />
                <input defaultValue={editing.stock} required type="number" name="stock" placeholder="Stock" className="rounded border p-2 text-sm" />
                <textarea defaultValue={editing.description} required name="description" placeholder="Description" className="rounded border p-2 text-sm md:col-span-2" />
                <label className="flex items-center gap-2 text-sm md:col-span-2">
                  <input type="checkbox" name="featured" defaultChecked={editing.featured} />
                  Featured product
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded border px-3 py-2 text-sm">
                  Cancel
                </button>
                <button className="rounded bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
