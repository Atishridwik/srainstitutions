import SchoolHomepage from "@/components/school-homepage";
import { homepageMetadata, schoolStructuredData } from "@/lib/seo";
import { headers } from "next/headers";

export const metadata = homepageMetadata;
export default async function Home() {
  const nonce = (await headers()).get("x-nonce") || undefined;
  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schoolStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <SchoolHomepage />
    </>
  );
}
