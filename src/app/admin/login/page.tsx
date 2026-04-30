"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Login failed");

      router.push("/admin");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header className="border-b border-fuchsia-100 bg-fuchsia-950 text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-6 py-4">
          <Link href="/admin/login" className="text-xl font-bold tracking-wide">
            Hair Haven Admin
          </Link>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-fuchsia-300/40 bg-fuchsia-900 px-2 py-1 text-xs font-semibold">
              ADMIN PORTAL
            </span>
            <Link
              href="/"
              className="rounded-md border border-fuchsia-300/40 bg-fuchsia-900 px-3 py-2 text-sm font-medium text-fuchsia-100 hover:bg-fuchsia-800"
            >
              Back to customer store
            </Link>
          </div>
        </div>
      </header>
      <main className="min-h-screen bg-gradient-to-b from-rose-50 to-fuchsia-50 px-6 py-10">
        <div className="mx-auto max-w-md rounded-2xl border border-fuchsia-100 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-fuchsia-950">Welcome back, CEO, Ilham</h1>
          <p className="mt-1 text-sm text-fuchsia-700">
            Sign in to manage Hair Haven operations and admin controls.
          </p>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <input required type="email" name="email" placeholder="Admin email" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input required type="password" name="password" placeholder="Admin password" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <button className="w-full rounded-md bg-fuchsia-800 px-4 py-2 text-sm font-semibold text-white" disabled={loading}>
              {loading ? "Signing in..." : "Login as Admin"}
            </button>
          </form>
          {message && <p className="mt-3 text-sm text-red-600">{message}</p>}
        </div>
      </main>
    </>
  );
}
