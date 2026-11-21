import { ConvexError, v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { authComponent, createAuth } from "./auth";
import { schoolId } from "./schema";
export type School = "international" | "littlebuds";
const resetLifetime = 7 * 24 * 60 * 60 * 1000;
const canResetPassword = (status: string) =>
  status === "approved" || status === "pending";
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
    if (args.status === "approved" && args.role === "admin" && !args.school)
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
    if (args.status === "suspended") {
      const auth = await createAuth(ctx).$context;
      await auth.adapter.deleteMany({
        model: "twoFactor",
        where: [{ field: "userId", value: target.userId }],
      });
      await auth.internalAdapter.deleteUser(target.userId);
      const reset = await ctx.db
        .query("passwordResetRequests")
        .withIndex("by_account", (q) => q.eq("accountId", target._id))
        .unique();
      if (reset) await ctx.db.delete(reset._id);
      await ctx.db.delete(target._id);
      await ctx.db.insert("accessAudit", {
        actorId: user._id,
        targetId: target.userId,
        action: "suspend and remove account",
        details: JSON.stringify({ school: target.school, role: target.role }),
        createdAt: Date.now(),
      });
      return { stored: true, removed: true };
    }
    const school = args.role === "admin" ? args.school : undefined;
    if (
      target.status === args.status &&
      target.role === args.role &&
      target.school === school
    )
      return { stored: true };
    if (args.status === "rejected") {
      const reset = await ctx.db
        .query("passwordResetRequests")
        .withIndex("by_account", (q) => q.eq("accountId", target._id))
        .unique();
      if (reset) await ctx.db.delete(reset._id);
    }
    await ctx.db.patch(args.id, {
      status: args.status,
      role: args.role,
      school,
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

export const requestPasswordReset = mutation({
  args: {
    username: v.string(),
    school: v.optional(schoolId),
    gatewaySecret: v.string(),
    clientKey: v.string(),
  },
  handler: async (ctx, args) => {
    if (
      !process.env.ENQUIRY_GATEWAY_SECRET ||
      args.gatewaySecret !== process.env.ENQUIRY_GATEWAY_SECRET
    )
      throw new ConvexError({
        status: 403,
        message: "Use the administration password reset form.",
      });
    if (
      !/^[a-z0-9][a-z0-9_]{2,29}$/.test(args.username) ||
      !/^[a-f0-9]{64}$/.test(args.clientKey)
    )
      throw new ConvexError({
        status: 422,
        message: "Enter a valid username.",
      });
    let account = await ctx.db
      .query("accountAccess")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
    if (!account) {
      const auth = await createAuth(ctx).$context;
      const user = await auth.adapter.findOne<{ id: string }>({
        model: "user",
        where: [{ field: "username", value: args.username }],
      });
      if (user)
        account = await ctx.db
          .query("accountAccess")
          .withIndex("by_user", (q) => q.eq("userId", user.id))
          .unique();
    }
    const eligible =
      account && canResetPassword(account.status) ? account : null;
    const now = Date.now();
    const existing = eligible
      ? await ctx.db
          .query("passwordResetRequests")
          .withIndex("by_account", (q) => q.eq("accountId", eligible._id))
          .unique()
      : null;
    if (existing && now - existing.requestedAt < resetLifetime)
      return { received: true };

    // Limit username guesses by network and legitimate requests by account and network.
    const scope = eligible
      ? `account:${eligible._id}`
      : `lookup:${args.school ?? "superadmin"}`;
    const key = `password-reset:${scope}:${args.clientKey}`;
    const windowMs = 30 * 60 * 1000;
    const limit = await ctx.db
      .query("rateLimits")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    if (limit && limit.expires > now) {
      if (limit.hits >= (eligible ? 4 : 12))
        throw new ConvexError({
          status: 429,
          message:
            "Too many attempts. Try again in up to 30 minutes or contact Super Admin.",
        });
      await ctx.db.patch(limit._id, { hits: limit.hits + 1 });
    } else if (limit) {
      await ctx.db.patch(limit._id, { hits: 1, expires: now + windowMs });
    } else {
      await ctx.db.insert("rateLimits", {
        key,
        hits: 1,
        expires: now + windowMs,
      });
    }

    // Commit the rate-limit count for an unsuccessful lookup before returning the result.
    if (!eligible) return { received: false, unavailable: Boolean(account) };
    if (!existing) {
      await ctx.db.insert("passwordResetRequests", {
        accountId: eligible._id,
        requestedAt: now,
      });
    } else {
      await ctx.db.patch(existing._id, { requestedAt: now });
    }
    return { received: true };
  },
});

export const passwordResets = query({
  args: {},
  handler: async (ctx) => {
    await authorize(ctx, undefined, true);
    const cutoff = Date.now() - resetLifetime;
    const requests = await ctx.db
      .query("passwordResetRequests")
      .withIndex("by_requested_at", (q) => q.gt("requestedAt", cutoff))
      .order("desc")
      .take(200);
    return (
      await Promise.all(
        requests.map(async (request) => {
          const account = await ctx.db.get(request.accountId);
          if (!account || !canResetPassword(account.status)) return null;
          return {
            id: request._id,
            username: account.username,
            role: account.role,
            status: account.status,
            school: account.school || null,
            requestedAt: request.requestedAt,
          };
        }),
      )
    ).filter((request) => request !== null);
  },
});

export const resolvePasswordReset = mutation({
  args: {
    id: v.id("passwordResetRequests"),
    decision: v.union(v.literal("approve"), v.literal("reject")),
    passwordHash: v.optional(v.string()),
  },
  handler: async (ctx, { id, decision, passwordHash }) => {
    const { user } = await authorize(ctx, undefined, true);
    const request = await ctx.db.get(id);
    const account = request && (await ctx.db.get(request.accountId));
    if (
      !request ||
      !account ||
      !canResetPassword(account.status) ||
      Date.now() - request.requestedAt >= resetLifetime
    )
      throw new ConvexError({
        status: 404,
        message: "This password reset request is no longer active.",
      });
    if (decision === "approve") {
      if (account.userId === user._id)
        throw new ConvexError({
          status: 403,
          message:
            "Another approved Super Admin must handle a reset for your account.",
        });
      if (!passwordHash || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(passwordHash))
        throw new ConvexError({
          status: 422,
          message: "A valid replacement password is required.",
        });
      const auth = await createAuth(ctx).$context;
      const credentials = await auth.internalAdapter.findAccounts(
        account.userId,
      );
      if (
        !credentials.some(
          (entry) =>
            entry.providerId === "credential" &&
            entry.accountId === account.userId,
        )
      )
        throw new ConvexError({
          status: 409,
          message: "This account does not have a password login.",
        });
      await auth.internalAdapter.updatePassword(account.userId, passwordHash);
      await auth.internalAdapter.deleteUserSessions(account.userId);
    }
    await ctx.db.delete(id);
    await ctx.db.insert("accessAudit", {
      actorId: user._id,
      targetId: account.userId,
      action:
        decision === "approve"
          ? "approve password reset"
          : "reject password reset",
      details: "",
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
