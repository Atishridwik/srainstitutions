import Link from "next/link";
import type { Metadata } from "next";
import "../index.css";
import "../compact-navigation.css";
import "../reference-polish.css";
import "./platform.css";
import "./photo-ratios.css";
import { MediaProvider } from "@/components/media/media-provider";
import { school, PUBLIC_ORIGIN } from "@/lib/site";
import { schoolIndexing } from "@sra/platform/indexing";
import { informationPages } from "@/lib/information-pages";
export const metadata: Metadata = {
  metadataBase: new URL(PUBLIC_ORIGIN),
  title: { default: school.name, template: "%s | " + school.name },
  robots: { index: schoolIndexing("littlebuds"), follow: true },
  verification: {
    google: process.env.GOOGLE_VERIFICATION_LITTLEBUDS || process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  icons: { icon: { url: `${PUBLIC_ORIGIN}/images/sra-little-buds-favicon.png`, sizes: "192x192", type: "image/png" } },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <MediaProvider>{children}</MediaProvider>
        <footer className="littlebuds-footer">
          SRA Little Buds Academy · Success Through Endeavour
          <br />
          <nav className="littlebuds-footer-links" aria-label="School information">
            {Object.entries(informationPages).map(([slug, page]) =>
              <Link href={`/${slug}`} key={slug} prefetch={false}>{page.label}</Link>
            )}
            <Link href="/privacy-policy" prefetch={false}>Privacy Policy</Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
