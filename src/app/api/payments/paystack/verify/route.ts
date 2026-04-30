import { NextResponse } from "next/server";
import { PAYSTACK_NOT_CONFIGURED_USER_MESSAGE } from "@/lib/paystack-messages";

export async function GET(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    console.error("Paystack verify: PAYSTACK_SECRET_KEY is not set.");
    return NextResponse.json({ message: PAYSTACK_NOT_CONFIGURED_USER_MESSAGE }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference");
  if (!reference) {
    return NextResponse.json({ message: "Payment reference is required." }, { status: 400 });
  }

  const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  });
  const data = await response.json();

  if (!response.ok || !data.status) {
    return NextResponse.json(
      { message: data.message ?? "Unable to verify payment." },
      { status: 400 },
    );
  }

  return NextResponse.json({
    status: data.data.status,
    reference: data.data.reference,
    amount: data.data.amount,
    paidAt: data.data.paid_at,
    metadata: data.data.metadata ?? null,
  });
}
