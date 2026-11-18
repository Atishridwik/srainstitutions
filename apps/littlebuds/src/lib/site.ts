export const PUBLIC_HOST = "sralittlebuds.srainstitutions.in";
export const ADMIN_HOST = "admin.sralittlebuds.srainstitutions.in";
export const PUBLIC_ORIGIN = `https://${PUBLIC_HOST}`;
export const ADMIN_ORIGIN = `https://${ADMIN_HOST}`;
export const PARENT_ORIGIN = "https://srainstitutions.in";
// Reserved for its own project and identity; never a canonical alias for Little Buds.
export const INTERNATIONAL_ORIGIN = "https://srainternational.srainstitutions.in";

export const school = {
  name: "SRA Little Buds Academy",
  shortName: "SRA Little Buds",
  tagline: "Success Through Endeavour",
  title: "SRA Little Buds Academy | Kindergarten in Sulur, Coimbatore",
  description: "SRA Little Buds Academy is a Montessori-inspired kindergarten in Sulur, Coimbatore, offering Playgroup, Pre-KG, LKG and UKG. Enquire or arrange a campus visit.",
  phone: "+91 98658 75567",
  telephone: "+919865875567",
  whatsapp: "https://wa.me/919865875567",
  directions: "https://maps.app.goo.gl/FRuuZTddYDLUEG5F8",
  streetAddress: "5 A, Brindhavan Garden, 3rd Street",
  addressLocality: "Sulur, Coimbatore",
  addressRegion: "Tamil Nadu",
  postalCode: "641401",
  country: "IN",
  founded: "2021",
  programs: ["Playgroup", "Pre-KG", "LKG", "UKG"],
} as const;

export const fullSchoolAddress = `${school.streetAddress}, ${school.addressLocality}, ${school.addressRegion} ${school.postalCode}`;
