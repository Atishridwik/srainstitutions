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
export const metadata: Metadata = {
  metadataBase: new URL(PUBLIC_ORIGIN),
  title: { default: school.name, template: "%s | " + school.name },
  robots: { index: schoolIndexing("littlebuds"), follow: true },
  icons: { icon: { url: "/images/sra-little-buds-favicon.png", sizes: "192x192", type: "image/png" } },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <MediaProvider>{children}</MediaProvider>
        <footer className="littlebuds-footer">
          SRA Little Buds Academy · Success Through Endeavour
          <br />
          <Link href="/privacy-policy">Privacy Policy</Link>
        </footer>
      </body>
    </html>
  );
}
