import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
process.env.APP_MODE = "demo";
process.env.DEMO_DATABASE_PATH = resolve(
  ".cache/tests/" + randomUUID() + ".sqlite",
);
import { getDb, migrate } from "../packages/platform/src/db";
import {
  createEnquiry,
  getSnapshot,
  adminWrite,
  adminRead,
  settingsSchema,
  limit,
  body,
  type Actor,
} from "../packages/platform/src/service";
import {
  can,
  phone,
  sectionSchema,
  scheduleSchema,
  csvCell,
  enquirySchema,
  littleBudsEnquirySchema,
} from "../packages/platform/src/validation";
import { sections, schedule, settings } from "../packages/platform/src/content";
import { enquirySearchTopics, publishedSearchDescription } from "../packages/platform/src/search";
beforeAll(async () => {
  await migrate();
  await getDb()
    .insertInto("staff")
    .values({ id: "test-admin", role: "Super Administrator", active: 1 })
    .execute();
});
afterAll(() => getDb().destroy());
const actor: Actor = {
  id: "test-admin",
  name: "Fictional Admin",
  email: "test@example.test",
  role: "Super Administrator",
  requiresMfa: false,
};
const input = () => ({
  parentName: "Fictional Parent",
  mobile: "9876543210",
  classRequested: 3,
  residentialArea: "Sulur",
  consent: true,
  startedAt: Date.now() - 5000,
  idempotencyKey: randomUUID(),
});

it("requires locality for both schools and for Little Buds visits", () => {
  const { classRequested, ...details } = input();
  for (const type of ["admission", "visit"] as const) {
    const littleBuds = { ...details, program: "Playgroup", type };
    expect(littleBudsEnquirySchema.parse(littleBuds)).toMatchObject({ type, residentialArea: "Sulur" });
    expect(littleBudsEnquirySchema.safeParse({ ...littleBuds, residentialArea: "  " }).success).toBe(false);
  }
  expect(enquirySchema.safeParse({ ...details, classRequested, residentialArea: undefined }).success).toBe(false);
});

