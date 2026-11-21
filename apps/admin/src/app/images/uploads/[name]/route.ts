import { readImage } from "@sra/platform/media";
import { actor, errorResponse } from "@sra/platform/service";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  try {
    await actor(request.headers, "campus-gallery");
    return new Response(
      new Uint8Array(await readImage((await params).name, false, new URL(request.url).searchParams.get("w"))).buffer,
      {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
