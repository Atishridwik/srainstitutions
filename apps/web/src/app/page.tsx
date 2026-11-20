import { headers } from "next/headers";
import type { Metadata } from "next";
import Homepage from "../components/homepage";
import { publishedSchool } from "./published";
import { PUBLIC_ORIGIN, settings, type Snapshot } from "@sra/platform/content";
import { publishedSearchDescription } from "@sra/platform/search";
export const dynamic = "force-dynamic";
const schoolName = settings.name;
const homepage = `${PUBLIC_ORIGIN}/`;
const schoolContext = "SRA International School is a planned primary and middle school in Sengathurai, Sulur, Coimbatore.";

function searchDescription(data: Snapshot) {
  const fallback = `${schoolContext} Opening in ${data.settings.academicYear} with Classes 1–7. ${data.settings.admissionStatus}.`;
  return publishedSearchDescription(fallback, schoolContext, data.searchUpdatedAt ? data.sections[0].body : undefined);
}

export async function generateMetadata(): Promise<Metadata> {
  const description = searchDescription(await publishedSchool());
  return {
    title: { absolute: `${schoolName} | Primary School in Sulur, Coimbatore` },
    description,
    alternates: { canonical: homepage },
    openGraph: {
      type: "website", locale: "en_IN", siteName: schoolName, title: schoolName,
      description, url: homepage, images: ["/images/campus/front-1440.webp"],
    },
  };
}
export default async function Page() {
  const [data, requestHeaders] = await Promise.all([publishedSchool(), headers()]);
  const description = searchDescription(data);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "School",
        "@id": PUBLIC_ORIGIN + "/#school",
        name: schoolName,
        url: homepage,
        logo: PUBLIC_ORIGIN + "/images/campus/logo.webp",
        description:
          `Planned primary and middle school in Sengathurai, Sulur, Coimbatore. Opening in ${data.settings.academicYear} with Classes 1–7 and a planned CBSE curriculum. Affiliation application in progress.`,
        address: {
          "@type": "PostalAddress",
          streetAddress: "SF No. 118/6A1, Ondiveeran Thottam, Sengathurai",
          addressLocality: "Sulur, Coimbatore",
          addressRegion: "Tamil Nadu",
          postalCode: "641401",
          addressCountry: "IN",
        },
        ...(data.settings.contactVerified && data.settings.phone
          ? { telephone: data.settings.phone }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": PUBLIC_ORIGIN + "/#website",
        url: homepage,
        name: schoolName,
        alternateName: ["SRA International", new URL(PUBLIC_ORIGIN).hostname],
        inLanguage: "en-IN",
        publisher: {"@id": PUBLIC_ORIGIN + "/#school"},
      },
      {
        "@type": "WebPage",
        "@id": PUBLIC_ORIGIN + "/#webpage",
        url: homepage,
        name: schoolName,
        description,
        dateModified: data.searchUpdatedAt,
        inLanguage: "en-IN",
        isPartOf: {"@id": PUBLIC_ORIGIN + "/#website"},
        mainEntity: {"@id": PUBLIC_ORIGIN + "/#school"},
      },
    ],
  };
  return (
    <>
      <script
        nonce={requestHeaders.get("x-nonce") || undefined}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Homepage data={data} />
    </>
  );
}
