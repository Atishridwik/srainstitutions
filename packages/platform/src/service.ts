import {ConvexError} from "convex/values";
import {tenantForHost} from "./tenancy";
import {convexEnabled,remoteAccess,remoteRead,remoteWrite,remoteSnapshot,remoteEnquiry,remoteLeads,remoteExportAudit} from "./convex";
import {settingsSchema,formatTime} from "./settings";
export {settingsSchema,formatTime} from "./settings";
import { createHash, randomUUID } from "node:crypto";
import { sql } from "kysely";
import { z } from "zod";
import { getDb, type Database, type Lead } from "./db";
import { getAuth } from "./auth";
import { snapshot, settings, sectionIds, type Snapshot } from "./content";
import {
  can,
  enquirySchema,
  sectionSchema,
  roles,
  statuses,
  taskSchema,
  consultationSchema,
  gradeSchema,
  faqSchema,
  itemSchema,
  scheduleSchema,
  text,
  type Role,
  csvCell,
} from "./validation";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const now = () => new Date().toISOString();
export async function audit(
  db: Database,
  actorId: string,
  action: string,
  resource: string,
  recordId = "",
) {
  await db
    .insertInto("audit")
    .values({
      id: randomUUID(),
      actorId,
      action,
      resource,
      recordId,
      createdAt: now(),
    })
    .execute();
}
export async function limit(key: string, max = 30, window = 60000) {
  if(convexEnabled()) return; // Convex mutations and Better Auth enforce persisted rate limits.
  const db = getDb(),
    id = createHash("sha256").update(key).digest("hex"),
    expires = Date.now() + window;
  await db
    .insertInto("limits")
    .values({ id, hits: 1, expires })
    .onConflict((oc) =>
      oc.column("id").doUpdateSet({
        hits: sql`CASE WHEN expires < ${Date.now()} THEN 1 ELSE hits + 1 END`,
        expires: sql`CASE WHEN expires < ${Date.now()} THEN ${expires} ELSE expires END`,
      }),
    )
    .execute();
  const row = await db
    .selectFrom("limits")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirstOrThrow();
  if (row.hits > max)
    throw new HttpError(429, "Too many requests. Please try again later.");
}
export async function actor(headers: Headers, resource: string, write = false) {
  if(convexEnabled()) { const current=await remoteAccess(); if(!current.allowed) throw new HttpError(403,"Your account is awaiting approval or has no access to this school."); const role=current.role==="superadmin"?"Super Administrator" as const:"School Administrator" as const; if(!can(role,resource,write)) throw new HttpError(403,"Permission denied."); return {id:current.id,name:current.name,email:"",role,requiresMfa:false}; }
  const session = await getAuth().api.getSession({ headers });
  if (!session) throw new HttpError(401, "Please sign in.");
  const staff = await getDb()
    .selectFrom("staff")
    .selectAll()
    .where("id", "=", session.user.id)
    .executeTakeFirst();
  if (
    !staff ||
    !staff.active ||
    !roles.includes(staff.role as Role) ||
    !can(staff.role as Role, resource, write)
  )
    throw new HttpError(403, "You do not have permission for this action.");
  if (
    process.env.APP_MODE !== "demo" &&
    ["Super Administrator", "School Administrator"].includes(staff.role) &&
    !session.user.twoFactorEnabled &&
    resource !== "account"
  )
    throw new HttpError(
      403,
      "Enable two-factor authentication in My account before using administration.",
    );
  return {
    id: staff.id,
    role: staff.role as Role,
    name: session.user.name,
    email: session.user.email,
    requiresMfa:
      process.env.APP_MODE !== "demo" &&
      ["Super Administrator", "School Administrator"].includes(staff.role) &&
      !session.user.twoFactorEnabled,
  };
}
export function originCheck(request: Request, admin = false) {
  if(process.env.UNIFIED_PORTAL==='true'){
    const host=request.headers.get('host')||'';const tenant=tenantForHost(host);
    if(!tenant||admin!==['admin','superadmin'].includes(tenant.portal))throw new HttpError(403,'Request origin is not permitted.');
    const expected=(host.startsWith('localhost:')?'http://':'https://')+host;
    if(request.headers.get('origin')!==expected)throw new HttpError(403,'Request origin is not permitted.');return;
  }
  const expected = admin
    ? process.env.ADMIN_SITE_URL ||
      "https://admin.srainternational.srainstitutions.in"
    : process.env.PUBLIC_SITE_URL ||
      "https://srainternational.srainstitutions.in";
  if (request.headers.get("origin") !== expected)
    throw new HttpError(403, "Request origin is not permitted.");
}
export async function body(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 24000)
    throw new HttpError(413, "Request too large.");
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  if (reader)
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.length;
      if (bytes > 24000) {
        await reader.cancel();
        throw new HttpError(413, "Request too large.");
      }
      chunks.push(part.value);
    }
  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, "Invalid JSON.");
  }
}
export function errorResponse(error: unknown) {
  if(error instanceof ConvexError && typeof error.data === "object" && error.data && "status" in error.data && "message" in error.data) return Response.json({error:String(error.data.message)},{status:Number(error.data.status)||503});
  if (error instanceof z.ZodError)
    return Response.json(
      {
        error: "Please check the supplied fields.",
        fields: error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  if (error instanceof HttpError)
    return Response.json({ error: error.message }, { status: error.status });
  console.error("SRA operation failed", {
    type: error instanceof Error ? error.name : "Unknown",
  });
  return Response.json(
    {
      error: "This service is temporarily unavailable. Please try again later.",
    },
    { status: 503 },
  );
}
export async function getSnapshot(): Promise<Snapshot> {
  try {
    if(convexEnabled()) return await remoteSnapshot();
    if (process.env.APP_MODE !== "demo" && !process.env.DATABASE_URL)
      return snapshot;
    const rows = await getDb().selectFrom("published").selectAll().execute();
    const result = structuredClone(snapshot);
    for (const row of rows) {
      try {
        const value = JSON.parse(row.data);
        if (row.id === "school-day-schedule")
          result.schedule = scheduleSchema.parse(value);
        else if (sectionIds.includes(row.id as (typeof sectionIds)[number])) {
          const clean = sectionSchema.parse(value);
          result.sections = result.sections.map((s) =>
            s.id === row.id ? { ...s, ...clean } : s,
          );
        } else if (row.id === "settings")
          result.settings = { ...settings, ...settingsSchema.parse(value) };
      } catch {
        /* Preserve validated bundled fallback for this entry. */
      }
    }
    const faqRows = await getDb()
      .selectFrom("resources")
      .selectAll()
      .where("module", "=", "faqs")
      .where("deletedAt", "is", null)
      .execute();
    if (faqRows.length)
      result.faqs = faqRows.flatMap((r) => {
        const { id: _id, ...fields } = JSON.parse(r.data);
        void _id;
        const p = faqSchema.safeParse(fields);
        return p.success && p.data.published ? [{ ...p.data, id: r.id }] : [];
      });
    result.faqs.sort((a, b) => a.order - b.order);
    result.faqs = result.faqs.map((f) =>
      f.question === "What are the regular school timings?"
        ? {
            ...f,
            answer: `Regular school hours are ${result.settings.schoolHours}.`,
          }
        : [
              "Is school lunch compulsory?",
              "Is lunch charged separately?",
            ].includes(f.question)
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
      time: result.settings.schoolHours.split("–")[1]?.trim() || "3:15 PM",
    };
    const publicRows = await getDb()
      .selectFrom("resources")
      .select(["id", "module", "data"])
      .where("deletedAt", "is", null)
      .where("module", "in", [
        "academics",
        "activities",
        "campus-gallery",
        "announcements",
      ])
      .execute();
    for (const row of publicRows) {
      try {
        const parsed = itemSchema.safeParse(JSON.parse(row.data));
        if (parsed.success && parsed.data.published) {
          (result.resources[row.module] ??= []).push({
            id: row.id,
            ...parsed.data,
          });
        }
      } catch {
        /* A malformed optional item must not break the homepage. */
      }
    }
    for (const values of Object.values(result.resources))
      values.sort((a, b) => a.order - b.order);
    const classRows = await getDb()
      .selectFrom("resources")
      .select("data")
      .where("module", "=", "classes")
      .where("deletedAt", "is", null)
      .execute();
    if (classRows.length)
      result.settings.availableClasses = classRows
        .flatMap((r) => {
          try {
            const parsed = gradeSchema.safeParse(JSON.parse(r.data));
            return parsed.success &&
              parsed.data.enabled &&
              parsed.data.academicYear === result.settings.academicYear
              ? [parsed.data.grade]
              : [];
          } catch {
            return [];
          }
        })
        .sort((a, b) => a - b);
    return result;
  } catch {
    return snapshot;
  }
}
export async function createEnquiry(raw: unknown, creator?: Actor) {
  if(convexEnabled()) return remoteEnquiry(raw,Boolean(creator));
  const input = enquirySchema.parse(raw);
  if ((input.elapsedMs ?? Date.now() - input.startedAt) < 1500)
    throw new HttpError(422, "Please review the form and try again.");
  const db = getDb(),
    content = await getSnapshot();
  if (!content.settings.availableClasses.includes(input.classRequested))
    throw new HttpError(
      422,
      "Enquiries are not currently open for this class.",
    );
  await limit(`mobile:${input.mobile}`, 5, 3600000);
  return db.transaction().execute(async (tx) => {
    if (process.env.APP_MODE !== "demo")
      await sql`select pg_advisory_xact_lock(hashtext(${input.mobile + ":" + input.classRequested}))`.execute(
        tx,
      );
    const existing = await tx
      .selectFrom("enquiries")
      .select(["id", "mobile", "parentName", "classRequested"])
      .where("idempotencyKey", "=", input.idempotencyKey)
      .executeTakeFirst();
    if (existing) {
      if (
        existing.mobile !== input.mobile ||
        existing.parentName !== input.parentName ||
        existing.classRequested !== input.classRequested
      )
        throw new HttpError(409, "Please start a new enquiry.");
      return { reference: existing.id };
    }
    const duplicate = await tx
      .selectFrom("enquiries")
      .select("id")
      .where("mobile", "=", input.mobile)
      .where("classRequested", "=", input.classRequested)
      .where("createdAt", ">", new Date(Date.now() - 30 * 60000).toISOString())
      .where("deletedAt", "is", null)
      .executeTakeFirst();
    if (duplicate)
      throw new HttpError(
        409,
        "An enquiry for this number and class was recently received. Please allow our team time to respond.",
      );
    const id = randomUUID(),
      at = now();
      const { website, startedAt, elapsedMs, consent, ageGroup, ...data } = input;
      void ageGroup;
    void elapsedMs;
    void website;
    void startedAt;
    void consent;
    await tx
      .insertInto("enquiries")
      .values({
        ...data,
        attribution: JSON.stringify(input.attribution),
        id,
        academicYear: content.settings.academicYear,
        source: creator ? "Manual" : input.attribution.utm_source || "Website",
        consentAt: at,
        status: "New",
        assignedTo: creator?.id || null,
        createdAt: at,
        updatedAt: at,
        deletedAt: null,
      })
      .execute();
    await tx
      .insertInto("history")
      .values({
        id: randomUUID(),
        enquiryId: id,
        actorId: "public",
        action: "Enquiry persisted with contact consent v1",
        createdAt: at,
      })
      .execute();
    return { reference: id };
  });
}
export type Actor = Awaited<ReturnType<typeof actor>>;
export async function leadAccess(
  id: string,
  user: Actor,
  db: Database = getDb(),
) {
  const lead = await db
    .selectFrom("enquiries")
    .selectAll()
    .where("id", "=", id)
    .where("deletedAt", "is", null)
    .executeTakeFirst();
  if (
    !lead ||
    (user.role === "Admissions Staff" && lead.assignedTo !== user.id)
  )
    throw new HttpError(404, "Enquiry not found.");
  return lead;
}
export async function listLeads(url: URL, user: Actor) {
  if(convexEnabled()) return remoteLeads(url);
  const filters = z
    .object({
      status: z.enum(statuses).optional(),
      class: z.coerce.number().int().min(1).max(12).optional(),
      source: text(100).optional(),
      assignedTo: text(100).optional(),
      from: z.iso.date().optional(),
      to: z.iso.date().optional(),
      page: z.coerce.number().int().min(1).max(10000).default(1),
      sort: z.enum(["oldest", "newest"]).default("newest"),
    })
    .parse(
      Object.fromEntries(
        [...url.searchParams].filter(([, value]) => value !== ""),
      ),
    );
  let query = getDb().selectFrom("enquiries").where("deletedAt", "is", null);
  if (user.role === "Admissions Staff")
    query = query.where("assignedTo", "=", user.id);
  const search = url.searchParams.get("search")?.slice(0, 100);
  if (search)
    query = query.where((eb) =>
      eb.or(
        ["id", "parentName", "mobile"].map((col) =>
          eb(col as "id", "like", `%${search.replace(/[%_]/g, "")}%`),
        ),
      ),
    );
  for (const [key, col] of [
    ["status", "status"],
    ["class", "classRequested"],
    ["source", "source"],
    ["assignedTo", "assignedTo"],
  ] as const) {
    const val = filters[key];
    if (val)
      query = query.where(
        col,
        "=",
        col === "classRequested" ? Number(val) : val,
      );
  }
  if (filters.from)
    query = query.where(
      "createdAt",
      ">=",
      new Date(filters.from + "T00:00:00+05:30").toISOString(),
    );
  if (filters.to)
    query = query.where(
      "createdAt",
      "<=",
      new Date(filters.to + "T23:59:59.999+05:30").toISOString(),
    );
  const page = filters.page;
  const count = await query
    .select((eb) => eb.fn.countAll().as("count"))
    .executeTakeFirstOrThrow();
  const rows = await query
    .selectAll()
    .orderBy("createdAt", filters.sort === "oldest" ? "asc" : "desc")
    .limit(25)
    .offset((page - 1) * 25)
    .execute();
  return { rows, total: Number(count.count), page };
}
export const resourceSchemas: Record<string, z.ZodType> = {
  "follow-ups": taskSchema,
  "campus-visits": consultationSchema,
  classes: gradeSchema,
  faqs: faqSchema,
  activities: itemSchema,
  academics: itemSchema,
  "campus-gallery": itemSchema,
  announcements: itemSchema,
};
export async function adminRead(
  module: string,
  id: string | undefined,
  url: URL,
  user: Actor,
) {
  if (!can(user.role, module))
    throw new HttpError(403, "You do not have permission for this action.");
  if(convexEnabled()) return remoteRead(module,id,url);
  const db = getDb();
  if (module === "enquiries") {
    if (id) {
      const lead = await leadAccess(id, user);
      return {
        lead,
        notes: await db
          .selectFrom("notes")
          .selectAll()
          .where("enquiryId", "=", id)
          .orderBy("createdAt")
          .execute(),
        history: await db
          .selectFrom("history")
          .selectAll()
          .where("enquiryId", "=", id)
          .orderBy("createdAt")
          .execute(),
      };
    }
    return listLeads(url, user);
  }
  if (module === "overview" || module === "marketing") {
    let leads = db.selectFrom("enquiries").where("deletedAt", "is", null);
    if (user.role === "Admissions Staff")
      leads = leads.where("assignedTo", "=", user.id);
    const grouped = await leads
      .select([
        "status",
        "classRequested",
        "source",
        (eb) => eb.fn.countAll().as("count"),
      ])
      .groupBy(["status", "classRequested", "source"])
      .execute();
    let tasks = db
      .selectFrom("resources")
      .where("deletedAt", "is", null)
      .where("status", "not in", ["Completed", "Cancelled"]);
    if (user.role === "Admissions Staff")
      tasks = tasks.where("ownerId", "=", user.id);
    const due = await tasks
      .where("module", "=", "follow-ups")
      .where(
        "dueAt",
        "<=",
        new Date(Date.now() + 19800000).toISOString().slice(0, 10) +
          "T18:29:59.999Z",
      )
      .select((eb) => eb.fn.countAll().as("count"))
      .executeTakeFirstOrThrow();
    const visits = await tasks
      .where("module", "=", "campus-visits")
      .select((eb) => eb.fn.countAll().as("count"))
      .executeTakeFirstOrThrow();
    const content = await getSnapshot();
    const campaignExpression =
      process.env.APP_MODE === "demo"
        ? sql<string>`coalesce(nullif(json_extract(attribution, '$.utm_campaign'), ''), 'Unattributed')`
        : sql<string>`coalesce(nullif(cast(attribution as jsonb)->>'utm_campaign', ''), 'Unattributed')`;
    const dateExpression =
      process.env.APP_MODE === "demo"
        ? sql<string>`date("createdAt", '+5 hours', '+30 minutes')`
        : sql<string>`cast(cast("createdAt" as timestamptz) at time zone 'Asia/Kolkata' as date)::text`;
    const campaignGroups =
      module === "marketing"
        ? await leads
            .select([
              campaignExpression.as("campaign"),
              (eb) => eb.fn.countAll().as("count"),
            ])
            .groupBy(campaignExpression)
            .orderBy("count", "desc")
            .limit(100)
            .execute()
        : [];
    const dailyGroups =
      module === "marketing"
        ? await leads
            .select([
              dateExpression.as("date"),
              (eb) => eb.fn.countAll().as("count"),
            ])
            .groupBy(dateExpression)
            .orderBy("date", "desc")
            .limit(90)
            .execute()
        : [];
    const dueTasks = can(user.role, "follow-ups")
      ? await tasks
          .where("module", "=", "follow-ups")
          .where(
            "dueAt",
            "<=",
            new Date(Date.now() + 19800000).toISOString().slice(0, 10) +
              "T18:29:59.999Z",
          )
          .select(["id", "data", "dueAt"])
          .orderBy("dueAt")
          .limit(10)
          .execute()
      : [];
    return {
      school: {
        academicYear: content.settings.academicYear,
        admissionStatus: content.settings.admissionStatus,
      },
      campaignGroups: campaignGroups.map((row) => ({
        ...row,
        count: Number(row.count),
      })),
      dailyGroups: dailyGroups.map((row) => ({
        ...row,
        count: Number(row.count),
      })),
      dueTasks: dueTasks.map((row) => ({
        id: row.id,
        dueAt: row.dueAt,
        title: taskSchema.parse(JSON.parse(row.data)).title,
      })),
      recent:
        module === "overview" && can(user.role, "enquiries")
          ? await leads
              .select([
                "id",
                "parentName",
                "classRequested",
                "source",
                "status",
                "createdAt",
              ])
              .orderBy("createdAt", "desc")
              .limit(5)
              .execute()
          : [],
      contacted: grouped
        .filter(
          (r) => !["New", "Assigned", "Invalid / Duplicate"].includes(r.status),
        )
        .reduce((s, r) => s + Number(r.count), 0),
      admitted: grouped
        .filter((r) => r.status === "Admitted")
        .reduce((s, r) => s + Number(r.count), 0),
      groups: grouped.map((r) => ({ ...r, count: Number(r.count) })),
      total: grouped.reduce((s, r) => s + Number(r.count), 0),
      new: grouped
        .filter((r) => r.status === "New")
        .reduce((s, r) => s + Number(r.count), 0),
      due: Number(due.count),
      visits: Number(visits.count),
      integrations: "Not configured",
    };
  }
  if (module === "website")
    return {
      snapshot: await getSnapshot(),
      revisions: await db
        .selectFrom("revisions")
        .selectAll()
        .where("sectionId", "=", id || "home")
        .orderBy("createdAt", "desc")
        .limit(30)
        .execute(),
    };
  if (module === "settings" || module === "school-day")
    return (await getSnapshot())[
      module === "settings" ? "settings" : "schedule"
    ];
  if (module === "staff")
    return (
      await sql<{
        id: string;
        role: string;
        active: number;
        name: string;
        email: string;
      }>`select s.id, s.role, s.active, u.name, u.email from staff s join "user" u on s.id = u.id order by u.name`.execute(
        db,
      )
    ).rows;
  if (module === "account") return user;
  if (module === "audit-logs")
    return db
      .selectFrom("audit")
      .selectAll()
      .orderBy("createdAt", "desc")
      .limit(100)
      .execute();
  if (!resourceSchemas[module]) throw new HttpError(404, "Module not found.");
  let query = db
    .selectFrom("resources")
    .selectAll()
    .where("module", "=", module)
    .where("deletedAt", "is", null);
  if (user.role === "Admissions Staff")
    query = query.where("ownerId", "=", user.id);
  if (id) query = query.where("id", "=", id);
  return {
    rows: (await query.orderBy("createdAt", "desc").limit(100).execute()).map(
      (r) => ({ ...r, ...JSON.parse(r.data) }),
    ),
  };
}
export async function adminWrite(
  module: string,
  id: string | undefined,
  raw: unknown,
  user: Actor,
  method: string,
) {
  if (!can(user.role, module, true))
    throw new HttpError(403, "You do not have permission for this action.");
  if(convexEnabled()) return remoteWrite(module,id,raw,method);
  const db = getDb(),
    at = now();
  if (module === "staff" && !id && method === "POST") {
    const input = z
      .object({
        name: text(100).min(2),
        email: z.email().max(200),
        password: z.string().min(8).max(128),
        role: z.enum(roles),
        active: z.boolean(),
      })
      .strict()
      .parse(raw);
    const auth = getAuth();
    const context = await auth.$context;
    if (
      await context.internalAdapter.findUserByEmail(input.email.toLowerCase())
    )
      throw new HttpError(409, "An account with this email already exists.");
    const created = await auth.api.createUser({
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
        role: "user",
      },
    });
    try {
      await db.transaction().execute(async (tx) => {
        await tx
          .insertInto("staff")
          .values({
            id: created.user.id,
            role: input.role,
            active: input.active ? 1 : 0,
          })
          .execute();
        await audit(
          tx,
          user.id,
          "create staff account",
          "staff",
          created.user.id,
        );
      });
    } catch (error) {
      await context.internalAdapter.deleteUser(created.user.id);
      throw error;
    }
    return { id: created.user.id, stored: true };
  }
  const campusVisitsEnabled =
    module === "campus-visits"
      ? (await getSnapshot()).settings.campusVisits
      : false;
  if (module === "settings" || module === "school-day") {
    const current = await getSnapshot();
    const proposedSettings =
      module === "settings" ? settingsSchema.parse(raw) : current.settings;
    const proposedSchedule =
      module === "school-day" ? scheduleSchema.parse(raw) : current.schedule;
    if (
      proposedSchedule
        .slice(1, -1)
        .some(
          (row) =>
            row.start <= proposedSettings.openingTime ||
            row.start >= proposedSettings.dismissalTime,
        )
    )
      throw new HttpError(
        422,
        "All intermediate activities must fall within the regular school hours.",
      );
  }
  return db.transaction().execute(async (tx) => {
    if (module === "enquiries") {
      if (!id) throw new HttpError(400, "Use the enquiry creation endpoint.");
      await leadAccess(id, user, tx);
      if (method === "DELETE") {
        if (user.role === "Admissions Staff")
          throw new HttpError(403, "Administrator permission required.");
        await tx
          .updateTable("enquiries")
          .set({ deletedAt: at, updatedAt: at })
          .where("id", "=", id)
          .execute();
      } else {
        const input = z
          .object({
            status: z.enum(statuses).optional(),
            assignedTo: z.string().nullable().optional(),
            parentName: text(100).min(2).optional(),
            childName: text(100).optional(),
            residentialArea: text(150).min(1, "Enter your locality.").optional(),
            currentSchool: text(150).optional(),
            questions: text(1500).optional(),
            note: text(1500).min(1).optional(),
          })
          .strict()
          .parse(raw);
        const { note, ...changes } = input;
        if (user.role === "Admissions Staff" && input.assignedTo !== undefined)
          throw new HttpError(403, "Only administrators assign staff.");
        if (input.assignedTo) {
          const assignee = await tx
            .selectFrom("staff")
            .selectAll()
            .where("id", "=", input.assignedTo)
            .where("active", "=", 1)
            .executeTakeFirst();
          if (
            !assignee ||
            ![
              "Super Administrator",
              "School Administrator",
              "Admissions Staff",
            ].includes(assignee.role)
          )
            throw new HttpError(422, "Choose active admissions staff.");
        }
        if (note)
          await tx
            .insertInto("notes")
            .values({
              id: randomUUID(),
              enquiryId: id,
              authorId: user.id,
              body: note,
              createdAt: at,
            })
            .execute();
        await tx
          .updateTable("enquiries")
          .set({ ...changes, updatedAt: at })
          .where("id", "=", id)
          .execute();
        await tx
          .insertInto("history")
          .values({
            id: randomUUID(),
            enquiryId: id,
            actorId: user.id,
            action: note
              ? "Note added"
              : `Updated ${Object.keys(changes).join(", ")}`,
            createdAt: at,
          })
          .execute();
      }
    } else if (module === "website") {
      const input = z
        .object({
          action: z.enum(["draft", "publish", "restore", "unpublish"]),
          content: sectionSchema.optional(),
          revisionId: z.string().uuid().optional(),
        })
        .parse(raw);
      if (!sectionIds.includes(id as (typeof sectionIds)[number]))
        throw new HttpError(404, "Section not found.");
      if (input.action === "unpublish") {
        await tx.deleteFrom("published").where("id", "=", id!).execute();
      } else {
        let content = input.content;
        if (input.action === "restore") {
          const revision = await tx
            .selectFrom("revisions")
            .selectAll()
            .where("id", "=", input.revisionId!)
            .where("sectionId", "=", id!)
            .executeTakeFirstOrThrow();
          content = sectionSchema.parse(JSON.parse(revision.data));
        }
        const clean = sectionSchema.parse(content);
        if (clean.id !== id) throw new HttpError(422, "Section mismatch.");
        await tx
          .insertInto("revisions")
          .values({
            id: randomUUID(),
            sectionId: id!,
            data: JSON.stringify(clean),
            state: input.action === "publish" ? "published" : "draft",
            authorId: user.id,
            createdAt: at,
          })
          .execute();
        if (input.action === "publish")
          await tx
            .insertInto("published")
            .values({ id: id!, data: JSON.stringify(clean), updatedAt: at })
            .onConflict((oc) =>
              oc
                .column("id")
                .doUpdateSet({ data: JSON.stringify(clean), updatedAt: at }),
            )
            .execute();
      }
    } else if (module === "settings" || module === "school-day") {
      const clean =
        module === "settings"
          ? settingsSchema.parse(raw)
          : scheduleSchema.parse(raw);
      await tx
        .insertInto("published")
        .values({
          id: module === "school-day" ? "school-day-schedule" : module,
          data: JSON.stringify(clean),
          updatedAt: at,
        })
        .onConflict((oc) =>
          oc
            .column("id")
            .doUpdateSet({ data: JSON.stringify(clean), updatedAt: at }),
        )
        .execute();
    } else if (module === "staff") {
      const input = z
        .object({ role: z.enum(roles), active: z.boolean() })
        .strict()
        .parse(raw);
      if (id === user.id)
        throw new HttpError(422, "You cannot change your own access.");
      if (!id)
        throw new HttpError(
          422,
          "Create the account with the administrator bootstrap command first.",
        );
      await tx
        .updateTable("staff")
        .set({ role: input.role, active: input.active ? 1 : 0 })
        .where("id", "=", id)
        .execute();
      await sql`delete from session where "userId" = ${id}`.execute(tx);
    } else {
      const schema = resourceSchemas[module];
      if (!schema) throw new HttpError(404, "Module not found.");
      let old;
      if (id) {
        old = await tx
          .selectFrom("resources")
          .selectAll()
          .where("id", "=", id)
          .where("module", "=", module)
          .executeTakeFirst();
        if (
          !old ||
          (user.role === "Admissions Staff" && old.ownerId !== user.id)
        )
          throw new HttpError(404, "Record not found.");
      }
      if (method === "DELETE") {
        await tx
          .updateTable("resources")
          .set({ deletedAt: at })
          .where("id", "=", id!)
          .execute();
      } else {
        const data = schema.parse(raw) as Record<string, unknown>;
        if (data.enquiryId) await leadAccess(String(data.enquiryId), user, tx);
        if (data.assignedTo) {
          const staff = await tx
            .selectFrom("staff")
            .selectAll()
            .where("id", "=", String(data.assignedTo))
            .where("active", "=", 1)
            .executeTakeFirst();
          if (
            !staff ||
            ![
              "Super Administrator",
              "School Administrator",
              "Admissions Staff",
            ].includes(staff.role)
          )
            throw new HttpError(422, "Choose active admissions staff.");
        }
        if (user.role === "Admissions Staff" && data.assignedTo !== user.id)
          throw new HttpError(403, "You can assign only your own tasks.");
        if (module === "campus-visits" && data.status === "Scheduled") {
          if (data.kind === "Campus visit" && !campusVisitsEnabled)
            throw new HttpError(
              422,
              "Campus visits are currently unavailable.",
            );
          if (process.env.APP_MODE !== "demo")
            await sql`select pg_advisory_xact_lock(hashtext(${"booking:" + String(data.assignedTo)}))`.execute(
              tx,
            );
          const bookings = await tx
            .selectFrom("resources")
            .select(["id", "data", "dueAt"])
            .where("module", "=", "campus-visits")
            .where("ownerId", "=", String(data.assignedTo))
            .where("status", "=", "Scheduled")
            .where("deletedAt", "is", null)
            .execute();
          const start = Date.parse(String(data.dueAt));
          const end = start + Number(data.durationMinutes) * 60000;
          const conflict = bookings.some((b) => {
            const existing = consultationSchema.safeParse(JSON.parse(b.data));
            if (b.id === id || !existing.success) return false;
            const oldStart = Date.parse(existing.data.dueAt);
            return (
              start < oldStart + existing.data.durationMinutes * 60000 &&
              end > oldStart
            );
          });
          if (conflict)
            throw new HttpError(
              409,
              "This staff member already has a booking at that time.",
            );
        }
        const values = {
          module,
          data: JSON.stringify(data),
          ownerId: data.assignedTo ? String(data.assignedTo) : null,
          enquiryId: data.enquiryId ? String(data.enquiryId) : null,
          dueAt: data.dueAt ? String(data.dueAt) : null,
          status: String(data.status || "Active"),
          updatedAt: at,
        };
        if (id)
          await tx
            .updateTable("resources")
            .set(values)
            .where("id", "=", id)
            .execute();
        else {
          id = randomUUID();
          await tx
            .insertInto("resources")
            .values({ ...values, id, createdAt: at, deletedAt: null })
            .execute();
        }
      }
    }
    await audit(tx, user.id, method, module, id);
    return { id, stored: true };
  });
}
export async function exportLeads(url: URL, user: Actor) {
  if (!["Super Administrator", "School Administrator"].includes(user.role))
    throw new HttpError(403, "Export permission required.");
  if (convexEnabled()) {
    await remoteExportAudit();
    const report: { rows: Record<string, unknown>[]; breakdown: Record<string, { label: string; count: number }[]> } = await remoteRead("enquiries", "export", url);
    if (url.searchParams.get("aggregate") === "1") {
      return ["dimension,group,count", ...Object.entries(report.breakdown).flatMap(([dimension, groups]) => groups.map(({label, count}) => [dimension, label, count].map(csvCell).join(",")))].join("\r\n");
    }
    const fields = ["id", "parentName", "mobile", "classRequested", "residentialArea", "ageGroup", "source", "campaign", "status", "createdAt"];
    return [fields.join(","), ...report.rows.map((row) => fields.map((field) => csvCell(row[field])).join(","))].join("\r\n");
  }
  const { rows } = await listLeads(url, user);
  await audit(getDb(), user.id, "export", "enquiries");
  const keys: [
    "id",
    "parentName",
    "mobile",
    "classRequested",
    "status",
    "createdAt",
  ] = ["id", "parentName", "mobile", "classRequested", "status", "createdAt"];
  return [
    keys.join(","),
    ...rows.map((r: Lead) => keys.map((k) => csvCell(r[k])).join(",")),
  ].join("\r\n");
}
