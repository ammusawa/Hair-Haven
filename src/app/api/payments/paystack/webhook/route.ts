import crypto from "crypto";
import { NextResponse } from "next/server";
import { markOrderPaid, markOrderPaidByReference } from "@/lib/local-store";
import { PAYSTACK_NOT_CONFIGURED_USER_MESSAGE } from "@/lib/paystack-messages";

export async function POST(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    console.error("Paystack webhook: PAYSTACK_SECRET_KEY is not set.");
    return NextResponse.json({ message: PAYSTACK_NOT_CONFIGURED_USER_MESSAGE }, { status: 503 });
  }

  const signature = request.headers.get("x-paystack-signature");
  const rawBody = await request.text();
  const hash = crypto.createHmac("sha512", secretKey).update(rawBody).digest("hex");

  if (!signature || signature !== hash) {
    return NextResponse.json({ message: "Invalid signature." }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    data?: {
      reference?: string;
      metadata?: { orderId?: number | string };
      status?: string;
    };
  };

  if (event.event === "charge.success" && event.data?.status === "success") {
    const reference = event.data.reference;
    const metadataOrderId = Number(event.data.metadata?.orderId);

    if (metadataOrderId) {
      await markOrderPaid(metadataOrderId, reference);
    } else if (reference) {
      await markOrderPaidByReference(reference);
    }
  }

  return NextResponse.json({ received: true });
}
