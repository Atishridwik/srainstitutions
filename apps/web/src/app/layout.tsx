import Link from "next/link";
import type { Metadata } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500-italic.css";
import "./styles.css";
import { PUBLIC_ORIGIN } from "@sra/platform/content";
import { publishedSchool } from "./published";
import { SiteImages } from "../components/site-image";
import { schoolIndexing } from "@sra/platform/indexing";
export const metadata: Metadata = {
  verification: {
    google: process.env.GOOGLE_VERIFICATION_INTERNATIONAL || process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
  metadataBase: new URL(PUBLIC_ORIGIN),
  title: {
    default: "SRA International School",
    template: "%s | SRA International School",
  },
  icons: { icon: { url: `${PUBLIC_ORIGIN}/images/sra-international-favicon.png`, sizes: "192x192", type: "image/png" } },
  robots: { index: schoolIndexing("international"), follow: true, googleBot: { index: schoolIndexing("international"), follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { media } = await publishedSchool();
  return (
    <html lang="en-IN">
      <body className="international-site">
        <Link prefetch={false} href="#main-content" className="skip-link">
          Skip to content
        </Link>
        <SiteImages images={media || []}>{children}</SiteImages>
      </body>
    </html>
  );
}
