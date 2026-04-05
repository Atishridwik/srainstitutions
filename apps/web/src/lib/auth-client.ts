import { convexClient } from "@convex-dev/better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// During SSR/build, window is undefined — use a safe fallback
const baseURL = typeof window !== "undefined"
  ? `${window.location.origin}/api/auth`
  : process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth`
    : "http://localhost:3001/api/auth";

export const authClient = createAuthClient({
  baseURL,
  plugins: [convexClient()],
});
