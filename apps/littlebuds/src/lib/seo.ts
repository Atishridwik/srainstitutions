import type { Metadata } from "next";
import { QUESTIONS } from "@/components/sections/contact";
import { PUBLIC_ORIGIN, PARENT_ORIGIN, school } from "./site";
import { schoolIndexing } from "@sra/platform/indexing";

const homepage = `${PUBLIC_ORIGIN}/`;

export const homepageMetadata: Metadata = {
  title: { absolute: school.title },
  description: school.description,
  alternates: { canonical: homepage },
  robots: { index: schoolIndexing("littlebuds"), follow: true, googleBot: { index: schoolIndexing("littlebuds"), follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: {
    type: "website", locale: "en_IN", url: homepage, siteName: school.name,
    title: school.title, description: school.description,
    images: [{ url: `${PUBLIC_ORIGIN}/images/logo.jpeg`, width: 1080, height: 1080, alt: `${school.name} — Kindergarten in Sulur, Coimbatore` }],
  },
  twitter: { card: "summary_large_image", title: school.title, description: school.description, images: [`${PUBLIC_ORIGIN}/images/logo.jpeg`] },
  verification: { google: process.env.GOOGLE_VERIFICATION_LITTLEBUDS || process.env.GOOGLE_SITE_VERIFICATION || undefined },
  other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  category: "Education",
};

export const schoolStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Preschool", "@id": `${PUBLIC_ORIGIN}/#school`, name: school.name, alternateName: school.shortName,
      url: homepage, description: school.description, slogan: school.tagline,
      logo: { "@type": "ImageObject", url: `${PUBLIC_ORIGIN}/images/logo.jpeg`, width: 1080, height: 1080 },
      foundingDate: school.founded, telephone: school.telephone,
      address: { "@type": "PostalAddress", streetAddress: school.streetAddress, addressLocality: school.addressLocality, addressRegion: school.addressRegion, postalCode: school.postalCode, addressCountry: school.country },
      hasMap: school.directions,
      parentOrganization: { "@type": "EducationalOrganization", "@id": `${PARENT_ORIGIN}/#organization`, name: "SRA Institutions", url: PARENT_ORIGIN },
      contactPoint: { "@type": "ContactPoint", telephone: school.telephone, contactType: "admissions enquiries", url: `${PUBLIC_ORIGIN}/#admissions` },
    },
    {
      "@type": "WebSite", "@id": `${PUBLIC_ORIGIN}/#website`, url: homepage, name: school.name,
      alternateName: [school.shortName, new URL(PUBLIC_ORIGIN).hostname], inLanguage: "en-IN", publisher: { "@id": `${PUBLIC_ORIGIN}/#school` },
    },
    {
      "@type": "WebPage", "@id": `${PUBLIC_ORIGIN}/#webpage`, url: homepage, name: school.title,
      description: school.description, inLanguage: "en-IN", isPartOf: { "@id": `${PUBLIC_ORIGIN}/#website` },
      mainEntity: { "@id": `${PUBLIC_ORIGIN}/#school` }, hasPart: [{ "@id": `${PUBLIC_ORIGIN}/#programs-list` }, { "@id": `${PUBLIC_ORIGIN}/#parent-questions` }],
    },
    {
      "@type": "ItemList", "@id": `${PUBLIC_ORIGIN}/#programs-list`, name: "Early years programs",
      itemListElement: school.programs.map((name, index) => ({ "@type": "ListItem", position: index + 1, name, url: `${PUBLIC_ORIGIN}/#programs` })),
    },
    {
      // Semantic answers matching the six visible cards, not a promise of FAQ rich results.
      "@type": "FAQPage", "@id": `${PUBLIC_ORIGIN}/#parent-questions`, url: `${PUBLIC_ORIGIN}/#contact`, inLanguage: "en-IN",
      isPartOf: { "@id": `${PUBLIC_ORIGIN}/#webpage` },
      mainEntity: QUESTIONS.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
    },
  ],
};
