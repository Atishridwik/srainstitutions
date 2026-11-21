import { remoteEnquiry } from "@sra/platform/convex";
import { body, originCheck, errorResponse } from "@sra/platform/service";
import { littleBudsEnquirySchema } from "@sra/platform/validation";
export async function POST(request: Request) {
  try {
    originCheck(request);
    return Response.json(await remoteEnquiry(littleBudsEnquirySchema.parse(await body(request))), {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
