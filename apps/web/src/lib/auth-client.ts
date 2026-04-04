import { convexClient } from "@convex-dev/better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Always use current origin — works on localhost, Vercel preview, and production
  baseURL: typeof window !== "undefined"
    ? `${window.location.origin}/api/auth`
    : `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/api/auth`,
  plugins: [convexClient()],
});
