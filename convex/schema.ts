import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export const schoolId = v.union(
  v.literal("international"),
  v.literal("littlebuds"),
);
const schoolRecords = () =>
  defineTable({
    id: v.string(),
    kind: v.string(),
    data: v.any(),
    createdAt: v.string(),
    updatedAt: v.string(),
    deletedAt: v.union(v.null(), v.string()),
  })
    .index("by_record_id", ["id"])
    .index("by_kind", ["kind", "deletedAt", "createdAt"]);
export default defineSchema({
  sraInternational: schoolRecords(),
  sraLittleBuds: schoolRecords(),
  accountAccess: defineTable({
    userId: v.string(),
    username: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("suspended"),
    ),
    role: v.union(v.literal("superadmin"), v.literal("admin")),
    school: v.optional(schoolId),
    createdAt: v.number(),
    updatedAt: v.number(),
    reviewedBy: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_username", ["username"])
    .index("by_status", ["status"])
    .index("by_role", ["role", "status"]),
  passwordResetRequests: defineTable({
    accountId: v.id("accountAccess"),
    requestedAt: v.number(),
  }).index("by_account", ["accountId"]).index("by_requested_at", ["requestedAt"]),
  accessAudit: defineTable({
    actorId: v.string(),
    action: v.string(),
    targetId: v.string(),
    details: v.string(),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),
  rateLimits: defineTable({
    key: v.string(),
    hits: v.number(),
    expires: v.number(),
  }).index("by_key", ["key"]),
  mediaFiles: defineTable({
    school: schoolId,
    name: v.string(),
    storageId: v.optional(v.id("_storage")),
    migratedToCloudinary: v.optional(v.boolean()),
    deleting: v.optional(v.boolean()),
    createdAt: v.number(),
  }).index("by_name", ["name"]).index("by_school", ["school"]),
});
