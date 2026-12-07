import { prisma } from "@/lib/prisma";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "YIF news";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    select: { title: true, isPublished: true },
  });
  return ogCard({
    kicker: "YIF News",
    title: post?.isPublished ? post.title : "News and Blog",
  });
}
