import {
  actor,
  adminRead,
  adminWrite,
  body,
  errorResponse,
  originCheck,
  limit,
  exportLeads,
  createEnquiry,
} from "@sra/platform/service";
type Context = { params: Promise<{ path: string[] }> };
export async function GET(request: Request, { params }: Context) {
  try {
    const [module, id] = (await params).path;
    const user = await actor(request.headers, module);
    await limit(`admin:${user.id}`, 120);
    const url = new URL(request.url);
    if (module === "enquiries" && id === "export")
      return new Response(await exportLeads(url, user), {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="sra-enquiries.csv"',
        },
      });
    return Response.json(await adminRead(module, id, url, user));
  } catch (e) {
    return errorResponse(e);
  }
}
async function write(request: Request, { params }: Context) {
  try {
    originCheck(request, true);
    const [module, id] = (await params).path;
    const user = await actor(request.headers, module, true);
    await limit(`write:${user.id}`, 60);
    const input = request.method === "DELETE" ? {} : await body(request);
    if (module === "enquiries" && !id && request.method === "POST")
      return Response.json(await createEnquiry(input, user), { status: 201 });
    return Response.json(
      await adminWrite(module, id, input, user, request.method),
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export const POST = write;
export const PATCH = write;
export const DELETE = write;
