import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin";
import { listAllTestimonials, updateTestimonialApproval } from "@/lib/local-store";

const moderationSchema = z.object({
  id: z.number().int().positive(),
  approved: z.boolean(),
});

export async function GET() {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const testimonials = await listAllTestimonials();
    return NextResponse.json({ testimonials });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load testimonials.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ message: "Forbidden." }, { status: 403 });

  try {
    const payload = moderationSchema.parse(await request.json());
    const testimonial = await updateTestimonialApproval(payload.id, payload.approved);
    if (!testimonial) {
      return NextResponse.json({ message: "Testimonial not found." }, { status: 404 });
    }
    return NextResponse.json({ testimonial });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to moderate testimonial.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
