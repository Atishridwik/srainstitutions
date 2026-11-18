import type { MetadataRoute } from "next";
import { PUBLIC_ORIGIN } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules:
      process.env.INDEXING_ENABLED === "true"
        ? [{ userAgent: "*", allow: "/", disallow: ["/api/"] }]
        : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${PUBLIC_ORIGIN}/sitemap.xml`,
  };
}
