import {
  body,
  createEnquiry,
  errorResponse,
  originCheck,
  limit,
} from "@sra/platform/service";
import { enquirySchema } from "@sra/platform/validation";
export async function POST(request: Request) {
  try {
    originCheck(request);
    await limit(
      `public:${request.headers.get("x-forwarded-for")?.split(",")[0] || "shared"}`,
      20,
      3600000,
    );
    return Response.json(await createEnquiry(enquirySchema.parse(await body(request))), {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
