import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { convexBetterAuthNextJs } from "@convex-dev/better-auth/nextjs";
import type { Snapshot } from "./content";
import type { Lead } from "./db";
import { headers } from "next/headers";
import { createHmac } from "node:crypto";
export const convexEnabled = () => process.env.DATA_BACKEND === "convex";
export async function schoolId():Promise<"international"|"littlebuds">{if(process.env.UNIFIED_PORTAL==="true"){const school=(await headers()).get("x-sra-school");if(school!=="international"&&school!=="littlebuds")throw new Error("Unrecognized school host.");return school;}return process.env.SCHOOL_ID==="littlebuds"?"littlebuds":"international";}
export async function portalKind(){return process.env.UNIFIED_PORTAL==="true"?((await headers()).get("x-sra-portal")==="superadmin"?"superadmin":"school"):(process.env.PORTAL_KIND==="superadmin"?"superadmin":"school");}
function url() {
  const deployment = process.env.CONVEX_URL || process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!deployment) throw new Error("CONVEX_URL is not configured.");
  return deployment;
}

export function convexClient() {
  return new ConvexHttpClient(url());
}
export function remoteAuth() {
  const site = process.env.CONVEX_SITE_URL;
  if (!site) throw new Error("CONVEX_SITE_URL is not configured.");
  return convexBetterAuthNextJs({
    convexUrl: url(),
    convexSiteUrl: site,
  });
}
export async function authenticatedClient() {
  const client = new ConvexHttpClient(url());
  const token = await remoteAuth().getToken();
  if (token) client.setAuth(token);
  return client;
}
export type AccessAccount = {
  id: string;
  username: string;
  name: string;
  email: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  role: "superadmin" | "admin";
  school: "international" | "littlebuds" | null;
  allowed: boolean;
  requiresMfa: boolean;
};
export async function remoteAccess(): Promise<AccessAccount> {
  const kind=await portalKind();
  const access:AccessAccount=await (await authenticatedClient()).query(
    makeFunctionReference<"query">("access:current"),
    kind === "school" ? { school: await schoolId() } : {},
  );
  if(kind==='superadmin')access.allowed=access.allowed&&access.role==='superadmin';
  return access;
}
export async function remoteRead(module: string, id?: string, url?: URL) {
  return (await authenticatedClient()).query(
    makeFunctionReference<"query">("schools:read"),
    {
      school: await schoolId(),
      module,
      ...(id ? { id } : {}),
      filters: url ? Object.fromEntries(url.searchParams) : {},
    },
  );
}
export async function remoteWrite(
  module: string,
  id: string | undefined,
  input: unknown,
  method: string,
): Promise<{ id?: string; stored: true; reference?: string }> {
  return (await authenticatedClient()).mutation(
    makeFunctionReference<"mutation">("schools:write"),
    { school: await schoolId(), module, ...(id ? { id } : {}), input, method },
  );
}
export async function remoteSnapshot<T = Snapshot>(): Promise<T> {
  return new ConvexHttpClient(url()).query(
    makeFunctionReference<"query">("schools:publicContent"),
    { school: await schoolId() },
  );
}
export async function remoteEnquiry(
  input: unknown,
  manual = false,
): Promise<{ reference: string }> {
  if (manual)
    return (await authenticatedClient()).mutation(
      makeFunctionReference<"mutation">("schools:write"),
      { school: await schoolId(), module: "enquiries", input, method: "POST" },
    );
  return new ConvexHttpClient(url()).mutation(
    makeFunctionReference<"mutation">("schools:submitEnquiry"),
    { school: await schoolId(), input, ...await gatewayCredentials() },
  );
}

async function gatewayCredentials() {
  const gatewaySecret = process.env.ENQUIRY_GATEWAY_SECRET;
  if (!gatewaySecret || gatewaySecret.length < 32)
    throw new Error("Enquiry storage is not configured.");
  const requestHeaders = await headers();
  const address =
    ((process.env.VERCEL && requestHeaders.get("x-vercel-forwarded-for")) ||
      requestHeaders.get("x-forwarded-for"))?.split(",")[0]
      ?.trim() || "shared";
  const clientKey = createHmac("sha256", gatewaySecret)
    .update(address)
    .digest("hex");
  return { gatewaySecret, clientKey };
}
export async function remoteLeads(
  url: URL,
): Promise<{ rows: Lead[]; page: number; total: number }> {
  return remoteRead("enquiries", undefined, url);
}
export async function remoteExportAudit() {
  return (await authenticatedClient()).mutation(
    makeFunctionReference<"mutation">("schools:auditExport"),
    { school: await schoolId() },
  );
}
export async function remoteAccounts() {
  return (await authenticatedClient()).query(
    makeFunctionReference<"query">("access:accounts"),
    {},
  );
}
export async function remoteReview(input: unknown): Promise<{ stored: true; removed?: boolean }> {
  return (await authenticatedClient()).mutation(
    makeFunctionReference<"mutation">("access:review"),
    input as Record<string, never>,
  );
}

export async function remoteRequestPasswordReset(username: string): Promise<{ received: boolean; unavailable?: boolean }> {
  const kind = await portalKind();
  return new ConvexHttpClient(url()).mutation(
    makeFunctionReference<"mutation">("access:requestPasswordReset"),
    {
      username,
      ...(kind === "school" ? { school: await schoolId() } : {}),
      ...await gatewayCredentials(),
    },
  );
}

export async function remotePasswordResets() {
  return (await authenticatedClient()).query(makeFunctionReference<"query">("access:passwordResets"), {});
}

export async function remoteResolvePasswordReset(input: { id: string; decision: "approve" | "reject"; passwordHash?: string }) {
  return (await authenticatedClient()).mutation(makeFunctionReference<"mutation">("access:resolvePasswordReset"), input);
}
