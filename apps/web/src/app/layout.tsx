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
  title: "SRA Little Buds Academy | Best Montessori Kindergarten & Play School in Sulur, Coimbatore, Tamil Nadu",
  description: "SRA Little Buds Academy is the best Montessori play school in Sulur, Coimbatore, Tamil Nadu. We offer premium kindergarten education with audio-visual learning, activity-based teaching, and skills development for children aged 2-6 years. Rated 4.7⭐ by 71+ parents. Established 2021. Enroll your child today!",
  keywords: "SRA Little Buds Academy, kindergarten sulur, play school sulur, montessori school tamil nadu, best preschool sulur, nursery school sulur, kindergarten coimbatore, montessori preschool sulur, audio visual learning school, activity based learning, skills development for kids, best play school near me, top kindergarten sulur, preschool admission sulur, daycare sulur, early childhood education sulur",
  authors: [{ name: "SRA Little Buds Academy" }],
  creator: "SRA Little Buds Academy",
  publisher: "Sree Arumugham Valliammal Educational and Charitable Trust",
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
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
    title: "SRA Little Buds Academy | Best Montessori Kindergarten in Sulur, Coimbatore",
    description: "Premium Montessori play school in Sulur, Coimbatore offering audio-visual learning, activity-based education, and holistic child development for ages 2-6. Rated 4.7⭐ by 71+ parents. Enroll now!",
    images: [
      {
        url: "https://srainstitutions.in/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SRA Little Buds Academy - Best Montessori Kindergarten in Sulur, Coimbatore, Tamil Nadu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SRA Little Buds Academy | Best Montessori Kindergarten in Sulur",
    description: "Premium Montessori play school in Sulur offering audio-visual learning and holistic child development. Rated 4.7⭐ by 71+ parents.",
    images: ["https://srainstitutions.in/og-image.jpg"],
  },
  alternates: {
    canonical: "https://srainstitutions.in",
  },
  verification: {
    google: "your-google-verification-code",
  },
  category: "Education",
  classification: "Early Childhood Education, Kindergarten, Preschool, Montessori School",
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
                "streetAddress": "24CQ+P57, Behind Kongu Mahal, Brindavan Garden",
                "addressLocality": "Sulur, Coimbatore",
                "addressRegion": "Tamil Nadu",
                "postalCode": "641401",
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
              "openingHours": "Mo-Sa 09:00-18:00",
              "sameAs": [
                "https://www.facebook.com/sralittlebuds",
                "https://www.instagram.com/sralittlebuds"
              ],
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Educational Programs",
                "itemListElement": [
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "EducationalOccupationalProgram",
                      "name": "Montessori Learning",
                      "description": "Hands-on, child-led discovery with Montessori materials",
                      "timeToComplete": "P4Y",
                      "occupationalCategory": "Early Childhood Education"
                    }
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "EducationalOccupationalProgram",
                      "name": "Audio-Visual Teaching",
                      "description": "Interactive multimedia lessons for engaging learning",
                      "timeToComplete": "P3Y"
                    }
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "EducationalOccupationalProgram",
                      "name": "Skills Development",
                      "description": "Cognitive, social, emotional, and creative skills development",
                      "timeToComplete": "P4Y"
                    }
                  }
                ]
              }
            })
          }}
        />

        {/* FAQ Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "Where is SRA Little Buds Academy located?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "SRA Little Buds Academy is located at 24CQ+P57, Behind Kongu Mahal, Brindavan Garden, Sulur, Tamil Nadu – 641401. We are easily accessible from Sulur town and nearby areas of Coimbatore."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What is the age group for admission at SRA Little Buds Academy?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "We accept children from 2 to 6 years of age. Our programs include Skills Development (Ages 2–6), Activity-Based Learning (Ages 2–5), Audio-Visual Teaching (Ages 3–6), and Montessori Learning (Ages 3–6)."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What curriculum does SRA Little Buds Academy follow?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "We follow an integrated Montessori curriculum combined with audio-visual teaching, activity-based learning, and skills development programs. Our approach is child-led, hands-on, and focused on holistic development."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Is SRA Little Buds Academy a safe environment for children?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes, absolutely. Our campus is fully CCTV-monitored, child-proofed, and staffed with trained professionals at all times. Child safety is our top priority."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What is the Google rating of SRA Little Buds Academy?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "SRA Little Buds Academy is rated 4.7 out of 5 on Google, based on 71+ parent reviews. We are one of the highest-rated play schools in Sulur, Tamil Nadu."
                  }
                }
              ]
            })
          }}
        />

        {/* Review Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Review",
              "itemReviewed": {
                "@type": "EducationalOrganization",
                "name": "SRA Little Buds Academy"
              },
              "reviewRating": {
                "@type": "Rating",
                "ratingValue": "5",
                "bestRating": "5"
              },
              "author": {
                "@type": "Person",
                "name": "Priya Sharma"
              },
              "reviewBody": "The teaching methods here are amazing! My daughter loves going to school every day. The Montessori approach has made her so confident and curious."
            })
          }}
        />

        {/* Breadcrumb Schema */}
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
