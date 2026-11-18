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
      minPasswordLength: 12,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        if (!process.env.EMAIL_API_KEY || !process.env.EMAIL_FROM)
          throw new Error("Email delivery is not configured");
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.EMAIL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM,
            to: user.email,
            subject: "Reset your SRA International administrator password",
            text: `Reset your password using this time-limited link: ${url}`,
          }),
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error("Email delivery failed");
      },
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
