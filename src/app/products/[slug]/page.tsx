import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProductActions } from "@/components/product-actions";
import { getProductBySlug } from "@/lib/products";
import { formatCurrency } from "@/lib/currency";
import { parseMediaUrls, isVideoMedia } from "@/lib/media";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }
  const mediaUrls = parseMediaUrls(product.imageUrl);
  const primaryMediaUrl = mediaUrls[0] ?? "";

  return (
    <main className="min-h-screen bg-slate-50">
      <SiteHeader />
      <article className="mx-auto mt-10 w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Link href="/products" className="text-sm text-pink-700">
          Back to products
        </Link>
        <div className="relative mt-4 h-80 overflow-hidden rounded-lg bg-slate-100">
          {isVideoMedia(primaryMediaUrl) ? (
            <video
              src={primaryMediaUrl}
              className="h-full w-full object-cover"
              controls
              playsInline
            />
          ) : (
            <Image
              src={primaryMediaUrl}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          )}
        </div>
        {mediaUrls.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {mediaUrls.slice(1, 9).map((url) => (
              <div key={url} className="relative h-20 overflow-hidden rounded-md bg-slate-100">
                {isVideoMedia(url) ? (
                  <video src={url} className="h-full w-full object-cover" muted autoPlay loop playsInline />
                ) : (
                  <Image src={url} alt={product.name} fill sizes="80px" className="object-cover" />
                )}
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 text-sm text-pink-700">{product.category}</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">{product.name}</h1>
        <p className="mt-4 text-slate-700">{product.description}</p>
        <p className="mt-5 text-2xl font-semibold text-slate-900">
          {formatCurrency(product.price)}
        </p>
        <p className="mt-2 text-sm text-slate-600">Stock available: {product.stock}</p>
        <ProductActions product={product} />
      </article>
      <SiteFooter />
    </main>
  );
}
