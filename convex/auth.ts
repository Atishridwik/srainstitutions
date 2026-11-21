import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";
import { username, twoFactor } from "better-auth/plugins";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import authConfig from "./auth.config";
export const authComponent: ReturnType<typeof createClient<DataModel>> =
  createClient<DataModel>(components.betterAuth, {
    authFunctions: { onCreate: internal.auth.onCreate },
    triggers: {
      user: {
        onCreate: async (ctx, user) => {
          const existing = await ctx.db
            .query("accountAccess")
            .withIndex("by_username", (q) =>
              q.eq("username", user.username || user.name),
            )
            .unique();
          if (existing) throw new Error("This username is already registered.");
          await ctx.db.insert("accountAccess", {
            userId: user._id,
            username: user.username || user.name,
            status: "pending",
            role: "admin",
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        },
      },
    },
  });
export const { onCreate } = authComponent.triggersApi();
const origins = [
  "https://superadmin.srainstitutions.in",
  "https://admin.srainternational.srainstitutions.in",
  "https://admin.sralittlebuds.srainstitutions.in",
];
export function createAuth(ctx: GenericCtx<DataModel>) {
  const localOrigins =
    process.env.ALLOW_LOCAL_AUTH === "true"
      ? [
          "http://localhost:3002",
          "http://localhost:3006",
          "http://localhost:3007",
        ]
      : [];
  return betterAuth({
    appName: "SRA Administration",
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: {
      allowedHosts: [...origins, ...localOrigins].map(
        (origin) => new URL(origin).host,
      ),
      fallback: "https://superadmin.srainstitutions.in",
    },
    database: authComponent.adapter(ctx),
    trustedOrigins: [...origins, ...localOrigins],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: false,
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path === "/sign-up/email") {
          const name = String(context.body?.username || "")
            .trim()
            .toLowerCase();
          if (!/^[a-z0-9][a-z0-9_]{2,29}$/.test(name))
            throw new APIError("BAD_REQUEST", {
              message:
                "Use 3–30 letters, digits or underscores for your username.",
            });
          const existing = await context.context.adapter.findOne({
            model: "user",
            where: [{ field: "username", value: name }],
          });
          if (existing)
            throw new APIError("CONFLICT", {
              code: "USERNAME_IS_ALREADY_TAKEN",
              message:
                "This username already exists. Sign in or request a password reset.",
            });
          // Internal non-deliverable identifier required by Better Auth; never an official email.
          context.body.username = name;
          context.body.name = name;
          context.body.email = `${name}@accounts.invalid`;
        }
        if (
          [
            "/update-user",
            "/change-email",
            "/delete-user",
            "/sign-in/email",
          ].includes(context.path)
        )
          throw new APIError("FORBIDDEN", {
            message:
              "Use the username login and approved account-management workflow.",
          });
      }),
    },
    session: { expiresIn: 28800, updateAge: 900 },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 30,
      customRules: {
        // Public signing keys are fetched by Convex's verifier; shared verifier IPs
        // must not consume the human login quota. These contain no private keys.
        "/convex/jwks": false,
        "/convex/token": { window: 60, max: 300 },
        "/get-session": { window: 60, max: 120 },
        "/sign-up/email": { window: 3600, max: 5 },
        "/sign-in/username": { window: 60, max: 8 },
      },
    },
    advanced: {
      cookiePrefix: "sra-access",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
      crossSubDomainCookies: { enabled: false },
    },
    plugins: [
      username({ minUsernameLength: 3, maxUsernameLength: 30 }),
      twoFactor({ issuer: "SRA Administration" }),
      convex({ authConfig }),
    ],
  });
}
