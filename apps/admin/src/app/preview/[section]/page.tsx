import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { actor, getSnapshot, HttpError } from "@sra/platform/service";
import { getDb } from "@sra/platform/db";
import {convexEnabled,remoteRead} from "@sra/platform/convex";
import { sectionSchema } from "@sra/platform/validation";
import { sectionIds } from "@sra/platform/content";
import Homepage from "../../../../../web/src/components/homepage";
import PreviewControls from "../../../components/preview-controls";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500-italic.css";
import "../../../../../web/src/app/styles.css";
import "./preview.css";

export const dynamic = "force-dynamic";
export default async function Preview({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  try {
    await actor(await headers(), "website");
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) redirect("/login");
    return (
      <main>
        <h1>Preview unavailable</h1>
        <p>Authorized website access and a configured database are required.</p>
      </main>
    );
  }
  if (!sectionIds.includes(section as (typeof sectionIds)[number])) notFound();
  const revision = convexEnabled() ? (await remoteRead("website",section)).revisions[0] as {data:string;createdAt:string}|undefined : await getDb()
    .selectFrom("revisions")
    .selectAll()
    .where("sectionId", "=", section)
    .orderBy("createdAt", "desc")
    .executeTakeFirst();
  if (!revision)
    return (
      <main>
        <h1>No saved draft</h1>
        <p>Save a draft in the website editor before opening its preview.</p>
      </main>
    );
  const draft = sectionSchema.parse(JSON.parse(revision.data));
  const data = structuredClone(await getSnapshot());
  data.sections = data.sections.map((entry) =>
    entry.id === section ? { ...entry, ...draft } : entry,
  );
  return (
    <>
      <PreviewControls section={section} savedAt={revision.createdAt} />
      <Homepage data={data} preview />
    </>
  );
}
