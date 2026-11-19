import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { authorize } from "./access";
import { schoolId } from "./schema";
// Existing published links can still read their pre-Cloudinary assets.
export const url = query({
  args: { name: v.string(), school: v.optional(schoolId) },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("mediaFiles")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .unique();
    return row?.storageId && (!args.school || row.school === args.school) ? ctx.storage.getUrl(row.storageId) : null;
  },
});

export const registerCloudinary = mutation({
  args: { school: schoolId, name: v.string() },
  handler: async (ctx, args) => {
    await authorize(ctx, args.school);
    if (!/^c-[a-f0-9-]{36}\.webp$/.test(args.name)) {
      throw new ConvexError({ status: 422, message: "Invalid photo reference." });
    }
    const existing = await ctx.db.query("mediaFiles").withIndex("by_name", q => q.eq("name", args.name)).unique();
    if (existing) throw new ConvexError({ status: 409, message: "Photo already registered." });
    await ctx.db.insert("mediaFiles", { ...args, createdAt: Date.now() });
    return { stored: true };
  },
});

export const list = query({
  args: { school: schoolId },
  handler: async (ctx, { school }) => {
    await authorize(ctx, school);
    return (await ctx.db.query("mediaFiles").withIndex("by_school", (q) => q.eq("school", school)).order("desc").take(100))
      .filter((row) => !row.storageId && !row.deleting)
      .map(({name, createdAt}) => ({name, createdAt}));
  },
});

export const deleteCloudinary = mutation({
  args: { school: schoolId, name: v.string(), action: v.union(v.literal("reserve"), v.literal("finish"), v.literal("cancel")) },
  handler: async (ctx, { school, name, action }) => {
    await authorize(ctx, school);
    const row = await ctx.db.query("mediaFiles").withIndex("by_name", (q) => q.eq("name", name)).unique();
    if (!row || row.school !== school || row.storageId) throw new ConvexError({status: 404, message: "Cloudinary image not found."});
    if (action !== "reserve") {
      if (!row.deleting) throw new ConvexError({status: 409, message: "Image is not reserved for removal."});
      if (action === "finish") await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, {deleting: false});
      return;
    }
    const table = school === "international" ? "sraInternational" : "sraLittleBuds";
    const path = JSON.stringify(`/images/uploads/${name}`);
    for (const kind of ["media", "published", "revisions", "activities", "academics", "campus-gallery", "announcements"]) {
      const records = await ctx.db.query(table).withIndex("by_kind", (q) => q.eq("kind", kind).eq("deletedAt", null)).collect();
      if (records.some((record) => JSON.stringify(record.data).includes(path))) {
        throw new ConvexError({status: 409, message: "Remove this image from its website slot or saved content before deleting it."});
      }
    }
    await ctx.db.patch(row._id, {deleting: true});
  },
});
