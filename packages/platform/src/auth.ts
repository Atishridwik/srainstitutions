import { betterAuth } from "better-auth";
import { twoFactor, admin } from "better-auth/plugins";
import { getDb } from "./db";
import { ADMIN_ORIGIN } from "./content";
let auth: ReturnType<typeof createAuth> | undefined;
export function getAuth() {
  return (auth ??= createAuth());
}
function createAuth() {
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32)
    throw new Error("Authentication is not configured");
  const origin = process.env.ADMIN_SITE_URL || ADMIN_ORIGIN;
  return betterAuth({
    appName: "SRA International School",
    secret: process.env.AUTH_SECRET,
    baseURL: origin,
    database: {
      db: getDb(),
      type: process.env.APP_MODE === "demo" ? "sqlite" : "postgres",
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: process.env.BOOTSTRAP_ADMIN !== "true",
      minPasswordLength: 8,
      revokeSessionsOnPasswordReset: true,
    },
    // Public plugin endpoints grant no administrative roles. Staff provisioning
    // uses its server API only, after our own server-side Super Administrator check.
    plugins: [
      twoFactor({ issuer: "SRA International School" }),
      admin({ adminRoles: [] }),
    ],
    trustedOrigins: [origin],
    session: { expiresIn: 60 * 60 * 8, updateAge: 60 * 15 },
    rateLimit: { enabled: true, storage: "database", window: 60, max: 20 },
    advanced: {
      useSecureCookies: origin.startsWith("https:"),
      cookiePrefix: "sra-admin",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
      crossSubDomainCookies: { enabled: false },
    },
  });
}
