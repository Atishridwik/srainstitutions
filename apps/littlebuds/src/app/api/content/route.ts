import { remoteSnapshot } from "@sra/platform/convex";
export async function GET() {
  try {
    return Response.json(await remoteSnapshot());
  } catch {
    return Response.json({ media: [], settings: null });
  }
}
