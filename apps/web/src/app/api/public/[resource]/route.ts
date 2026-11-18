import { getSnapshot } from "@sra/platform/service";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string }> },
) {
  const { resource } = await params;
  const data = await getSnapshot();
  if (!["settings", "faqs", "content"].includes(resource))
    return new Response("Not found", { status: 404 });
  return Response.json(
    resource === "content"
      ? data.sections
      : data[resource as "settings" | "faqs"],
    { headers: { "Cache-Control": "public, max-age=30" } },
  );
}
