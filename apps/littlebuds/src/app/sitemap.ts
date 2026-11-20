import type { MetadataRoute } from "next";
import { PUBLIC_ORIGIN } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only canonical, indexable pages. Sections are anchors, not separate pages.
  return [{ url: `${PUBLIC_ORIGIN}/`, changeFrequency: "monthly", priority: 1 }];
}
