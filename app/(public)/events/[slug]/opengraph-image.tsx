import { prisma } from "@/lib/prisma";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "YIF event";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({
    where: { slug },
    select: { title: true, isPublished: true },
  });
  return ogCard({
    kicker: "YIF Event",
    title: event?.isPublished ? event.title : "Events and Conferences",
  });
}
