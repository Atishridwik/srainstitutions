import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { authorize } from "./access";
import { schoolId } from "./schema";
export const uploadUrl = mutation({
  args: { school: schoolId },
  handler: async (ctx, args) => {
    await authorize(ctx, args.school);
    return ctx.storage.generateUploadUrl();
  },
});
export const register = mutation({
  args: { school: schoolId, name: v.string(), storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    await authorize(ctx, args.school);
    if (!/^[a-f0-9-]{36}\.webp$/.test(args.name))
      throw new ConvexError({
        status: 422,
        message: "Invalid image filename.",
      });
    const meta = await ctx.db.system.get(args.storageId);
    if (
      !meta ||
      meta.contentType !== "image/webp" ||
      meta.size > 12 * 1024 * 1024
    )
      throw new ConvexError({
        status: 422,
        message: "Upload a valid optimized WebP image.",
      });
    const existing = await ctx.db
      .query("mediaFiles")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .first();
    if (existing)
      throw new ConvexError({
        status: 409,
        message: "Image already registered.",
      });
    await ctx.db.insert("mediaFiles", { ...args, createdAt: Date.now() });
    return { stored: true };
  },
});
export const url = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("mediaFiles")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .unique();
    return row ? ctx.storage.getUrl(row.storageId) : null;
  },
});
