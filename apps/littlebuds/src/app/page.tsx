import SchoolHomepage from "@/components/school-homepage";
import { schoolPageMetadata, schoolStructuredData } from "@/lib/seo";
import { headers } from "next/headers";
import { publishedLittleBuds } from "@/lib/published";
import { school } from "@/lib/site";
import { publishedSearchDescription } from "@sra/platform/search";

async function searchCopy() {
  const content = await publishedLittleBuds();
  const description = publishedSearchDescription(
    school.description,
    "Montessori-inspired preschool and kindergarten in Sulur, Coimbatore.",
    content?.searchUpdatedAt ? content.hero.body : undefined,
  );
  return { content, description };
}

export async function generateMetadata() {
  return schoolPageMetadata("/", school.title, (await searchCopy()).description);
}

export default async function Home() {
  const [requestHeaders, { content, description }] = await Promise.all([headers(), searchCopy()]);
  return (
    <>
      <script
        nonce={requestHeaders.get("x-nonce") || undefined}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schoolStructuredData(description, content?.searchUpdatedAt)).replace(/</g, "\\u003c"),
        }}
      />
      <SchoolHomepage hero={content?.hero} />
    </>
  );
}
