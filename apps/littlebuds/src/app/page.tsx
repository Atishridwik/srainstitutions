import SchoolHomepage from "@/components/school-homepage";
import { homepageMetadata, schoolStructuredData } from "@/lib/seo";
import { headers } from "next/headers";
import { convexEnabled, remoteSnapshot } from "@sra/platform/convex";
import type { HeroCopy } from "@sra/platform/website-media";

export const metadata = homepageMetadata;
export default async function Home() {
  const nonce = (await headers()).get("x-nonce") || undefined;
  const content = convexEnabled() ? await remoteSnapshot<{ hero: HeroCopy }>().catch(() => null) : null;
  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schoolStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <SchoolHomepage hero={content?.hero} />
    </>
  );
}
