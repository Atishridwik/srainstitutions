import Link from "next/link";
import type { Metadata } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500-italic.css";
import "./styles.css";
import { PUBLIC_ORIGIN } from "@sra/platform/content";
export const metadata: Metadata = {
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
  metadataBase: new URL(PUBLIC_ORIGIN),
  title: {
    default: "SRA International School",
    template: "%s | SRA International School",
  },
  icons: { icon: "/images/campus/logo.webp" },
  robots: { index: process.env.INDEXING_ENABLED === "true", follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <Link prefetch={false} href="#main-content" className="skip-link">
          Skip to content
        </Link>
        {children}
      </body>
    </html>
  );
}
