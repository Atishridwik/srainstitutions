import {
  Kysely,
  SqliteDialect,
  PostgresDialect,
  sql,
  type Transaction,
} from "kysely";
import { Migrator } from "kysely/migration";
import SQLite from "better-sqlite3";
import { Pool } from "pg";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
export type Row = {
  id: string;
  data: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};
export type Lead = {
  id: string;
  parentName: string;
  mobile: string;
  childName: string;
  classRequested: number;
  currentSchool: string;
  residentialArea: string;
  questions: string;
  academicYear: string;
  source: string;
  attribution: string;
  consentAt: string;
  status: string;
  assignedTo: string | null;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};
export type DB = {
  enquiries: Lead;
  notes: {
    id: string;
    enquiryId: string;
    authorId: string;
    body: string;
    createdAt: string;
  };
  history: {
    id: string;
    enquiryId: string;
    actorId: string;
    action: string;
    createdAt: string;
  };
  staff: { id: string; role: string; active: number };
  audit: {
    id: string;
    actorId: string;
    action: string;
    resource: string;
    recordId: string;
    createdAt: string;
  };
  limits: { id: string; hits: number; expires: number };
  revisions: {
    id: string;
    sectionId: string;
    data: string;
    state: string;
    authorId: string;
    createdAt: string;
  };
  published: { id: string; data: string; updatedAt: string };
  resources: Row & {
    module: string;
    ownerId: string | null;
    enquiryId: string | null;
    dueAt: string | null;
    status: string;
  };
};
export type Database = Kysely<DB> | Transaction<DB>;
let instance: Kysely<DB> | undefined;
export function getDb() {
  if (instance) return instance;
  if (process.env.APP_MODE === "demo") {
    if (
      process.env.NODE_ENV === "production" &&
      process.env.ALLOW_LOCAL_DEMO !== "true"
    )
      throw new Error("Demo disabled in production");
    const file = resolve(
      /* turbopackIgnore: true */ process.env.DEMO_DATABASE_PATH ||
        "../../.data/sra-demo.sqlite",
    );
    mkdirSync(dirname(file), { recursive: true });
    const database = new SQLite(file);
    database.pragma("journal_mode = WAL");
    database.pragma("foreign_keys = ON");
    instance = new Kysely<DB>({ dialect: new SqliteDialect({ database }) });
  } else {
    if (!process.env.DATABASE_URL) throw new Error("Storage unavailable");
    instance = new Kysely<DB>({
      dialect: new PostgresDialect({
        pool: new Pool({
          connectionString: process.env.DATABASE_URL,
          max: 5,
          connectionTimeoutMillis: 4000,
          statement_timeout: 8000,
        }),
      }),
    });
  }
  return instance;
}
export async function createInitialSchema(db: Kysely<DB>) {
  await db.schema
    .createTable("staff")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("role", "text", (c) => c.notNull())
    .addColumn("active", "integer", (c) => c.notNull().defaultTo(1))
    .execute();
  let e = db.schema
    .createTable("enquiries")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey());
  for (const col of [
    "parentName",
    "mobile",
    "childName",
    "currentSchool",
    "residentialArea",
    "questions",
    "academicYear",
    "source",
    "attribution",
    "consentAt",
    "status",
    "createdAt",
    "updatedAt",
  ] as const)
    e = e.addColumn(col, "text", (c) => c.notNull());
  await e
    .addColumn("classRequested", "integer", (c) => c.notNull())
    .addColumn("assignedTo", "text", (c) => c.references("staff.id"))
    .addColumn("idempotencyKey", "text", (c) => c.notNull().unique())
    .addColumn("deletedAt", "text")
    .execute();
  for (const col of [
    "mobile",
    "classRequested",
    "status",
    "assignedTo",
    "createdAt",
  ] as const)
    await db.schema
      .createIndex(`enquiries_${col}`)
      .ifNotExists()
      .on("enquiries")
      .column(col)
      .execute();
  await db.schema
    .createTable("notes")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("enquiryId", "text", (c) =>
      c.notNull().references("enquiries.id").onDelete("cascade"),
    )
    .addColumn("authorId", "text", (c) => c.notNull())
    .addColumn("body", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();
  await db.schema
    .createTable("history")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("enquiryId", "text", (c) =>
      c.notNull().references("enquiries.id").onDelete("cascade"),
    )
    .addColumn("actorId", "text", (c) => c.notNull())
    .addColumn("action", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();
  await db.schema
    .createTable("resources")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("module", "text", (c) => c.notNull())
    .addColumn("data", "text", (c) => c.notNull())
    .addColumn("ownerId", "text", (c) => c.references("staff.id"))
    .addColumn("enquiryId", "text", (c) => c.references("enquiries.id"))
    .addColumn("dueAt", "text")
    .addColumn("status", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .addColumn("updatedAt", "text", (c) => c.notNull())
    .addColumn("deletedAt", "text")
    .execute();
  await db.schema
    .createIndex("resources_module")
    .ifNotExists()
    .on("resources")
    .columns(["module", "deletedAt"])
    .execute();
  await db.schema
    .createIndex("resources_tasks")
    .ifNotExists()
    .on("resources")
    .columns(["ownerId", "dueAt", "status"])
    .execute();
  await db.schema
    .createTable("audit")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("actorId", "text", (c) => c.notNull())
    .addColumn("action", "text", (c) => c.notNull())
    .addColumn("resource", "text", (c) => c.notNull())
    .addColumn("recordId", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();
  await db.schema
    .createTable("limits")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("hits", "integer", (c) => c.notNull())
    .addColumn("expires", "bigint", (c) => c.notNull())
    .execute();
  await db.schema
    .createTable("revisions")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("sectionId", "text", (c) => c.notNull())
    .addColumn("data", "text", (c) => c.notNull())
    .addColumn("state", "text", (c) => c.notNull())
    .addColumn("authorId", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();
  await db.schema
    .createTable("published")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("data", "text", (c) => c.notNull())
    .addColumn("updatedAt", "text", (c) => c.notNull())
    .execute();
  await sql`select 1`.execute(db);
}
export async function migrate() {
  const migrator = new Migrator({
    db: getDb(),
    provider: {
      async getMigrations() {
        return { "001_initial": { up: createInitialSchema } };
      },
    },
  });
  const result = await migrator.migrateToLatest();
  if (result.error) throw result.error;
}
