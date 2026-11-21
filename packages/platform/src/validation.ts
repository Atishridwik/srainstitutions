import { z } from "zod";
import { sectionIds } from "./content";
export const text = (max = 200) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !/[<>\u0000]/.test(v), "Use plain text without markup.");
export const phone = z
  .string()
  .transform((v) =>
    v
      .replace(/[\s()+-]/g, "")
      .replace(/^0091/, "")
      .replace(/^91(?=\d{10}$)/, ""),
  )
  .pipe(
    z.string().regex(/^[6-9]\d{9}$/, "Enter a valid Indian mobile number."),
  );
export const internationalGrades = [1, 2, 3, 4, 5, 6, 7] as const;
export const littleBudsGrades = ["Playgroup", "Pre-KG", "LKG", "UKG"] as const;
export const adminEnquiryStatuses = ["New", "Admission in Progress", "Closed", "Invalid / Duplicate"] as const;
export const childAgeGroups = ["Under 2", ...Array.from({length: 15}, (_, i) => `${i + 2} years`), "17 years or older"];
export const locality = text(150).min(1, "Enter your locality.");

const enquiryDetails = z
  .object({
    parentName: text(100).min(2),
    mobile: phone,
    ageGroup: text(30).default(""),
    residentialArea: locality,
    questions: text(1500).default(""),
    consent: z.literal(true),
    website: z.string().max(0).default(""),
    startedAt: z.number(),
    elapsedMs: z.number().min(0).max(86400000).optional(),
    idempotencyKey: z.string().uuid(),
    attribution: z.record(z.string(), text(250)).default({}),
  })
  .strict();
export const enquirySchema = enquiryDetails.extend({
  childName: text(100).default(""),
  classRequested: z.coerce.number().int().min(1).max(7),
  currentSchool: text(150).default(""),
});
export const littleBudsEnquirySchema = enquiryDetails.extend({
  program: z.enum(littleBudsGrades),
  type: z.enum(["admission", "visit"]).default("admission"),
});
export const statuses = [
  "New",
  "Assigned",
  "Contacted",
  "Follow-up Required",
  "Consultation Scheduled",
  "Admission in Progress",
  "Admitted",
  "Closed",
  "Invalid / Duplicate",
] as const;
export const roles = [
  "Super Administrator",
  "School Administrator",
  "Admissions Staff",
  "Content Editor",
  "Marketing Analyst",
  "Read-only Viewer",
] as const;
export type Role = (typeof roles)[number];
export const safeLink = z
  .string()
  .max(400)
  .refine((v) => {
    if (v === "" || /^\/(?!\/)[\w/#?=&.%-]*$/.test(v)) return true;
    try {
      const url = new URL(v);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Use a local path or HTTPS URL.");
export const sectionSchema = z
  .object({
    id: z.enum(sectionIds),
    eyebrow: text(80),
    title: text(140).min(1),
    body: text(700),
    image: z.string().regex(/^$|^\/images\/[\w/.-]+$/),
    alt: text(180),
    buttonLabel: text(50),
    buttonHref: safeLink,
    items: z
      .array(
        z
          .object({
            title: text(100),
            description: text(1000),
            subtitle: text(180),
            image: z.string().regex(/^$|^[a-z-]+$|^\/images\/[\w/.-]+$/),
          })
          .strict(),
      )
      .min(1)
      .max(20)
      .optional(),
    features: z
      .array(
        z
          .object({
            title: text(100),
            description: text(1000),
            subtitle: text(180),
            image: z.string().regex(/^$|^[a-z-]+$|^\/images\/[\w/.-]+$/),
          })
          .strict(),
      )
      .min(1)
      .max(20)
      .optional(),
  })
  .strict();
export const taskSchema = z
  .object({
    title: text(150).min(1),
    enquiryId: z.string().uuid(),
    assignedTo: z.string().min(1),
    dueAt: z.iso.datetime(),
    priority: z.enum(["Normal", "High", "Urgent"]),
    status: z.enum(["Requested", "Scheduled", "Completed", "Cancelled"]),
    notes: text(1500).default(""),
  })
  .strict();
export const gradeSchema = z
  .object({
    name: text(50),
    grade: z.coerce.number().int().min(1).max(12),
    academicYear: text(20),
    enabled: z.boolean(),
    capacity: z.coerce.number().int().min(1).max(30).nullable(),
    description: text(800),
  })
  .strict();
export const consultationSchema = taskSchema.extend({
  kind: z.enum(["Campus visit", "Consultation"]).default("Campus visit"),
  durationMinutes: z.number().int().min(15).max(180).default(30),
});
export const faqSchema = z
  .object({
    question: text(180).min(1),
    answer: text(1400).min(1),
    category: z.enum(["Admissions", "Academics", "Campus & services"]),
    order: z.coerce.number().int().min(0),
    published: z.boolean(),
  })
  .strict();
export const itemSchema = z
  .object({
    title: text(150).min(1),
    description: text(1500),
    category: text(80),
    image: z.string().regex(/^$|^\/images\/[\w/.-]+$/),
    alt: text(180),
    published: z.boolean(),
    order: z.coerce.number().int().min(0),
  })
  .strict();
export const scheduleSchema = z
  .array(
    z.object({
      title: text(80),
      time: text(60),
      start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      image: text(60),
    }),
  )
  .min(2)
  .max(12)
  .refine(
    (rows) => rows.every((r, i) => i === 0 || r.start > rows[i - 1].start),
    "Schedule must be chronological.",
  );
export function can(role: Role, resource: string, write = false) {
  if (resource === "account") return true;
  if (role === "Super Administrator") return true;
  if (resource === "staff") return false;
  if (role === "School Administrator") return resource !== "security";
  if (role === "Read-only Viewer")
    return (
      !write &&
      [
        "overview",
        "classes",
        "website",
        "faqs",
        "activities",
        "academics",
      ].includes(resource)
    );
  if (role === "Admissions Staff")
    return [
      "overview",
      "enquiries",
      "follow-ups",
      "campus-visits",
      "account",
    ].includes(resource);
  if (role === "Content Editor")
    return [
      "website",
      "faqs",
      "announcements",
      "academics",
      "campus-gallery",
      "activities",
      "school-day",
      "account",
    ].includes(resource);
  return !write && ["marketing", "overview", "account"].includes(resource);
}
export function csvCell(value: unknown) {
  const s = String(value ?? "");
  return (
    '"' +
    (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s) ? "'" : "") +
    s.replaceAll('"', '""') +
    '"'
  );
}
