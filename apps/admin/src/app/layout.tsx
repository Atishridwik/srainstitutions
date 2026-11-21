import type { Metadata } from "next";
import { schoolId, portalKind } from "@sra/platform/convex";

export async function generateMetadata(): Promise<Metadata> {
  if (await portalKind() === "superadmin") {
    return {
      title: "SRA Super Admin",
      icons: { icon: "/images/sra-institutions-favicon.svg" },
      robots: { index: false, follow: false },
    };
  }
  const littleBuds = await schoolId() === "littlebuds";
  return {
    title: littleBuds ? "SRA Little Buds Academy Administration" : "SRA International School Administration",
    icons: { icon: littleBuds ? "/images/sra-little-buds-favicon.png" : "/images/sra-international-favicon.png" },
    robots: { index: false, follow: false },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
