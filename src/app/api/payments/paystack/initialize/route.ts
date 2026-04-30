import { NextResponse } from "next/server";
import { z } from "zod";
import { PAYSTACK_NOT_CONFIGURED_USER_MESSAGE } from "@/lib/paystack-messages";
import { formatZodIssuesForResponse } from "@/lib/zod-messages";

const paystackInitHints: Record<string, string> = {
  email: "Please enter a valid email address for payment. You can clear the checkout email field to use your account email, then try again.",
  amountKobo: "Invalid payment amount. Please refresh the page and try again.",
  orderId: "Order reference is invalid. Please place your order again.",
};

const schema = z.object({
  email: z.string().trim().email({ message: "Please enter a valid email address for Paystack." }),
  amountKobo: z.number().int().positive(),
  orderId: z.number().int().positive().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export async function POST(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    console.error("Paystack: PAYSTACK_SECRET_KEY is not set.");
    return NextResponse.json({ message: PAYSTACK_NOT_CONFIGURED_USER_MESSAGE }, { status: 503 });
  }

  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      const message = formatZodIssuesForResponse(parsed.error.issues, paystackInitHints);
      return NextResponse.json({ message }, { status: 400 });
    }
    const payload = parsed.data;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payload.email,
        amount: payload.amountKobo,
        currency: "NGN",
        callback_url: `${appUrl}/payment/success`,
        metadata: {
          ...(payload.metadata ?? {}),
          orderId: payload.orderId,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.status) {
      throw new Error(data.message ?? "Unable to initialize Paystack payment.");
    }

    return NextResponse.json({
      authorizationUrl: data.data.authorization_url as string,
      reference: data.data.reference as string,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to initialize payment.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
