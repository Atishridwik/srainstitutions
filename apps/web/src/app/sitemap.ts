import { PUBLIC_ORIGIN } from "@sra/platform/content";
export default function sitemap() {
  return [
    "",
    "about",
    "academics",
    "campus",
    "student-life",
    "admissions",
    "admission-enquiry",
    "contact",
    "faq",
    "privacy-policy",
  ].map((p) => ({
    url: `${PUBLIC_ORIGIN}/${p}`,
    changeFrequency: "monthly" as const,
    priority: p ? 0.7 : 1,
  }));
}
