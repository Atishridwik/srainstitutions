import type { Metadata } from "next";
// v2
import "../index.css";
import Providers from "@/components/providers";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getToken } from "@/lib/auth-server";
import SchoolHeader from "@/components/school-header";
import WhatsAppButton from "@/components/whatsapp-button";
import GsapInit from "@/components/gsap-init";

import type { Metadata } from "next";
// v2
import "../index.css";
import Providers from "@/components/providers";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getToken } from "@/lib/auth-server";
import SchoolHeader from "@/components/school-header";
import WhatsAppButton from "@/components/whatsapp-button";
import GsapInit from "@/components/gsap-init";

export const metadata: Metadata = {
  title: "SRA Little Buds Academy | Premium Kindergarten in Sulur, Tamil Nadu",
  description: "SRA Little Buds Academy is a premium play school in Sulur, Tamil Nadu offering Montessori curriculum, audio-visual learning, and holistic child development. Rated 4.7 ⭐ by parents.",
  keywords: "kindergarten sulur, play school sulur, montessori school tamil nadu, SRA Little Buds Academy, preschool sulur, nursery school sulur, best kindergarten coimbatore, montessori preschool, audio visual learning, activity based learning, skills development for kids",
  authors: [{ name: "SRA Little Buds Academy" }],
  creator: "SRA Little Buds Academy",
  publisher: "SRA Little Buds Academy",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://srainstitutions.in",
    siteName: "SRA Little Buds Academy",
    title: "SRA Little Buds Academy | Premium Kindergarten in Sulur, Tamil Nadu",
    description: "Premium Montessori play school in Sulur offering audio-visual learning, activity-based education, and holistic child development. Rated 4.7⭐ by 71+ parents.",
    images: [
      {
        url: "https://srainstitutions.in/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SRA Little Buds Academy - Premium Kindergarten in Sulur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SRA Little Buds Academy | Premium Kindergarten in Sulur",
    description: "Premium Montessori play school in Sulur offering audio-visual learning and holistic child development. Rated 4.7⭐",
    images: ["https://srainstitutions.in/og-image.jpg"],
  },
  alternates: {
    canonical: "https://srainstitutions.in",
  },
  verification: {
    google: "your-google-verification-code", // Add your Google Search Console verification code
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let token: string | null = null;
  try { token = (await getToken()) ?? null; } catch {}

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="canonical" href="https://srainstitutions.in" />
        <meta name="geo.region" content="IN-TN" />
        <meta name="geo.placename" content="Sulur, Coimbatore" />
        <meta name="geo.position" content="11.0255;77.1231" />
        <meta name="ICBM" content="11.0255, 77.1231" />
        
        {/* Structured Data - Local Business */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              "@id": "https://srainstitutions.in",
              "name": "SRA Little Buds Academy",
              "alternateName": "SRA Little Buds",
              "url": "https://srainstitutions.in",
              "logo": "https://srainstitutions.in/logo.png",
              "image": "https://srainstitutions.in/og-image.jpg",
              "description": "Premium Montessori play school in Sulur, Tamil Nadu offering audio-visual learning, activity-based education, and holistic child development for children aged 2-6 years.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Sulur",
                "addressLocality": "Coimbatore",
                "addressRegion": "Tamil Nadu",
                "postalCode": "641402",
                "addressCountry": "IN"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": "11.0255",
                "longitude": "77.1231"
              },
              "telephone": "+919865875567",
              "priceRange": "$$",
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.7",
                "reviewCount": "71",
                "bestRating": "5",
                "worstRating": "1"
              },
              "foundingDate": "2021",
              "numberOfEmployees": "15+",
              "sameAs": [
                "https://www.facebook.com/sralittlebuds",
                "https://www.instagram.com/sralittlebuds"
              ]
            })
          }}
        />

        {/* Structured Data - Breadcrumb */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {
                  "@type": "ListItem",
                  "position": 1,
                  "name": "Home",
                  "item": "https://srainstitutions.in"
                }
              ]
            })
          }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ConvexClientProvider initialToken={token}>
          <Providers>
            <SchoolHeader />
            <GsapInit />
            <main className="min-h-screen">
              {children}
            </main>
            <WhatsAppButton />
          </Providers>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
