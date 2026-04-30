"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { SiteHeader } from "@/components/site-header";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          newPassword: form.get("newPassword"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Reset failed");
      setMessage("Password updated. You can now login.");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-gradient-to-b from-rose-50 to-fuchsia-50 px-6 py-10">
        <div className="mx-auto max-w-md rounded-2xl border border-fuchsia-100 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-fuchsia-950">Forgot password</h1>
          <p className="mt-1 text-sm text-fuchsia-700">
            Enter your account email and set a new password.
          </p>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <input required type="email" name="email" placeholder="Email" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <input required type="password" name="newPassword" placeholder="New password (min 6 chars)" className="w-full rounded-md border border-slate-300 p-2 text-sm" />
            <button className="w-full rounded-md bg-pink-600 px-4 py-2 text-sm font-semibold text-white" disabled={loading}>
              {loading ? "Resetting..." : "Reset password"}
            </button>
          </form>
          {message && <p className="mt-3 text-sm text-slate-700">{message}</p>}
          <p className="mt-4 text-sm text-slate-600">
            Back to{" "}
            <Link href="/login" className="text-pink-700">
              Login
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
