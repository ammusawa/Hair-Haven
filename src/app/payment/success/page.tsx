"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function PaymentSuccessPage() {
  const [status, setStatus] = useState("Verifying payment...");

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const reference = params.get("reference");
      if (!reference) {
        setStatus("Payment reference missing.");
        return;
      }

      try {
        const verifyResponse = await fetch(`/api/payments/paystack/verify?reference=${reference}`);
        const verifyData = await verifyResponse.json();
        if (!verifyResponse.ok || verifyData.status !== "success") {
          throw new Error("Payment verification failed.");
        }

        const orderId = Number(verifyData.metadata?.orderId);
        if (!orderId) {
          throw new Error("Order metadata was not found for this payment.");
        }

        const markPaidResponse = await fetch("/api/orders/mark-paid", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, reference }),
        });
        const markData = await markPaidResponse.json();
        if (!markPaidResponse.ok) {
          throw new Error(markData.message ?? "Payment verified but order update failed.");
        }

        window.localStorage.removeItem("hair_haven_cart");
        setStatus(`Payment confirmed. Order #${orderId} placed successfully.`);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Unable to complete order.");
      }
    };

    run();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-rose-50 px-6">
      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Payment Status</h1>
        <p className="mt-3 text-slate-700">{status}</p>
        <Link href="/" className="mt-5 inline-block text-pink-700">
          Return to Home
        </Link>
      </div>
    </main>
  );
}
