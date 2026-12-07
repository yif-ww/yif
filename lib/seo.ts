import type { Metadata } from "next";

/** Metadata for pages that must never be indexed (signed-in, admin, payment, invitation). */
export const NOINDEX: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Default share card (`app/opengraph-image.tsx`). A page that sets its own `openGraph`
 * replaces the one inherited from the root layout, including the file-convention image,
 * so every page names this image itself.
 */
const DEFAULT_IMAGE = "/opengraph-image";

interface PageMetadataInput {
  /** Short page title. The root layout's template adds " | Yoruba Indigenes' Foundation". */
  title: string;
  /** 120 to 160 characters, containing the page's main fact. */
  description: string;
  /** Site-relative path, for example "/about". Becomes the canonical URL. */
  path: string;
  type?: "website" | "article";
  /** Page-specific share image. Leave out for the branded default. Pass `null` where the route has its own `opengraph-image` file. */
  image?: string | null;
  /** Article fields (blog posts). */
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
  };
}

/**
 * Metadata for a public page (docs/SEO AEO GEO Standard.md §3): unique title and
 * description, canonical URL, Open Graph and Twitter cards. `metadataBase` in
 * the root layout turns the relative `path` into `https://www.yifww.org/...`.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  image,
  article,
}: PageMetadataInput): Metadata {
  const img = image === null ? undefined : (image ?? DEFAULT_IMAGE);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type,
      ...(article ?? {}),
      ...(img ? { images: [{ url: img, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(img ? { images: [img] } : {}),
    },
  };
}

/** Trim to at most `max` characters on a word boundary, adding an ellipsis when cut. */
export function clip(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:–-]+$/, "") + "…";
}
