import type { TestimonialDTO } from "@/lib/types";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          className={`h-4 w-4 ${index < rating ? "text-amber-500" : "text-slate-300"}`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" />
        </svg>
      ))}
    </div>
  );
}

type Props = {
  testimonials: TestimonialDTO[];
  averageRating: number;
  totalReviews: number;
};

export function CustomerFeedback({ testimonials, averageRating, totalReviews }: Props) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
        <h2 className="text-2xl font-bold text-fuchsia-950">What Customers Are Saying</h2>
        <p className="mt-1 text-sm text-fuchsia-700">
          Real feedback from women using Hair Haven products across Nigeria.
        </p>
        </div>
        <div className="rounded-xl border border-fuchsia-100 bg-white px-4 py-3 text-right shadow-sm">
          <p className="text-xs uppercase tracking-wide text-fuchsia-700">Average rating</p>
          <p className="text-xl font-bold text-fuchsia-950">
            {averageRating > 0 ? `${averageRating}/5` : "No ratings yet"}
          </p>
          <p className="text-xs text-slate-500">{totalReviews} verified reviews</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {testimonials.map((item) => (
          <article
            key={item.name}
            className="rounded-xl border border-fuchsia-100 bg-white p-4 shadow-sm"
          >
            <Stars rating={item.rating} />
            <p className="mt-3 text-sm leading-6 text-slate-700">&ldquo;{item.feedback}&rdquo;</p>
            <p className="mt-4 text-sm font-semibold text-fuchsia-900">{item.name}</p>
            <p className="text-xs text-slate-500">{item.location}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
