import { NextResponse } from "next/server";
import { z } from "zod";
import { createOrder } from "@/lib/local-store";
import { getRequestUser } from "@/lib/request-user";
import {
  emptyFieldToUndefined,
  formatZodIssuesForResponse,
  trimRequiredString,
} from "@/lib/zod-messages";

const checkoutHints: Record<string, string> = {
  email: "Please enter a valid email address, or leave the field empty to use the email on your account.",
  address: "Please enter a complete delivery address (at least 5 characters).",
  city: "Please enter your city.",
  country: "Please enter your country.",
  deliveryMethod: "Please choose delivery or pickup.",
  items: "Your cart needs at least one item.",
};

const checkoutSchema = z.object({
  customer: z.preprocess(emptyFieldToUndefined, z.string().optional()),
  email: z.preprocess(
    emptyFieldToUndefined,
    z
      .string()
      .email({ message: "Please enter a valid email address, or leave the field empty to use your account email." })
      .optional(),
  ),
  phone: z.preprocess(emptyFieldToUndefined, z.string().optional()),
  address: z.preprocess(
    trimRequiredString,
    z.string().min(5, { message: "Please enter a complete delivery address (at least 5 characters)." }),
  ),
  city: z.preprocess(trimRequiredString, z.string().min(2, { message: "Please enter your city." })),
  country: z.preprocess(trimRequiredString, z.string().min(2, { message: "Please enter your country." })),
  deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, { message: "Your cart needs at least one item." }),
});

export async function POST(request: Request) {
  try {
    const user = await getRequestUser();
    if (!user) {
      return NextResponse.json(
        { message: "Please login to place an order." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      const message = formatZodIssuesForResponse(parsed.error.issues, checkoutHints);
      return NextResponse.json({ message }, { status: 400 });
    }

    const payload = parsed.data;
    const { order } = await createOrder({
      customer: payload.customer?.trim() || user.name,
      email: payload.email?.trim() || user.email,
      phone: payload.phone,
      address: payload.address,
      city: payload.city,
      country: payload.country,
      deliveryMethod: payload.deliveryMethod,
      userId: user.id,
      items: payload.items,
    });

    return NextResponse.json({
      message: "Order placed successfully.",
      orderId: order.id,
      billingEmail: order.email,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
    });
  } catch (error) {
    console.error("POST /api/checkout failed:", error);
    const message =
      error instanceof Error ? error.message : "Unable to place order.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
