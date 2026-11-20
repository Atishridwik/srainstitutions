import type { MetadataRoute } from "next";
import { PUBLIC_ORIGIN } from "@/lib/site";
import { publishedLittleBuds } from "@/lib/published";
import { informationPages } from "@/lib/information-pages";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await publishedLittleBuds();
  return [
    { url: `${PUBLIC_ORIGIN}/`, lastModified: content?.searchUpdatedAt },
    ...Object.keys(informationPages).map((slug) => ({ url: `${PUBLIC_ORIGIN}/${slug}` })),
  ];
}
