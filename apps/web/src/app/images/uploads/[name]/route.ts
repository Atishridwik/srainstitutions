import { readImage } from "@sra/platform/media";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  try {
    return new Response(
      new Uint8Array(await readImage((await params).name, true, new URL(request.url).searchParams.get("w"))).buffer,
      {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=60, s-maxage=60",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch {
    return new Response("Image unavailable", { status: 404 });
  }
}
