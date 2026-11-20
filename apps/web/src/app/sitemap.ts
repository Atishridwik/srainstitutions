import { PUBLIC_ORIGIN } from "@sra/platform/content";
import { publishedSchool } from "./published";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const { searchUpdatedAt } = await publishedSchool();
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
    ...(p ? {} : { lastModified: searchUpdatedAt }),
  }));
}
