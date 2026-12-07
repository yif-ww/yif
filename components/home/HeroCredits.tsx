import { HERO_ICONS } from "@/lib/hero-icons";
import { JsonLd } from "@/components/shared/JsonLd";

const SITE_URL = "https://www.yifww.org";

/**
 * "Photo credits" disclosure under the hero (CC BY and CC BY-SA require
 * attribution), plus the ItemList of Person structured data for the hero icons.
 */
export function HeroCredits() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Iconic Yoruba figures",
    itemListElement: HERO_ICONS.map((icon, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Person",
        name: icon.name,
        description: icon.role,
        image: `${SITE_URL}${icon.image.src}`,
        sameAs: icon.wikipediaUrl,
      },
    })),
  };

  return (
    <div className="bg-yif-navy-dark px-6 py-3 text-white/75 sm:px-10 lg:px-14">
      <JsonLd data={itemList} />
      <details className="group mx-auto max-w-7xl text-xs">
        <summary className="inline-flex cursor-pointer list-none items-center gap-2 py-1.5 uppercase tracking-[0.2em] text-white/85 hover:text-yif-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yif-gold-light [&::-webkit-details-marker]:hidden">
          Photo credits
          <span
            aria-hidden
            className="transition-transform duration-200 group-open:rotate-180"
          >
            ▾
          </span>
        </summary>
        <ul className="mt-2 grid gap-x-8 gap-y-1.5 pb-2 leading-relaxed sm:grid-cols-2 lg:grid-cols-3">
          {HERO_ICONS.map((icon) => (
            <li key={icon.id}>
              <span className="text-white">{icon.name}</span>
              {": "}
              {icon.credit.sourceUrl ? (
                <>
                  <a
                    href={icon.credit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-yif-gold-light"
                  >
                    photo
                  </a>{" "}
                  by {icon.credit.author},{" "}
                  {icon.credit.licenseUrl ? (
                    <a
                      href={icon.credit.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 hover:text-yif-gold-light"
                    >
                      {icon.credit.license}
                    </a>
                  ) : (
                    icon.credit.license
                  )}
                  {icon.credit.note ? ` (${icon.credit.note.toLowerCase()})` : ""}
                  , via Wikimedia Commons.
                </>
              ) : (
                <>
                  photo: {icon.credit.author}. {icon.credit.license}
                  {icon.credit.note ? ` (${icon.credit.note.toLowerCase()})` : ""}
                  .
                </>
              )}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
