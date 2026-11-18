import { ConvexError, v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { authComponent } from "./auth";
import { schoolId } from "./schema";
export type School = "international" | "littlebuds";
export async function identity(ctx: QueryCtx | MutationCtx) {
  const user = await authComponent.safeGetAuthUser(ctx);
  if (!user) throw new ConvexError({ status: 401, message: "Please sign in." });
  const access = await ctx.db
    .query("accountAccess")
    .withIndex("by_user", (q) => q.eq("userId", user._id))
    .unique();
  return { user, access };
}
export async function authorize(
  ctx: QueryCtx | MutationCtx,
  school?: School,
  superOnly = false,
) {
  const result = await identity(ctx);
  if (
    !result.access ||
    result.access.status !== "approved" ||
    (superOnly && result.access.role !== "superadmin") ||
    (school &&
      result.access.role !== "superadmin" &&
      result.access.school !== school)
  )
    throw new ConvexError({
      status: 403,
      message: "Your account is not approved for this administration panel.",
    });
  return result;
}
export const current = query({
  args: { school: v.optional(schoolId) },
  handler: async (ctx, args) => {
    const { user, access } = await identity(ctx);
    return {
      id: user._id,
      username: user.username || user.name,
      name: user.name,
      email: "",
      status: access?.status || "pending",
      role: access?.role || "admin",
      school: access?.school || null,
      allowed:
        access?.status === "approved" &&
        (!args.school ||
          access.role === "superadmin" ||
          access.school === args.school),
      requiresMfa: false,
    };
  },
});
export const accounts = query({
  args: {},
  handler: async (ctx) => {
    await authorize(ctx, undefined, true);
    return (await ctx.db.query("accountAccess").order("desc").take(200)).map(
      (row) => ({
        id: row._id,
        userId: row.userId,
        username: row.username,
        status: row.status,
        role: row.role,
        school: row.school || null,
        createdAt: row.createdAt,
      }),
    );
  },
});
export const review = mutation({
  args: {
    id: v.id("accountAccess"),
    status: v.union(
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("suspended"),
    ),
    role: v.union(v.literal("superadmin"), v.literal("admin")),
    school: v.optional(schoolId),
  },
  handler: async (ctx, args) => {
    const { user } = await authorize(ctx, undefined, true);
    const target = await ctx.db.get(args.id);
    if (!target)
      throw new ConvexError({ status: 404, message: "Account not found." });
    if (args.role === "admin" && !args.school)
      throw new ConvexError({
        status: 422,
        message: "Select the administrator's school.",
      });
    if (
      target.role === "superadmin" &&
      target.status === "approved" &&
      (args.role !== "superadmin" || args.status !== "approved")
    ) {
      const others = await ctx.db
        .query("accountAccess")
        .withIndex("by_role", (q) =>
          q.eq("role", "superadmin").eq("status", "approved"),
        )
        .collect();
      if (others.length < 2)
        throw new ConvexError({
          status: 409,
          message: "The last Super Admin cannot be removed.",
        });
    }
    await ctx.db.patch(args.id, {
      status: args.status,
      role: args.role,
      school: args.role === "admin" ? args.school : undefined,
      reviewedBy: user._id,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("accessAudit", {
      actorId: user._id,
      action: "review account",
      targetId: target.userId,
      details: JSON.stringify({
        status: args.status,
        role: args.role,
        school: args.school,
      }),
      createdAt: Date.now(),
    });
    return { stored: true };
  },
});
// Only deployment administrators can invoke this internal CLI bootstrap. Public sign-up never grants a role.
export const bootstrap = internalMutation({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("accountAccess")
      .withIndex("by_role", (q) =>
        q.eq("role", "superadmin").eq("status", "approved"),
      )
      .first();
    if (existing)
      throw new Error("A Super Admin already exists; use the approval portal.");
    const target = await ctx.db
      .query("accountAccess")
      .withIndex("by_username", (q) =>
        q.eq("username", args.username.toLowerCase()),
      )
      .unique();
    if (!target) throw new Error("Register this username before bootstrap.");
    await ctx.db.patch(target._id, {
      status: "approved",
      role: "superadmin",
      school: undefined,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("accessAudit", {
      actorId: "deployment-owner",
      action: "bootstrap superadmin",
      targetId: target.userId,
      details: "Explicit deployment CLI bootstrap",
      createdAt: Date.now(),
    });
    return { username: target.username, status: "approved" };
  },
});