describe("school search signals", () => {
  it("keeps a fallback until published copy is available and limits long descriptions", () => {
    expect(publishedSearchDescription("Default", "School context.", " \n ")).toBe("Default");
    expect(publishedSearchDescription("Default", "School context.", "Learn through\n  play.")).toBe("School context. Learn through play.");
    const summary = publishedSearchDescription("Default", "School context.", "Education ".repeat(40));
    expect(summary.length).toBeLessThanOrEqual(200);
    expect(summary.endsWith("Education…")).toBe(true);
  });

  it("uses only recent, eligible records for the selected school", () => {
    const today = "2026-11-20T12:00:00.000Z";
    const row = (classRequested: number | string, createdAt = today, status = "New") => ({
      classRequested, createdAt, status, parentName: "Private example",
    });
    const enquiries = [
      ...Array.from({ length: 6 }, () => row("LKG")),
      ...Array.from({ length: 5 }, () => row("Pre-KG")),
      ...Array.from({ length: 5 }, () => row(3)),
      ...Array.from({ length: 4 }, () => row("UKG")),
      row("UKG", today, "Invalid / Duplicate"),
      row("UKG", "2026-07-20T12:00:00.000Z"),
      row("UKG", "2026-11-21T12:00:00.000Z"),
    ];
    const now = Date.parse(today);
    expect(enquirySearchTopics("littlebuds", enquiries, now)).toEqual([
      { label: "LKG", count: 6 }, { label: "Pre-KG", count: 5 },
    ]);
    expect(enquirySearchTopics("international", enquiries, now)).toEqual([{ label: "Class 3", count: 5 }]);
  });
});
describe("enquiry persistence", () => {
  it("normalizes Indian numbers", () =>
    expect(phone.parse("+91 98765 43210")).toBe("9876543210"));
  it("persists transaction and replays the same idempotency key", async () => {
    const data = input();
    const first = await createEnquiry(data);
    expect(await createEnquiry(data)).toEqual(first);
    const rows = await getDb().selectFrom("enquiries").selectAll().execute();
    expect(rows).toHaveLength(1);
    expect(rows[0].consentAt).toBeTruthy();
    expect(
      await getDb().selectFrom("history").selectAll().execute(),
    ).toHaveLength(1);
  });
  it("rejects duplicate new request", async () => {
    await expect(createEnquiry(input())).rejects.toThrow("recently received");
  });
  it("rejects missing consent and markup", async () => {
    await expect(
      createEnquiry({ ...input(), consent: false }),
    ).rejects.toThrow();
    await expect(
      createEnquiry({ ...input(), parentName: "<script>alert(1)</script>" }),
    ).rejects.toThrow();
  });
});
describe("security and publishing", () => {
  it("reports persisted campaigns and IST dates without exposing lead identities", async () => {
    await createEnquiry({
      ...input(),
      mobile: "9876543211",
      attribution: { utm_source: "Search", utm_campaign: "Opening year" },
    });
    const report = (await adminRead(
      "marketing",
      undefined,
      new URL("https://example.test"),
      { ...actor, role: "Marketing Analyst" },
    )) as {
      campaignGroups: { campaign: string; count: number }[];
      dailyGroups: { date: string; count: number }[];
      recent: unknown[];
      dueTasks: unknown[];
    };
    expect(
      report.campaignGroups.find((row) => row.campaign === "Opening year")
        ?.count,
    ).toBe(1);
    expect(report.dailyGroups.reduce((sum, row) => sum + row.count, 0)).toBe(2);
    expect(report.recent).toEqual([]);
    expect(report.dueTasks).toEqual([]);
  });
  it("filters enquiry records and validates date boundaries", async () => {
    const result = (await adminRead(
      "enquiries",
      undefined,
      new URL("https://example.test?source=Search&class=3"),
      actor,
    )) as { rows: { source: string }[]; total: number };
    expect(result.total).toBe(1);
    expect(result.rows[0].source).toBe("Search");
    await expect(
      adminRead(
        "enquiries",
        undefined,
        new URL("https://example.test?from=not-a-date"),
        actor,
      ),
    ).rejects.toThrow();
    const empty = (await adminRead(
      "enquiries",
      undefined,
      new URL("https://example.test?to=2000-01-01"),
      actor,
    )) as { total: number };
    expect(empty.total).toBe(0);
  });
  it("enforces record ownership and service-level permissions", async () => {
    const lead = await getDb()
      .selectFrom("enquiries")
      .selectAll()
      .executeTakeFirstOrThrow();
    const staff: Actor = {
      ...actor,
      id: "other-staff",
      role: "Admissions Staff",
    };
    await expect(
      adminRead("enquiries", lead.id, new URL("https://example.test"), staff),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      adminWrite("website", "home", { action: "unpublish" }, staff, "POST"),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      adminWrite(
        "staff",
        actor.id,
        { role: "Super Administrator", active: true },
        staff,
        "PATCH",
      ),
    ).rejects.toMatchObject({ status: 403 });
  });
  it("derives school hours and rejects contradictory lunch wording", () => {
    expect(
      settingsSchema.parse({ ...settings, schoolHours: "old value" })
        .schoolHours,
    ).toBe("8:30 AM – 3:15 PM");
    expect(
      settingsSchema.safeParse({
        ...settings,
        lunchPolicy: "Optional, not compulsory, no charge",
      }).success,
    ).toBe(false);
    expect(
      settingsSchema.safeParse({ ...settings, dismissalTime: "99:99" }).success,
    ).toBe(false);
  });
  it("rejects a streamed oversized request without trusting content-length", async () => {
    await expect(
      body(
        new Request("https://example.test", {
          method: "POST",
          body: "x".repeat(24001),
        }),
      ),
    ).rejects.toMatchObject({ status: 413 });
  });
  it("enforces shared persisted rate limits", async () => {
    const key = randomUUID();
    await limit(key, 1);
    await expect(limit(key, 1)).rejects.toMatchObject({ status: 429 });
  });
  it("persists follow-up completion and blocks overlapping consultations", async () => {
    const lead = await getDb()
      .selectFrom("enquiries")
      .selectAll()
      .executeTakeFirstOrThrow();
    const task = {
      title: "Fictional follow-up",
      enquiryId: lead.id,
      assignedTo: actor.id,
      dueAt: "2027-01-05T04:30:00.000Z",
      priority: "Normal",
      status: "Scheduled",
      notes: "",
    };
    const follow = await adminWrite(
      "follow-ups",
      undefined,
      task,
      actor,
      "POST",
    );
    await adminWrite(
      "follow-ups",
      follow.id,
      { ...task, status: "Completed" },
      actor,
      "PATCH",
    );
    expect(
      (
        await getDb()
          .selectFrom("resources")
          .select("status")
          .where("id", "=", follow.id!)
          .executeTakeFirstOrThrow()
      ).status,
    ).toBe("Completed");
    const consultation = { ...task, kind: "Consultation", durationMinutes: 30 };
    await adminWrite("campus-visits", undefined, consultation, actor, "POST");
    await expect(
      adminWrite(
        "campus-visits",
        undefined,
        { ...consultation, dueAt: "2027-01-05T04:45:00.000Z" },
        actor,
        "POST",
      ),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      adminWrite(
        "campus-visits",
        undefined,
        {
          ...consultation,
          kind: "Campus visit",
          dueAt: "2027-01-06T04:30:00.000Z",
        },
        actor,
        "POST",
      ),
    ).rejects.toMatchObject({ status: 422 });
  });
  it("updates leads inside the active transaction without exhausting the pool", async () => {
    const lead = await getDb()
      .selectFrom("enquiries")
      .selectAll()
      .executeTakeFirstOrThrow();
    await adminWrite(
      "enquiries",
      lead.id,
      { status: "Contacted", note: "Fictional regression note" },
      actor,
      "PATCH",
    );
    expect(
      (
        await getDb()
          .selectFrom("enquiries")
          .select("status")
          .where("id", "=", lead.id)
          .executeTakeFirstOrThrow()
      ).status,
    ).toBe("Contacted");
  }, 3000);
  it("denies role escalation and exports for editors", () => {
    expect(can("Content Editor", "staff", true)).toBe(false);
    expect(can("Marketing Analyst", "enquiries")).toBe(false);
    expect(can("Read-only Viewer", "website", true)).toBe(false);
  });
  it("blocks unsafe CMS destinations", () =>
    expect(
      sectionSchema.safeParse({
        ...sections[0],
        buttonHref: "javascript:alert(1)",
      }).success,
    ).toBe(false));
  it("rejects nonchronological schedule", () =>
    expect(scheduleSchema.safeParse([...schedule].reverse()).success).toBe(
      false,
    ));
  it("escapes CSV formulas", () =>
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"'));
  it("drafts do not publish, publication persists and invalid content preserves previous content", async () => {
    const content = { ...sections[0], title: "Verified draft" };
    await adminWrite(
      "website",
      "home",
      { action: "draft", content },
      actor,
      "POST",
    );
    expect((await getSnapshot()).sections[0].title).not.toBe("Verified draft");
    await adminWrite(
      "website",
      "home",
      { action: "publish", content },
      actor,
      "POST",
    );
    expect((await getSnapshot()).sections[0].title).toBe("Verified draft");
    await expect(
      adminWrite(
        "website",
        "home",
        { action: "publish", content: { ...content, title: "" } },
        actor,
        "POST",
      ),
    ).rejects.toThrow();
    expect((await getSnapshot()).sections[0].title).toBe("Verified draft");
  });
});
