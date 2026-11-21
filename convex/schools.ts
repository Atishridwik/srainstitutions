import { query, mutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { z } from "zod";
import { authorize, type School } from "./access";
import { schoolId } from "./schema";
import {
  snapshot,
  sectionIds,
  type Snapshot,
} from "../packages/platform/src/content";
import {
  enquirySchema,
  littleBudsGrades,
  sectionSchema,
  taskSchema,
  consultationSchema,
  gradeSchema,
  faqSchema,
  itemSchema,
  scheduleSchema,
  adminEnquiryStatuses,
  text,
  phone,
} from "../packages/platform/src/validation";
import { settingsSchema, formatTime } from "../packages/platform/src/settings";
import { mediaCatalog } from "../apps/littlebuds/src/lib/media/catalog";
import { internationalImageSlots, littleBudsHero } from "../packages/platform/src/website-media";
import { enquirySearchTopics } from "../packages/platform/src/search";
const mediaVariant = z
  .object({
    url: z.string().regex(/^\/images\/uploads\/(?:c-)?[a-f0-9-]{36}\.webp$/),
    position: z.object({
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(100),
    }),
  })
  .strict();
const websiteMedia = z
  .object({
    id: z.string().max(90),
    alt: text(300).min(3),
    desktop: mediaVariant.optional(),
    mobile: mediaVariant.optional(),
  })
  .strict();
const heroSchema = z.object({eyebrow: text(80), title: text(140).min(1), body: text(700)}).strict();
type Ctx = QueryCtx | MutationCtx;
const table = (school: School) =>
  school === "international"
    ? ("sraInternational" as const)
    : ("sraLittleBuds" as const);
const stamp = () => new Date().toISOString();
const uuid = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === "x" ? r : (r & 3) | 8).toString(16);
  });
