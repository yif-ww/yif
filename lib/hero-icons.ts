/**
 * Homepage hero slideshow: iconic Yoruba figures.
 *
 * Rules (owner): royals, history, arts and culture, and diaspora figures. No
 * clergy. On 2026-12-07 the owner asked for the founder (Oduduwa), the Ooni, the
 * Alaafin and the governors of Oyo, Osun, Ekiti, Ondo, Lagos, Ogun, Kwara, Edo
 * and Delta, in that order, ahead of the others. Only those with a freely
 * licensed photo of usable quality are here; the rest are listed in HANDOFF.md.
 * Governors are office-holders: update `role` and the order after elections.
 *
 * Photos come from Wikimedia Commons only. Every photo is at least 1200 px on
 * its short side after cropping, freely licensed, and credited below. The
 * credits are rendered on the page ("Photo credits"), as CC BY and CC BY-SA
 * require. Anyone without such a photo stays out of the hero and remains in
 * the Wall of Influence (`lib/yoruba-icons.ts`).
 */

export type HeroTag =
  | "Royalty"
  | "Statesman"
  | "Activist"
  | "Arts & Letters"
  | "Music"
  | "Cinema"
  | "Sport"
  | "Democracy"
  | "Governance";

export interface HeroIcon {
  id: string;
  name: string;
  tag: HeroTag;
  /** One line, at most 90 characters, a fact from the person's Wikipedia page. */
  role: string;
  image: {
    /** JPEG fallback (960 px wide). AVIF and WebP variants sit beside it: see `heroSrcSet`. */
    src: string;
    /** Widths of the pre-generated `<id>-<width>.avif|webp` files in /public/image/hero-icons. */
    widths: readonly number[];
    width: number;
    height: number;
    /** CSS `object-position` on wide screens. */
    focal: string;
    /** CSS `object-position` on phones, where the portrait fills the hero. */
    focalMobile: string;
    /** Optional upward shift on phones (a CSS length or %), to lift a tight face clear of the caption panel. */
    shiftMobile?: string;
    alt: string;
  };
  credit: {
    author: string;
    license: string;
    licenseUrl: string;
    /** Commons file page. */
    sourceUrl: string;
    note?: string;
  };
  /** Matching id in `lib/yoruba-icons.ts`; its profile opens in the icons wall. */
  iconId?: string;
  wikipediaUrl: string;
}

const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";
const CC_BY_2 = "https://creativecommons.org/licenses/by/2.0/";

