import type { Metadata } from "next";
import {schoolId,portalKind}from'@sra/platform/convex';
export async function generateMetadata():Promise<Metadata>{return {
  title: (await portalKind())==="superadmin"?"SRA Super Admin":(await schoolId())==="littlebuds"?"SRA Little Buds Academy Administration":"SRA International School Administration",
  robots: { index: false, follow: false },
};}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
