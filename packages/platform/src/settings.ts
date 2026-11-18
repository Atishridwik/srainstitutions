import { z } from "zod";
import { text, safeLink } from "./validation";
export function formatTime(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
export const settingsSchema = z
  .object({
    availableClasses: z.array(z.number().int().min(1).max(12)).max(12),
    name: z.literal("SRA International School"),
    tagline: text(80),
    academicYear: text(20),
    admissionStatus: text(80),
    phone: z.string().regex(/^$|^\+91[6-9]\d{9}$/),
    whatsapp: z.string().regex(/^$|^91[6-9]\d{9}$/),
    email: z.union([z.literal(""), z.email()]),
    mapUrl: z.union([
      z.literal(""),
      z
        .url()
        .refine((v) =>
          /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.app\.goo\.gl\/)/.test(
            v,
          ),
        ),
    ]),
    contactVerified: z.boolean(),
    address: text(400),
    schoolHours: text(60),
    openingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    dismissalTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    lunchPolicy: text(300).refine(
      (v) =>
        /compulsory/i.test(v) &&
        /(separat|additional).*charg/i.test(v) &&
        !/optional|free|not compulsory|no charge/i.test(v),
      "Lunch must be compulsory and separately charged.",
    ),
    campusVisits: z.boolean(),
    afterSchool: z.boolean(),
    maintenance: z.boolean(),
    socialLinks: z.array(safeLink).max(8),
    provisionalPhone: text(30),
  })
  .strict()
  .refine(
    (v) => v.openingTime < v.dismissalTime,
    "Dismissal must follow arrival.",
  )
  .refine(
    (v) =>
      v.contactVerified || (!v.phone && !v.whatsapp && !v.email && !v.mapUrl),
    "Verify contact details before publishing.",
  )
  .transform((v) => ({
    ...v,
    schoolHours: `${formatTime(v.openingTime)} – ${formatTime(v.dismissalTime)}`,
  }));
