import "dotenv/config";
import { getMigrations } from "better-auth/db/migration";
import { getAuth } from "../packages/platform/src/auth";
import { getDb, migrate } from "../packages/platform/src/db";
import { faqs } from "../packages/platform/src/content";
import { randomUUID } from "node:crypto";
const action = process.argv[2];
if (action === "migrate") {
  await migrate();
  const migration = await getMigrations(getAuth().options);
  await migration.runMigrations();
  console.log("Application and authentication migrations applied.");
} else if (action === "admin") {
  if (
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD ||
    !process.env.ADMIN_NAME
  )
    throw new Error(
      "Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME in the process environment.",
    );
  process.env.BOOTSTRAP_ADMIN = "true";
  const auth = getAuth();
  const context = await auth.$context;
  const existing = await context.internalAdapter.findUserByEmail(
    process.env.ADMIN_EMAIL.toLowerCase(),
  );
  if (existing) {
    if (process.env.APP_MODE !== "demo")
      throw new Error(
        "Account already exists. Use authorized staff management to change its role.",
      );
    console.log("Existing demo administrator left unchanged.");
  } else {
    const result = await auth.api.signUpEmail({
      body: {
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        name: process.env.ADMIN_NAME,
      },
    });
    await getDb()
      .insertInto("staff")
      .values({ id: result.user.id, role: "Super Administrator", active: 1 })
      .execute();
    console.log("Administrator created. No password was printed.");
  }
} else if (action === "seed") {
  if (process.env.APP_MODE !== "demo")
    throw new Error("Fictional seed is demo-only.");
  const db = getDb();
  for (const faq of faqs) {
    await db
      .insertInto("resources")
      .values({
        id: faq.id,
        module: "faqs",
        data: JSON.stringify(faq),
        ownerId: null,
        enquiryId: null,
        dueAt: null,
        status: "Active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      })
      .onConflict((oc) => oc.column("id").doNothing())
      .execute();
  }
  for (let grade = 1; grade <= 7; grade++)
    await db
      .insertInto("resources")
      .values({
        id: `class-${grade}`,
        module: "classes",
        data: JSON.stringify({
          name: `Class ${grade}`,
          grade,
          academicYear: "2027–28",
          enabled: true,
          capacity: 30,
          description: "Planned initial offering",
        }),
        ownerId: null,
        enquiryId: null,
        dueAt: null,
        status: "Active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      })
      .onConflict((oc) => oc.column("id").doNothing())
      .execute();
  console.log("Demo content and classes seeded. No personal records added.");
} else throw new Error("Use migrate, admin or seed.");
await getDb().destroy();
