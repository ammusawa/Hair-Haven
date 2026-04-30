"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";

export default function LoginPage() {
  const [message, setMessage] = useState("");
  const [registeredNotice, setRegisteredNotice] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") {
      setRegisteredNotice(true);
      window.history.replaceState({}, "", "/login");
    }
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Login failed");
      const displayName = String(data.user?.name ?? "").trim();
      window.sessionStorage.setItem(
        "hair_haven_login_welcome",
        displayName ? `Welcome back, ${displayName}!` : "Welcome back!",
      );
      router.push("/");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-gradient-to-b from-rose-50 to-fuchsia-50 px-6 py-10">
        <div className="mx-auto max-w-md rounded-2xl border border-fuchsia-100 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-fuchsia-950">Welcome back, beauty</h1>
          <p className="mt-1 text-sm text-fuchsia-700">Sign in to continue your personalized hair-care journey.</p>
          {registeredNotice && (
            <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
              Your account was created successfully. Sign in with the email and password you just chose.
            </p>
          )}
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <input required type="email" name="email" placeholder="Email" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input required type="password" name="password" placeholder="Password" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <button className="w-full rounded-md bg-pink-600 px-4 py-2 text-sm font-semibold text-white" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>
          {message && <p className="mt-3 text-sm text-red-600">{message}</p>}
          <p className="mt-3 text-right text-sm">
            <Link href="/forgot-password" className="text-pink-700">
              Forgot password?
            </Link>
          </p>
          <p className="mt-4 text-sm text-slate-600">
            No account?{" "}
            <Link href="/register" className="text-pink-700">
              Register
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
