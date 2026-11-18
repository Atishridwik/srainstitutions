import { PUBLIC_ORIGIN } from "@sra/platform/content";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      ...(process.env.INDEXING_ENABLED === "true"
        ? { allow: "/", disallow: ["/api/", "/preview/"] }
        : { disallow: "/" }),
    },
    sitemap: PUBLIC_ORIGIN + "/sitemap.xml",
  };
}