function fail(status: number, message: string): never {
  throw new ConvexError({ status, message });
}
async function rows(ctx: Ctx, school: School, kind: string) {
  return ctx.db
    .query(table(school))
    .withIndex("by_kind", (q) => q.eq("kind", kind).eq("deletedAt", null))
    .collect();
}
async function record(ctx: Ctx, school: School, id: string) {
  return ctx.db
    .query(table(school))
    .withIndex("by_record_id", (q) => q.eq("id", id))
    .unique();
}
async function put(
  ctx: MutationCtx,
  school: School,
  kind: string,
  id: string,
  data: unknown,
) {
  const old = await record(ctx, school, id);
  if (old && old.kind !== kind) fail(409, "Record type mismatch.");
  if (old)
    await ctx.db.patch(old._id, { data, updatedAt: stamp(), deletedAt: null });
  else
    await ctx.db.insert(table(school), {
      kind,
      id,
      data,
      createdAt: stamp(),
      updatedAt: stamp(),
      deletedAt: null,
    });
}
async function event(
  ctx: MutationCtx,
  school: School,
  actorId: string,
  action: string,
  resource: string,
  recordId = "",
) {
  await put(ctx, school, "audit-logs", uuid(), {
    actorId,
    action,
    resource,
    recordId,
    createdAt: stamp(),
  });
}
async function throttle(
  ctx: MutationCtx,
  key: string,
  max = 30,
  window = 60000,
) {
  const row = await ctx.db
    .query("rateLimits")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  const fresh = !row || row.expires < Date.now();
  if (row && !fresh && row.hits >= max)
    fail(429, "Too many requests. Please try again later.");
  if (row)
    await ctx.db.patch(row._id, {
      hits: fresh ? 1 : row.hits + 1,
      expires: fresh ? Date.now() + window : row.expires,
    });
  else
    await ctx.db.insert("rateLimits", {
      key,
      hits: 1,
      expires: Date.now() + window,
    });
}
const schemas: Record<string, z.ZodType> = {
  "follow-ups": taskSchema,
  "campus-visits": consultationSchema,
  classes: gradeSchema,
  faqs: faqSchema,
  activities: itemSchema,
  academics: itemSchema,
  "campus-gallery": itemSchema,
  announcements: itemSchema,
};
async function content(ctx: Ctx, school: School): Promise<Snapshot> {
  const result = structuredClone(snapshot);
  result.media = (await rows(ctx, school, "media")).flatMap((row) => {
    const parsed = websiteMedia.safeParse(row.data);
    return parsed.success ? [parsed.data] : [];
  });
  for (const row of await rows(ctx, school, "published")) {
    if (row.id === "settings") {
      const p = settingsSchema.safeParse(row.data);
      if (p.success) result.settings = p.data;
    } else if (row.id === "school-day-schedule") {
      const p = scheduleSchema.safeParse(row.data);
      if (p.success) result.schedule = p.data;
    } else {
      const p = sectionSchema.safeParse(row.data);
      if (p.success)
        result.sections = result.sections.map((s) =>
          s.id === row.id ? { ...s, ...p.data } : s,
        );
    }
  }
  const faqs = await rows(ctx, school, "faqs");
  if (faqs.length)
    result.faqs = faqs
      .flatMap((r) => {
        const p = faqSchema.safeParse(r.data);
        return p.success && p.data.published ? [{ ...p.data, id: r.id }] : [];
      })
      .sort((a, b) => a.order - b.order);
  result.faqs = result.faqs.map((f) =>
    f.question === "What are the regular school timings?"
      ? {
          ...f,
          answer: `Regular school hours are ${result.settings.schoolHours}.`,
        }
      : f.question.includes("lunch")
        ? { ...f, answer: result.settings.lunchPolicy }
        : f,
  );
  result.schedule[0] = {
    ...result.schedule[0],
    start: result.settings.openingTime,
    time: formatTime(result.settings.openingTime),
  };
  result.schedule[result.schedule.length - 1] = {
    ...result.schedule.at(-1)!,
    start: result.settings.dismissalTime,
    time: formatTime(result.settings.dismissalTime),
  };
  for (const resource of [
    "academics",
    "activities",
    "campus-gallery",
    "announcements",
  ]) {
    result.resources[resource] = (await rows(ctx, school, resource))
      .flatMap((r) => {
        const p = itemSchema.safeParse(r.data);
        return p.success && p.data.published ? [{ ...p.data, id: r.id }] : [];
      })
      .sort((a, b) => a.order - b.order);
  }
  const classes = await rows(ctx, school, "classes");
  if (classes.length)
    result.settings.availableClasses = classes
      .flatMap((r) => {
        const p = gradeSchema.safeParse(r.data);
        return p.success &&
          p.data.enabled &&
          p.data.academicYear === result.settings.academicYear
          ? [p.data.grade]
          : [];
      })
      .sort((a, b) => a - b);
  const publishedHero = await record(ctx, school, "hero-copy");
  const hero = heroSchema.safeParse(publishedHero?.data);
  if (publishedHero && hero.success) {
    result.sections[0] = { ...result.sections[0], ...hero.data };
    result.searchUpdatedAt = publishedHero.updatedAt;
  }
  return result;
}
export const publicContent = query({
  args: { school: schoolId },
  handler: async (ctx, { school }) => {
    if (school === "international") return content(ctx, school);
    const [media, settings, publishedHero] = await Promise.all([
      rows(ctx, school, "media"),
      record(ctx, school, "school-settings"),
      record(ctx, school, "hero-copy"),
    ]);
    const hero = heroSchema.safeParse(publishedHero?.data);
    return {
      media: media.map((row) => row.data),
      settings: settings?.data || null,
      hero: hero.success ? hero.data : littleBudsHero,
      ...(publishedHero && hero.success ? { searchUpdatedAt: publishedHero.updatedAt } : {}),
    };
  },
});
const littleEnquiry = z
  .object({
    parentName: text(100).min(2),
    mobile: phone,
    program: z.enum(littleBudsGrades),
    ageGroup: text(30).default(""),
    residentialArea: text(150),
    questions: text(1500).default(""),
    type: z.enum(["admission", "visit"]).default("admission"),
    consent: z.literal(true),
    startedAt: z.number(),
    elapsedMs: z.number().min(0).max(86400000).optional(),
    website: z.string().max(0).default(""),
    idempotencyKey: z.string().uuid(),
    attribution: z.record(z.string(), text(250)).default({}),
  })
  .strict();
