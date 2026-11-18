import { remoteEnquiry } from "@sra/platform/convex";
import { body, originCheck, errorResponse } from "@sra/platform/service";
export async function POST(request: Request) {
  try {
    originCheck(request);
    return Response.json(await remoteEnquiry(await body(request)), {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
