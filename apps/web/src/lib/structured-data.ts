// Enhanced Structured Data for GEO (Generative Engine Optimization) and AEO (Answer Engine Optimization)

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": "https://srainstitutions.in",
  "name": "SRA Little Buds Academy",
  "alternateName": ["SRA Little Buds", "SRA Academy Sulur", "Little Buds Academy Sulur"],
  "legalName": "Sree Arumugham Valliammal Educational and Charitable Trust",
  "url": "https://srainstitutions.in",
  "logo": "https://srainstitutions.in/logo.png",
  "image": "https://srainstitutions.in/og-image.jpg",
  "description": "SRA Little Buds Academy is the best Montessori play school in Sulur, Coimbatore, Tamil Nadu. We provide premium kindergarten education with audio-visual learning, activity-based teaching, and skills development programs for children aged 2-6 years. Established in 2021, we are rated 4.7 stars by 71+ parents.",
  "slogan": "Where Little Buds Bloom into Confident Learners",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "24CQ+P57, Behind Kongu Mahal, Brindavan Garden",
    "addressLocality": "Sulur",
    "addressRegion": "Tamil Nadu",
    "postalCode": "641401",
    "addressCountry": "IN"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "11.0255",
    "longitude": "77.1231"
  },
  "areaServed": {
    "@type": "GeoCircle",
    "geoMidpoint": {
      "@type": "GeoCoordinates",
      "latitude": "11.0255",
      "longitude": "77.1231"
    },
    "geoRadius": "10000"
  },
  "telephone": "+919865875567",
  "email": "slittlebudsacademy@gmail.com",
  "priceRange": "$$",
  "currenciesAccepted": "INR",
  "paymentAccepted": "Cash, UPI, Bank Transfer",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.7",
    "reviewCount": "71",
    "bestRating": "5",
    "worstRating": "1"
  },
  "foundingDate": "2021",
  "numberOfEmployees": {
    "@type": "QuantitativeValue",
    "value": "15"
  },
  "openingHours": "Mo-Sa 09:00-18:00",
  "sameAs": [
    "https://www.facebook.com/sralittlebuds",
    "https://www.instagram.com/sralittlebuds",
    "https://www.justdial.com/Coimbatore/SRA-Little-Buds-Academy"
  ],
  "knowsAbout": [
    "Montessori Education",
    "Early Childhood Education",
    "Audio-Visual Learning",
    "Activity-Based Learning",
    "Skills Development",
    "Kindergarten Education",
    "Preschool Education",
    "Child Development",
    "Holistic Learning"
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Educational Programs",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "EducationalOccupationalProgram",
          "name": "Montessori Learning Program",
          "description": "Hands-on, child-led discovery with carefully designed Montessori materials that spark curiosity and build independence for children aged 3-6 years",
          "timeToComplete": "P4Y",
          "occupationalCategory": "Early Childhood Education",
          "educationalLevel": "Preschool",
          "typicalAgeRange": "3-6 years"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "EducationalOccupationalProgram",
          "name": "Audio-Visual Teaching Program",
          "description": "Engaging multimedia lessons that make concepts come alive through interactive screens, videos, and digital storytelling for children aged 3-6 years",
          "timeToComplete": "P3Y",
          "educationalLevel": "Preschool",
          "typicalAgeRange": "3-6 years"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "EducationalOccupationalProgram",
          "name": "Skills Development Program",
          "description": "Focused programs nurturing cognitive, social, emotional, and creative skills for holistic child development for children aged 2-6 years",
          "timeToComplete": "P4Y",
          "educationalLevel": "Preschool",
          "typicalAgeRange": "2-6 years"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "EducationalOccupationalProgram",
          "name": "Activity-Based Learning Program",
          "description": "Structured play activities designed to teach through experience—puzzles, games, art, and group projects for children aged 2-5 years",
          "timeToComplete": "P3Y",
          "educationalLevel": "Preschool",
          "typicalAgeRange": "2-5 years"
        }
      }
    ]
  },
  "amenityFeature": [
    {
      "@type": "LocationFeatureSpecification",
      "name": "Montessori Classrooms",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Audio-Visual Room with Projector",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Indoor Play Area",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Outdoor Playground",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "CCTV Monitoring",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Child-Proofed Premises",
      "value": true
    }
  ]
};

export const faqSchema = {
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
    },
    {
      "@type": "Question",
      "name": "What are the school timings at SRA Little Buds Academy?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "SRA Little Buds Academy is open Monday to Saturday, starting at 9:00 AM. Please contact us at +91 98658 75567 for exact closing times and schedule details."
      }
    },
    {
      "@type": "Question",
      "name": "How can I enroll my child at SRA Little Buds Academy?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You can enroll your child by filling out the enrollment form on our website, calling us at +91 98658 75567, or visiting us directly at our campus in Sulur. We also offer free campus visits."
      }
    },
    {
      "@type": "Question",
      "name": "What facilities does SRA Little Buds Academy offer?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We offer Montessori classrooms, an indoor play area, outdoor playground, a dedicated audio-visual room with projector, safe and hygienic spaces, and a healthy meal policy."
      }
    }
  ]
};

export const breadcrumbSchema = {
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
};

export const reviewSchema = {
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
  "reviewBody": "The teaching methods here are amazing! My daughter loves going to school every day. The Montessori approach has made her so confident and curious.",
  "datePublished": "2024-01-15"
};