async function receive(
  ctx: MutationCtx,
  school: School,
  raw: unknown,
  creator?: string,
) {
  const data =
    school === "international"
      ? enquirySchema.parse(raw)
      : littleEnquiry.parse(raw);
  if ((data.elapsedMs ?? Date.now() - data.startedAt) < 1500)
    fail(422, "Please review the form before submitting.");
  const enquiries = await rows(ctx, school, "enquiries");
  const replay = enquiries.find(
    (r) => r.data.idempotencyKey === data.idempotencyKey,
  );
  if (replay) {
    if (
      replay.data.mobile !== data.mobile ||
      replay.data.parentName !== data.parentName
    )
      fail(409, "Submission reference conflict.");
    return { reference: replay.id };
  }
  const grade = "classRequested" in data ? data.classRequested : data.program;
  if (
    enquiries.some(
      (r) =>
        r.data.mobile === data.mobile &&
        r.data.classRequested === grade &&
        Date.now() - Date.parse(r.createdAt) < 1800000,
    )
  )
    fail(
      409,
      "An enquiry for this number and programme was recently received.",
    );
  if (
    school === "international" &&
    !(await content(ctx, school)).settings.availableClasses.includes(
      Number(grade),
    )
  )
    fail(422, "This class is not accepting enquiries.");
  await throttle(ctx, `enquiry:${school}:${data.mobile}`, 5, 3600000);
  const id = uuid();
  const { consent, website, startedAt, elapsedMs, ...fields } = data;
  void consent;
  void website;
  void startedAt;
  void elapsedMs;
  await put(ctx, school, "enquiries", id, {
    ...fields,
    classRequested: grade,
    childName: "childName" in data ? data.childName : "",
    currentSchool: "currentSchool" in data ? data.currentSchool : "",
    academicYear:
      school === "international"
        ? (await content(ctx, school)).settings.academicYear
        : "",
    source: creator ? "Manual" : data.attribution.utm_source || "Website",
    attribution: JSON.stringify(data.attribution),
    consentAt: stamp(),
    status: "New",
    assignedTo: creator || null,
  });
  await put(ctx, school, "history", uuid(), {
    enquiryId: id,
    action: "Enquiry persisted with contact consent v1",
    actorId: creator || "public",
    createdAt: stamp(),
  });
  return { reference: id };
}
export const submitEnquiry = mutation({
  args: {
    school: schoolId,
    input: v.any(),
    gatewaySecret: v.string(),
    clientKey: v.string(),
  },
  handler: async (ctx, args) => {
    if (
      !process.env.ENQUIRY_GATEWAY_SECRET ||
      args.gatewaySecret !== process.env.ENQUIRY_GATEWAY_SECRET
    )
      fail(403, "Use the school's enquiry form.");
    if (!/^[a-f0-9]{64}$/.test(args.clientKey)) fail(422, "Invalid request.");
    await throttle(
      ctx,
      `enquiry-ip:${args.school}:${args.clientKey}`,
      20,
      3600000,
    );
    try {
      return await receive(ctx, args.school, args.input);
    } catch (e) {
      if (e instanceof z.ZodError)
        fail(422, "Please check the enquiry fields.");
      throw e;
    }
  },
});
function unpack(row: Awaited<ReturnType<typeof rows>>[number]) {
  return {
    ...row.data,
    id: row.id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

const normalize = (value: unknown) => String(value ?? "").trim().toLowerCase();
function counts(records: Record<string, unknown>[], read: (record: Record<string, unknown>) => unknown) {
  const groups = new Map<string, { label: string; count: number }>();
  for (const record of records) {
    const label = String(read(record) ?? "").trim() || "Not shared";
    const key = normalize(label);
    const group = groups.get(key) || { label, count: 0 };
    group.count++;
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

function campaign(record: Record<string, unknown>) {
  try { return JSON.parse(String(record.attribution || "{}"))?.utm_campaign || "Unattributed"; }
  catch { return "Unattributed"; }
}
export const read = query({
  args: {
    school: schoolId,
    module: v.string(),
    id: v.optional(v.string()),
    filters: v.optional(v.record(v.string(), v.string())),
  },
  handler: async (ctx, args) => {
    const { user, access } = await authorize(ctx, args.school);
    const { school, module, id } = args;
    if (module === "account")
      return {
        id: user._id,
        name: user.name,
        email: "",
        role:
          access!.role === "superadmin"
            ? "Super Administrator"
            : "School Administrator",
        requiresMfa: false,
      };
    if (module === "staff")
      return (
        await ctx.db
          .query("accountAccess")
          .withIndex("by_status", (q) => q.eq("status", "approved"))
          .collect()
      )
        .filter((r) => r.role === "superadmin" || r.school === school)
        .map((r) => ({
          id: r.userId,
          name: r.username,
          email: "",
          role:
            r.role === "superadmin"
              ? "Super Administrator"
              : "School Administrator",
          active: 1,
        }));
    if (module === "website")
      return {
        snapshot: await content(ctx, school),
        revisions: (await rows(ctx, school, "revisions"))
          .filter((r) => r.data.sectionId === (id || "home"))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 30)
          .map((r) => ({ ...unpack(r), data: JSON.stringify(r.data.content) })),
      };
    if (module === "settings")
      return school === "international"
        ? (await content(ctx, school)).settings
        : (await record(ctx, school, "school-settings"))?.data || {};
    if (module === "hero-copy") {
      if (school === "littlebuds") return (await record(ctx, school, "hero-copy"))?.data || littleBudsHero;
      const { eyebrow, title, body } = (await content(ctx, school)).sections[0];
      return { eyebrow, title, body };
    }
    if (module === "school-day") return (await content(ctx, school)).schedule;
    if (module === "enquiries") {
      if (id && id !== "export") {
        const lead = await record(ctx, school, id);
        if (!lead || lead.kind !== module || lead.deletedAt)
          fail(404, "Enquiry not found.");
        return {
          lead: unpack(lead),
          notes: (await rows(ctx, school, "notes"))
            .filter((r) => r.data.enquiryId === id)
            .map(unpack),
          history: (await rows(ctx, school, "history"))
            .filter((r) => r.data.enquiryId === id)
            .map(unpack),
        };
      }
      const f = args.filters || {},
        page = Math.max(1, Math.min(10000, Math.trunc(Number(f.page)) || 1));
      const pageSize = f.pageSize === "10" ? 10 : 25;
      const all = (await rows(ctx, school, module)).map(unpack);
      let found = all;
      if (f.search) {
        const s = f.search.toLowerCase().slice(0, 100);
        found = found.filter((r) =>
          [r.id, r.parentName, r.mobile].some((value) =>
            String(value).toLowerCase().includes(s),
          ),
        );
      }
      for (const [key, field] of [
        ["status", "status"],
        ["class", "classRequested"],
        ["source", "source"],
        ["assignedTo", "assignedTo"],
        ["area", "residentialArea"],
        ["age", "ageGroup"],
      ])
        if (f[key]) found = found.filter((r) => normalize(r[field] || "Not shared") === normalize(f[key]));
      if (f.campaign) found = found.filter((record) => normalize(campaign(record)) === normalize(f.campaign));
      if (f.from) {
        const from = z.iso.date().parse(f.from);
        found = found.filter(
          (r) =>
            r.createdAt >= new Date(from + "T00:00:00+05:30").toISOString(),
        );
      }
      if (f.to) {
        const to = z.iso.date().parse(f.to);
        found = found.filter(
          (r) =>
            r.createdAt <= new Date(to + "T23:59:59.999+05:30").toISOString(),
        );
      }
      found.sort((a, b) =>
        f.sort === "oldest"
          ? a.createdAt.localeCompare(b.createdAt)
          : b.createdAt.localeCompare(a.createdAt),
      );
      const breakdown = {
        Locality: counts(found, (r) => r.residentialArea),
        Grade: counts(found, (r) => r.classRequested),
        Age: counts(found, (r) => r.ageGroup),
        Source: counts(found, (r) => r.source),
        Campaign: counts(found, campaign),
        Status: counts(found, (r) => r.status),
        Date: counts(found, (r) => new Date(Date.parse(String(r.createdAt)) + 19800000).toISOString().slice(0, 10)),
      };
      if (id === "export") {
        if (f.aggregate === "1") return { rows: [], breakdown };
        if (found.length > 5000) fail(422, "Narrow your filters to 5,000 enquiries per export.");
        return { rows: found.map((r) => ({ id: r.id, parentName: r.parentName, mobile: r.mobile, classRequested: r.classRequested, residentialArea: r.residentialArea || "", ageGroup: r.ageGroup || "", source: r.source || "", campaign: campaign(r), status: r.status, createdAt: r.createdAt })), breakdown };
      }
      const areas = counts(all, (r) => r.residentialArea);
      const grades = counts(all, (r) => r.classRequested);
      return {
        rows: found.slice((page - 1) * pageSize, page * pageSize),
        total: found.length,
        page,
        breakdown,
        summary: {
          total: all.length,
          new: all.filter((r) => r.status === "New").length,
          localities: areas.filter((group) => normalize(group.label) !== "not shared").length,
        },
        searchTopics: enquirySearchTopics(school, all, Date.now()),
        filters: { areas, ages: counts(all, (r) => r.ageGroup), grades, sources: counts(all, (r) => r.source), campaigns: counts(all, campaign) },
      };
    }
    if (module === "overview" || module === "marketing") {
      const leads = (await rows(ctx, school, "enquiries")).map(unpack),
        tasks = (await rows(ctx, school, "follow-ups"))
          .map(unpack)
          .filter((r) => !["Completed", "Cancelled"].includes(r.status)),
        visits = (await rows(ctx, school, "campus-visits"))
          .map(unpack)
          .filter((r) => !["Completed", "Cancelled"].includes(r.status));
      const groups = new Map<
          string,
          {
            classRequested: number | string;
            source: string;
            status: string;
            count: number;
          }
        >(),
        campaigns = new Map<string, number>(),
        days = new Map<string, number>();
      for (const r of leads) {
        const key = JSON.stringify([r.classRequested, r.source, r.status]);
        const group = groups.get(key) || {
          classRequested: r.classRequested,
          source: r.source,
          status: r.status,
          count: 0,
        };
        group.count++;
        groups.set(key, group);
        const campaign =
          JSON.parse(r.attribution || "{}").utm_campaign || "Unattributed";
        campaigns.set(campaign, (campaigns.get(campaign) || 0) + 1);
        const day = new Date(Date.parse(r.createdAt) + 19800000)
          .toISOString()
          .slice(0, 10);
        days.set(day, (days.get(day) || 0) + 1);
      }
      const due = tasks.filter(
        (r) =>
          r.dueAt <=
          new Date(Date.now() + 19800000).toISOString().slice(0, 10) +
            "T18:29:59.999Z",
      );
      return {
        total: leads.length,
        new: leads.filter((r) => r.status === "New").length,
        contacted: leads.filter(
          (r) => !["New", "Assigned", "Invalid / Duplicate"].includes(r.status),
        ).length,
        admitted: leads.filter((r) => r.status === "Admitted").length,
        due: due.length,
        visits: visits.length,
        recent: leads
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 5),
        groups: [...groups.values()],
        campaignGroups: [...campaigns].map(([campaign, count]) => ({
          campaign,
          count,
        })),
        dailyGroups: [...days]
          .sort()
          .reverse()
          .slice(0, 90)
          .map(([date, count]) => ({ date, count })),
        dueTasks: due.slice(0, 10),
        school:
          school === "international"
            ? (await content(ctx, school)).settings
            : { academicYear: "", admissionStatus: "Admission enquiries" },
        integrations: "Not configured",
      };
    }
    if (module === "audit-logs")
      return (await rows(ctx, school, module))
        .slice(-100)
        .reverse()
        .map(unpack);
    if (!schemas[module] && module !== "media") fail(404, "Module not found.");
    return {
      rows: (await rows(ctx, school, module))
        .filter((r) => !id || r.id === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, module === "media" ? 250 : 100)
        .map((row) => module === "media" ? row.data : unpack(row)),
    };
  },
});
const editLead = z
  .object({
    parentName: text(100).min(2).optional(),
    childName: text(100).optional(),
    currentSchool: text(150).optional(),
    residentialArea: text(150).optional(),
    ageGroup: text(30).optional(),
    questions: text(1500).optional(),
    status: z.enum(adminEnquiryStatuses).optional(),
    assignedTo: z.string().nullable().optional(),
    note: text(1500).min(1).optional(),
  })
  .strict();
export const write = mutation({
  args: {
    school: schoolId,
    module: v.string(),
    id: v.optional(v.string()),
    input: v.any(),
    method: v.string(),
  },
  handler: async (ctx, args) => {
    const { user } = await authorize(ctx, args.school);
    await throttle(ctx, "write:" + user._id, 60);
    const { school, module, method } = args;
    let id = args.id;
    try {
      if (module === "staff")
        fail(
          403,
          "Account approval and roles are managed only in the Super Admin portal.",
        );
      if (module === "enquiries" && !id)
        return await receive(ctx, school, args.input, user._id);
      if (module === "enquiries") {
        const old = await record(ctx, school, id!);
        if (!old || old.kind !== module || old.deletedAt)
          fail(404, "Enquiry not found.");
        if (method === "DELETE")
          await ctx.db.patch(old._id, { deletedAt: stamp() });
        else {
          const { note, ...changes } = editLead.parse(args.input);
          if (changes.assignedTo) {
            const staff = await ctx.db
              .query("accountAccess")
              .withIndex("by_user", (q) => q.eq("userId", changes.assignedTo!))
              .unique();
            if (
              !staff ||
              staff.status !== "approved" ||
              (staff.role !== "superadmin" && staff.school !== school)
            )
              fail(422, "Choose an approved administrator for this school.");
          }
          await put(ctx, school, module, id!, { ...old.data, ...changes });
          if (note)
            await put(ctx, school, "notes", uuid(), {
              enquiryId: id,
              authorId: user._id,
              body: note,
              createdAt: stamp(),
            });
          await put(ctx, school, "history", uuid(), {
            enquiryId: id,
            actorId: user._id,
            action: note
              ? "Note added"
              : "Updated " + Object.keys(changes).join(", "),
            createdAt: stamp(),
          });
        }
      } else if (module === "website") {
        if (
          school !== "international" ||
          !sectionIds.includes(id as (typeof sectionIds)[number])
        )
          fail(422, "Unknown website section.");
        const input = z
          .object({
            action: z.enum(["draft", "publish", "restore", "unpublish"]),
            content: sectionSchema.optional(),
            revisionId: z.string().uuid().optional(),
          })
          .strict()
          .parse(args.input);
        if (input.action === "unpublish") {
          const old = await record(ctx, school, id!);
          if (old) await ctx.db.patch(old._id, { deletedAt: stamp() });
        } else {
          const previous =
            input.action === "restore"
              ? await record(ctx, school, input.revisionId!)
              : null;
          if (
            previous &&
            (previous.kind !== "revisions" || previous.data.sectionId !== id)
          )
            fail(404, "Revision not found.");
          const clean = sectionSchema.parse(
            previous ? previous.data.content : input.content,
          );
          if (clean.id !== id) fail(422, "Section mismatch.");
          await put(ctx, school, "revisions", uuid(), {
            sectionId: id,
            content: clean,
            state: input.action === "publish" ? "published" : "draft",
            authorId: user._id,
          });
          if (input.action === "publish")
            await put(ctx, school, "published", id!, clean);
        }
      } else if (module === "settings" || module === "school-day") {
        if (school !== "international")
          fail(422, "Use Little Buds content settings.");
        const current = await content(ctx, school);
        const setting =
          module === "settings"
            ? settingsSchema.parse(args.input)
            : current.settings;
        const schedule =
          module === "school-day"
            ? scheduleSchema.parse(args.input)
            : current.schedule;
        if (
          schedule
            .slice(1, -1)
            .some(
              (r) =>
                r.start <= setting.openingTime ||
                r.start >= setting.dismissalTime,
            )
        )
          fail(422, "Activities must fall within regular school hours.");
        await put(
          ctx,
          school,
          "published",
          module === "school-day" ? "school-day-schedule" : "settings",
          module === "settings" ? setting : schedule,
        );
      } else if (module === "hero-copy") {
        if (method !== "PATCH") fail(405, "Use Save to publish hero copy.");
        const next = heroSchema.parse(args.input);
        const old = heroSchema.safeParse((await record(ctx, school, "hero-copy"))?.data);
        if (old.success && next.eyebrow === old.data.eyebrow && next.title === old.data.title && next.body === old.data.body)
          return { stored: true };
        await put(ctx, school, "hero-copy", "hero-copy", next);
      } else if (module === "media") {
        const catalogue = school === "littlebuds" ? mediaCatalog : internationalImageSlots;
        if (!catalogue.some((slot) => slot.id === id)) fail(422, "Unknown website image position.");
        if (method === "DELETE") {
          const old = await record(ctx, school, id!);
          if (old?.kind === "media") await ctx.db.patch(old._id, { deletedAt: stamp() });
          await event(ctx, school, user._id, "restore original", module, id);
          return { stored: true };
        }
        const data = websiteMedia.parse(args.input);
        if (id !== data.id) fail(422, "Image position mismatch.");
        for (const variant of [data.desktop, data.mobile])
          if (variant) {
            const image = await ctx.db
              .query("mediaFiles")
              .withIndex("by_name", (q) =>
                q.eq("name", variant.url.split("/").at(-1)!),
              )
              .unique();
            if (!image || image.school !== school || image.deleting)
              fail(422, "Upload an image for this school.");
          }
        await put(ctx, school, "media", data.id, data);
      } else {
        const schema = schemas[module];
        if (!schema) fail(404, "Module not found.");
        const old = id ? await record(ctx, school, id) : null;
        if (id && (!old || old.kind !== module || old.deletedAt))
          fail(404, "Record not found.");
        if (method === "DELETE") {
          if (old) await ctx.db.patch(old._id, { deletedAt: stamp() });
        } else {
          const data = schema.parse(args.input) as Record<string, unknown>;
          if (data.enquiryId) {
            const lead = await record(ctx, school, String(data.enquiryId));
            if (!lead || lead.kind !== "enquiries" || lead.deletedAt)
              fail(404, "Enquiry not found.");
          }
          if (data.assignedTo) {
            const staff = await ctx.db
              .query("accountAccess")
              .withIndex("by_user", (q) =>
                q.eq("userId", String(data.assignedTo)),
              )
              .unique();
            if (
              !staff ||
              staff.status !== "approved" ||
              (staff.role !== "superadmin" && staff.school !== school)
            )
              fail(422, "Choose an approved administrator for this school.");
          }
          if (module === "campus-visits" && data.status === "Scheduled") {
            if (
              school === "international" &&
              data.kind === "Campus visit" &&
              !(await content(ctx, school)).settings.campusVisits
            )
              fail(422, "Campus visits are not currently available.");
            const start = Date.parse(String(data.dueAt)),
              end = start + Number(data.durationMinutes) * 60000;
            if (
              (await rows(ctx, school, module)).some(
                (r) =>
                  r.id !== id &&
                  r.data.assignedTo === data.assignedTo &&
                  r.data.status === "Scheduled" &&
                  start <
                    Date.parse(r.data.dueAt) + r.data.durationMinutes * 60000 &&
                  end > Date.parse(r.data.dueAt),
              )
            )
              fail(409, "This staff member has a conflicting booking.");
          }
          id ||= uuid();
          await put(ctx, school, module, id, data);
        }
      }
      await event(ctx, school, user._id, method, module, id);
      return { id, stored: true };
    } catch (error) {
      if (error instanceof z.ZodError)
        fail(422, "Please check the supplied fields.");
      throw error;
    }
  },
});
export const auditExport = mutation({
  args: { school: schoolId },
  handler: async (ctx, args) => {
    const { user } = await authorize(ctx, args.school);
    await throttle(ctx, "export:" + user._id, 5);
    await event(ctx, args.school, user._id, "export", "enquiries");
    return true;
  },
});
