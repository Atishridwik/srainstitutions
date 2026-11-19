import { headers } from "next/headers";
import Homepage from "../components/homepage";
import { getSnapshot } from "@sra/platform/service";
import { PUBLIC_ORIGIN } from "@sra/platform/content";
export const dynamic = "force-dynamic";
export const metadata = {
  title: {
    absolute:
      "SRA International School | Planned CBSE Curriculum | Sulur, Coimbatore",
  },
  description:
    "Opening in 2027–28 with Classes 1–7, a planned CBSE curriculum, a 2.57-acre academic campus and separate sports grounds in Sengathurai, Sulur. Admission enquiries open.",
  alternates: { canonical: PUBLIC_ORIGIN },
  openGraph: {
    title: "SRA International School",
    description: "Inspiring Minds. Building Futures. Opening 2027–28.",
    url: PUBLIC_ORIGIN,
    images: ["/images/campus/front-1440.webp"],
  },
};
export default async function Page() {
  const data = await getSnapshot();
  const nonce = (await headers()).get("x-nonce") || undefined;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "School",
        "@id": PUBLIC_ORIGIN + "/#school",
        name: data.settings.name,
        url: PUBLIC_ORIGIN,
        logo: PUBLIC_ORIGIN + "/images/campus/logo.webp",
        description:
          "Upcoming school opening 2027–28 with Classes 1–7 and a planned CBSE curriculum. Affiliation application in progress.",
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
        url: PUBLIC_ORIGIN,
        name: data.settings.name,
        inLanguage: "en-IN",
        publisher: {"@id": PUBLIC_ORIGIN + "/#school"},
      },
      {
        "@type": "WebPage",
        "@id": PUBLIC_ORIGIN + "/#webpage",
        url: PUBLIC_ORIGIN,
        name: data.settings.name,
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: {"@id": PUBLIC_ORIGIN + "/#website"},
        mainEntity: {"@id": PUBLIC_ORIGIN + "/#school"},
      },
    ],
  };
  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Homepage data={data} />
    </>
  );
}
