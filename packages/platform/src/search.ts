import { internationalGrades, littleBudsGrades } from "./validation";

const descriptionLength = 200;

export function publishedSearchDescription(
  fallback: string,
  schoolContext: string,
  publishedBody?: string,
): string {
  const copy = publishedBody?.replace(/\s+/g, " ").trim();
  if (!copy) return fallback;
  const description = `${schoolContext} ${copy}`;
  if (description.length <= descriptionLength) return description;
  return description.slice(0, descriptionLength - 1).replace(/\s+\S*$/, "").trimEnd() + "…";
}

type EnquiryTopicInput = { classRequested?: unknown; createdAt?: string; status?: unknown };

export function enquirySearchTopics(
  school: "international" | "littlebuds",
  enquiries: EnquiryTopicInput[],
  now: number,
) {
  const since = now - 90 * 86400_000;
  const grades = school === "international" ? internationalGrades : littleBudsGrades;
  const totals = new Map(grades.map((grade) => [String(grade), 0]));
  for (const enquiry of enquiries) {
    const date = Date.parse(enquiry.createdAt ?? "");
    const grade = String(enquiry.classRequested ?? "");
    if (date >= since && date <= now && enquiry.status !== "Invalid / Duplicate" && totals.has(grade)) {
      totals.set(grade, totals.get(grade)! + 1);
    }
  }
  return [...totals]
    .filter(([, count]) => count >= 5)
    .sort((a, b) => b[1] - a[1])
    .map(([grade, count]) => ({ label: school === "international" ? `Class ${grade}` : grade, count }));
}
