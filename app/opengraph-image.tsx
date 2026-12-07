import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "Yoruba Indigenes' Foundation";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return ogCard({
    kicker: "Uniting the global Yoruba",
    title: "Yoruba Indigenes' Foundation",
  });
}