export const HERO_ICONS: readonly HeroIcon[] = [
  {
    id: "oduduwa",
    name: "Oduduwa",
    tag: "Royalty",
    role: "Ancestral founder of the Yoruba and first Ooni of Ifẹ, in Yoruba tradition.",
    image: {
      src: "/image/hero-icons/oduduwa-960.jpg",
      widths: [640, 960, 1280, 1600],
      width: 2570,
      height: 3427,
      focal: "50% 0%",
      focalMobile: "50% 0%",
      alt: "The grey statue of Oduduwa in flowing robes, holding a tall staff topped with a bird, with a hen at its feet.",
    },
    credit: {
      author: "Tunde Akangbe",
      license: "CC BY-SA 4.0",
      licenseUrl: CC_BY_SA_4,
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Oduduwa_02.jpg",
      note: "Cropped; a statue, not a portrait from life",
    },
    wikipediaUrl: "https://en.wikipedia.org/wiki/Oduduwa",
  },
  {
    id: "ooni-ogunwusi",
    name: "Oba Adeyeye Enitan Ogunwusi, Ọjájá II",
    tag: "Royalty",
    role: "51st Ooni of Ifẹ and spiritual head of the Yoruba, on the throne since 2015.",
    image: {
      src: "/image/hero-icons/ooni-ogunwusi-960.jpg",
      widths: [640, 960, 1280, 1600],
      width: 1650,
      height: 2200,
      focal: "50% 6%",
      focalMobile: "50% 0%",
      alt: "Oba Adeyeye Enitan Ogunwusi, the Ooni of Ifẹ, seated in a white garment and a beaded gold cap.",
    },
    credit: {
      author: "Isani Bright",
      license: "CC BY-SA 4.0",
      licenseUrl: CC_BY_SA_4,
      sourceUrl: "https://commons.wikimedia.org/wiki/File:OONI_OF_IFE.jpg",
      note: "Cropped",
    },
    iconId: "ooni-ogunwusi",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Adeyeye_Enitan_Ogunwusi",
  },
  {
    id: "babajide-sanwo-olu",
    name: "Babajide Sanwo-Olu",
    tag: "Governance",
    role: "Governor of Lagos State since 2019.",
    image: {
      src: "/image/hero-icons/babajide-sanwo-olu-960.jpg",
      widths: [640, 960, 1080],
      width: 1080,
      height: 1080,
      focal: "50% 30%",
      focalMobile: "50% 30%",
      shiftMobile: "-17%",
      alt: "Babajide Sanwo-Olu smiling, in round glasses and a blue-and-white patterned cap.",
    },
    credit: {
      author: "Ademola Olaniran",
      license: "CC BY-SA 4.0",
      licenseUrl: CC_BY_SA_4,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Babajide_sanwo_olu_official_portrait.jpg",
    },
    wikipediaUrl: "https://en.wikipedia.org/wiki/Babajide_Sanwo-Olu",
  },
  {
    id: "abdulrahman-abdulrazaq",
    name: "AbdulRahman AbdulRazaq",
    tag: "Governance",
    role: "Governor of Kwara State since 2019.",
    image: {
      src: "/image/hero-icons/abdulrahman-abdulrazaq-960.jpg",
      widths: [640, 960, 1220],
      width: 1220,
      height: 1728,
      focal: "50% 40%",
      focalMobile: "50% 0%",
      shiftMobile: "-13%",
      alt: "AbdulRahman AbdulRazaq in glasses, a patterned cap and a white tunic.",
    },
    credit: {
      author: "Cuttondigital",
      license: "CC BY-SA 4.0",
      licenseUrl: CC_BY_SA_4,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:AbdulRahman_AbdulRasaq_(cropped).jpg",
      note: "Cropped version",
    },
    wikipediaUrl: "https://en.wikipedia.org/wiki/AbdulRahman_AbdulRazaq",
  },
  {
    id: "wole-soyinka",
    name: "Prof. Wole Soyinka",
    tag: "Arts & Letters",
    role: "Playwright and poet; first African to win the Nobel Prize in Literature (1986).",
    image: {
      src: "/image/hero-icons/wole-soyinka-960.jpg",
      widths: [640, 960, 1280, 1600],
      width: 1800,
      height: 2400,
      focal: "50% 25%",
      focalMobile: "50% 100%",
      alt: "Wole Soyinka with white hair and beard, hands clasped, in conversation at Stockholm Public Library in 2018.",
    },
    credit: {
      author: "Frankie Fouganthin",
      license: "CC BY-SA 4.0",
      licenseUrl: CC_BY_SA_4,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Wole_Soyinka_in_2018_(3x4_cropped).jpg",
      note: "Cropped",
    },
    iconId: "wole-soyinka",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Wole_Soyinka",
  },
  {
    id: "hakeem-olajuwon",
    name: "Hakeem Olajuwon",
    tag: "Sport",
    role: "Born in Lagos; two-time NBA champion and Finals MVP with the Houston Rockets.",
    image: {
      src: "/image/hero-icons/hakeem-olajuwon-960.jpg",
      widths: [640, 960, 1280, 1572],
      width: 1572,
      height: 1988,
      focal: "50% 0%",
      focalMobile: "50% 0%",
      alt: "Hakeem Olajuwon in a black-and-white photograph, seated in a checked jacket, looking down as he signs an autograph.",
    },
    credit: {
      author: "University of Houston Digital Library",
      license: "Public domain",
      licenseUrl:
        "https://commons.wikimedia.org/wiki/File:Hakeemsigningautocropped.jpg",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Hakeemsigningautocropped.jpg",
      note: "Cropped",
    },
    wikipediaUrl: "https://en.wikipedia.org/wiki/Hakeem_Olajuwon",
  },
  {
    id: "anthony-joshua",
    name: "Anthony Joshua",
    tag: "Sport",
    role: "Two-time unified heavyweight champion and 2012 Olympic super-heavyweight gold medallist.",
    image: {
      src: "/image/hero-icons/anthony-joshua-960.jpg",
      widths: [640, 960, 1280, 1600],
      width: 1800,
      height: 2044,
      focal: "46% 0%",
      focalMobile: "41% 0%",
      alt: "Anthony Joshua smiling, wearing his 2012 London Olympic gold medal.",
    },
    credit: {
      author: "Bill",
      license: "CC BY 2.0",
      licenseUrl: CC_BY_2,
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Anthony_Joshua.jpg",
      note: "Resized",
    },
    wikipediaUrl: "https://en.wikipedia.org/wiki/Anthony_Joshua",
  },
];

/**
 * `srcset` for a hero portrait. The files are generated ahead of time and
 * served as static assets, so the first portrait (the LCP element) never waits
 * on the runtime image optimizer.
 */
export function heroSrcSet(icon: HeroIcon, format: "avif" | "webp"): string {
  return icon.image.widths
    .map((w) => `/image/hero-icons/${icon.id}-${w}.${format} ${w}w`)
    .join(", ");
}

/** Matches the portrait area: about 64% of the viewport on desktop, all of it on phones. */
export const HERO_IMAGE_SIZES = "(min-width: 1024px) 64vw, 100vw";
