"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";

export default function RegisterPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Registration failed");
      router.push("/login?registered=1");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-gradient-to-b from-rose-50 to-fuchsia-50 px-6 py-10">
        <div className="mx-auto max-w-md rounded-2xl border border-fuchsia-100 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-fuchsia-950">Create your beauty account</h1>
          <p className="mt-1 text-sm text-fuchsia-700">Join Hair Haven for curated essentials and effortless reorders.</p>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <input required name="name" placeholder="Full name" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input required type="email" name="email" placeholder="Email" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input required type="password" name="password" placeholder="Password (min 6 chars)" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <button className="w-full rounded-md bg-pink-600 px-4 py-2 text-sm font-semibold text-white" disabled={loading}>
              {loading ? "Creating..." : "Register"}
            </button>
          </form>
          {message && <p className="mt-3 text-sm text-red-600">{message}</p>}
          <p className="mt-4 text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="text-pink-700">
              Login
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
