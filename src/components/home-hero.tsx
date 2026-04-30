import Image from "next/image";
import { getHomeHeroMedia } from "@/lib/local-store";

const animationClasses = [
  "animate-[floatY_5s_ease-in-out_infinite]",
  "animate-[floatY_6s_ease-in-out_infinite] [animation-delay:0.2s]",
  "animate-[floatY_5.5s_ease-in-out_infinite] [animation-delay:0.4s]",
  "animate-[floatY_6.2s_ease-in-out_infinite] [animation-delay:0.15s]",
  "animate-[floatY_5.3s_ease-in-out_infinite] [animation-delay:0.35s]",
  "animate-[floatY_5.8s_ease-in-out_infinite] [animation-delay:0.5s]",
];

export async function HomeHero() {
  const mediaItems = await getHomeHeroMedia();
  const visibleMedia = mediaItems.slice(0, 6);

  return (
    <section className="border-b border-fuchsia-100 bg-gradient-to-r from-rose-100 via-fuchsia-50 to-pink-100">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-8 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div>
          <p className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-fuchsia-700">
            New in store
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-fuchsia-950 md:text-4xl">
            Beauty-first hair care for women who want healthy, confident styles
          </h2>
          <p className="mt-3 max-w-xl text-sm text-fuchsia-800 md:text-base">
            Discover premium shampoos, conditioners, serums, and styling products curated for
            modern women. Enjoy fast delivery across Nigeria and exclusive beauty offers weekly.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-white px-3 py-1 text-fuchsia-800 shadow-sm">
              Free delivery over ₦30,000
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-fuchsia-800 shadow-sm">
              Weekly bundle discounts
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {visibleMedia.map((item, index) => (
            <div
              key={`${item.src}-${index}`}
              className={`relative h-28 overflow-hidden rounded-xl bg-white shadow-md ${animationClasses[index % animationClasses.length]}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 768px) 33vw, 180px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
