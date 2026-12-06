import Image from "next/image";
import { HERITAGE_SITES } from "@/lib/heritage-sites";
import { JsonLd } from "@/components/shared/JsonLd";

const SITE_URL = "https://www.yifww.org";

/** "Yoruba Heritage Sites" band: a scroll-snap row of lazy-loaded place cards. */
export function HeritageSites() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Yoruba Heritage Sites",
    itemListElement: HERITAGE_SITES.map((site, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Place",
        name: site.name,
        description: site.location,
        image: `${SITE_URL}${site.src}`,
      },
    })),
  };

  return (
    <section
      id="heritage-sites"
      aria-labelledby="heritage-sites-heading"
      className="relative overflow-hidden bg-yif-cream py-20 sm:py-28"
    >
      <JsonLd data={itemList} />

      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-yif-navy-light">
            Where we come from
          </p>
          <h2
            id="heritage-sites-heading"
            className="font-display text-4xl font-semibold leading-tight text-yif-navy sm:text-5xl"
          >
            Yoruba Heritage Sites
          </h2>
          <p className="mt-5 text-base leading-relaxed text-yif-charcoal/75">
            Sacred groves, ancient palaces and hills that hold the memory of the
            Yoruba people, the places YIF works to protect and to share with the
            diaspora.
          </p>
        </div>
      </div>

      <ul
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:px-10 lg:px-14 [&::-webkit-scrollbar]:hidden"
        aria-label="Yoruba heritage sites"
      >
        {HERITAGE_SITES.map((site) => (
          <li
            key={site.src}
            className="snap-start shrink-0 basis-[78%] sm:basis-[44%] lg:basis-[30%] xl:basis-[24%]"
          >
            <figure className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-yif-navy">
              <Image
                src={site.src}
                alt={site.alt}
                fill
                loading="lazy"
                sizes="(min-width: 1280px) 24vw, (min-width: 1024px) 30vw, (min-width: 640px) 44vw, 78vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-yif-navy/90 via-yif-navy/10 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-display text-xl leading-tight text-white">
                  {site.name}
                </p>
                <p className="mt-1 text-sm text-white/80">{site.location}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
