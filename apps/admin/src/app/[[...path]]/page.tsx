import Link from "next/link";
import "../styles.css";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { actor, HttpError } from "@sra/platform/service";
import Workspace from "../../components/workspace";
import Login from "../../components/login";
import AccessLogin from "../../components/access-login";
import ForgotPassword from "../../components/forgot-password";
import SuperAdmin from "../../components/superadmin";
import Waiting from "../../components/waiting";
import SchoolDesk from "../../components/school-desk";
import {convexEnabled,remoteAuth,remoteAccess,portalKind,schoolId} from "@sra/platform/convex";
export const dynamic = "force-dynamic";
const modules = [
  "overview",
  "enquiries",
  "follow-ups",
  "campus-visits",
  "classes",
  "website",
  "academics",
  "campus-gallery",
  "activities",
  "announcements",
  "faqs",
  "marketing",
  "staff",
  "settings",
  "audit-logs",
  "account",
  "school-day",
];
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path = (await params).path || [];
  const resource = path[0] || "overview";
  if(convexEnabled()) {
    const superPortal=(await portalKind())==="superadmin";
    const school = await schoolId();
    const label=superPortal?"SRA Super Admin":school==="littlebuds"?"SRA Little Buds Academy":"SRA International School";
    if(["login","register"].includes(resource)) return <AccessLogin register={resource==="register"} label={label}/>;
    if(resource==="forgot-password") return <ForgotPassword label={label}/>;
    if(!await remoteAuth().isAuthenticated()) redirect("/login");
    const account=await remoteAccess();
    if(!account.allowed || (superPortal && account.role!=="superadmin")) return <Waiting status={account.status} username={account.username}/>;
    if(superPortal) return <SuperAdmin user={account} links={{international:process.env.INTERNATIONAL_ADMIN_URL||"https://admin.srainternational.srainstitutions.in",littlebuds:process.env.LITTLEBUDS_ADMIN_URL||"https://admin.sralittlebuds.srainstitutions.in"}}/>;
    const section = resource === "website" || resource === "campus-gallery"
      ? "website" : school === "littlebuds" && resource === "campus-visits" ? "campus-visits" : "enquiries";
    return <SchoolDesk school={school} username={account.username} section={section} superAdmin={account.role === "superadmin"} superAdminUrl={process.env.SUPERADMIN_URL || "https://superadmin.srainstitutions.in"} />;
  }
  if (["login", "forgot-password", "reset-password"].includes(resource))
    return <Login mode={resource} />;
  if (!modules.includes(resource)) notFound();
  let user;
  let error;
  try {
    user = await actor(await headers(), resource);
  } catch (e) {
    if (e instanceof HttpError && e.status === 401) redirect("/login");
    error =
      e instanceof HttpError
        ? e.message
        : "Database and secure authentication configuration are required.";
  }
  if (!user)
    return (
      <main className="auth-card">
        <h1>Administration unavailable</h1>
        <p>{error}</p>
        <Link prefetch={false} href="/login">
          Sign in
        </Link>
      </main>
    );
  return (
    <Workspace
      module={resource}
      id={path[1]}
      user={user}
      demo={process.env.APP_MODE === "demo"}
      centralAccess={convexEnabled()}
      superAdminUrl={process.env.SUPERADMIN_URL||"https://superadmin.srainstitutions.in"}
    />
  );
}
