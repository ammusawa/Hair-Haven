import { Storefront } from "@/components/storefront";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HomeHero } from "@/components/home-hero";
import { HomeOrderTracker } from "@/components/home-order-tracker";
import { NewArrivals } from "@/components/new-arrivals";
import { TopProducts } from "@/components/top-products";
import { CustomerFeedback } from "@/components/customer-feedback";
import { getNewArrivals, getProducts, getTopSellingProducts } from "@/lib/products";
import { getApprovedTestimonials, getTestimonialSummary } from "@/lib/testimonials";

type PageProps = {
  searchParams?: Promise<{ search?: string; category?: string }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const search = params.search ?? "";
  const category = params.category ?? "All";
  const products = await getProducts({ search, category });
  const arrivals = await getNewArrivals(5);
  const topProducts = await getTopSellingProducts(5);
  const topProductIds = topProducts.map((product) => product.id);
  const testimonials = await getApprovedTestimonials(6);
  const testimonialSummary = await getTestimonialSummary();

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <HomeHero />
      <HomeOrderTracker />
      <NewArrivals products={arrivals} />
      <TopProducts products={topProducts} />
      <CustomerFeedback
        testimonials={testimonials}
        averageRating={testimonialSummary.averageRating}
        totalReviews={testimonialSummary.totalReviews}
      />
      <Storefront
        products={products}
        initialSearch={search}
        initialCategory={category}
        topProductIds={topProductIds}
      />
      <SiteFooter />
    </main>
  );
}
