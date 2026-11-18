import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { HttpError } from "./service";
import {convexEnabled,authenticatedClient,schoolId}from"./convex";
import{makeFunctionReference}from"convex/server";
import{ConvexHttpClient}from"convex/browser";
function storage() {
  if (!process.env.MEDIA_STORAGE_BUCKET || !process.env.MEDIA_STORAGE_REGION)
    throw new HttpError(503, "Media storage is not configured.");
  return new S3Client({ region: process.env.MEDIA_STORAGE_REGION });
}
function localPath(name: string) {
  if (!process.env.MEDIA_LOCAL_DIRECTORY)
    throw new HttpError(503, "Local media directory is not configured.");
  return path.join(
    /* turbopackIgnore: true */ process.env.MEDIA_LOCAL_DIRECTORY,
    name,
  );
}
export async function uploadImage(request: Request) {
  const maximum = 12 * 1024 * 1024;
  if (Number(request.headers.get("content-length") || 0) > maximum)
    throw new HttpError(413, "Maximum upload size is 12 MB.");
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "Image required.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maximum) {
      await reader.cancel();
      throw new HttpError(413, "Maximum upload size is 12 MB.");
    }
    chunks.push(value);
  }
  const input = Buffer.concat(chunks);
  let metadata;
  try {
    metadata = await sharp(input, { limitInputPixels: 40000000 }).metadata();
  } catch {
    throw new HttpError(422, "Upload a valid JPEG, PNG or WebP image.");
  }
  if (
    !["jpeg", "png", "webp"].includes(metadata.format) ||
    !metadata.width ||
    !metadata.height ||
    metadata.width < 100 ||
    metadata.height < 100
  )
    throw new HttpError(
      422,
      "Use a JPEG, PNG or WebP image of at least 100 × 100 pixels.",
    );
  const buffer = await sharp(input, { limitInputPixels: 40000000 })
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
  const name = randomUUID() + ".webp";
  if(convexEnabled()){
    const client=await authenticatedClient();
    const uploadUrl=await client.mutation(makeFunctionReference<"mutation">("media:uploadUrl"),{school:(await schoolId())});
    const response=await fetch(uploadUrl,{method:"POST",headers:{"Content-Type":"image/webp"},body:new Uint8Array(buffer),signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw new HttpError(503,"Media storage is temporarily unavailable.");
    const {storageId}=await response.json();
    await client.mutation(makeFunctionReference<"mutation">("media:register"),{school:(await schoolId()),name,storageId});
  }else if (process.env.APP_MODE === "demo") {
    const file = localPath(name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, buffer, { flag: "wx" });
  } else
    await storage().send(
      new PutObjectCommand({
        Bucket: process.env.MEDIA_STORAGE_BUCKET,
        Key: "school-media/" + name,
        Body: buffer,
        ContentType: "image/webp",
        ServerSideEncryption: "AES256",
      }),
    );
  return {
    path: "/images/uploads/" + name,
    width: Math.min(metadata.width, 1920),
    height: Math.round(metadata.height * Math.min(1, 1920 / metadata.width)),
    bytes: buffer.length,
  };
}
export async function readImage(name: string) {
  if (!/^[a-f0-9-]{36}\.webp$/.test(name))
    throw new HttpError(404, "Image not found.");
  if(convexEnabled()){
    const client=new ConvexHttpClient(process.env.CONVEX_URL||"https://honorable-ladybug-976.convex.cloud");
    const url=await client.query(makeFunctionReference<"query">("media:url"),{name});
    if(!url)throw new HttpError(404,"Image not found.");
    const response=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw new HttpError(503,"Image temporarily unavailable.");return new Uint8Array(await response.arrayBuffer());
  }
  if (process.env.APP_MODE === "demo")
    return new Uint8Array(await readFile(localPath(name)));
  const result = await storage().send(
    new GetObjectCommand({
      Bucket: process.env.MEDIA_STORAGE_BUCKET,
      Key: "school-media/" + name,
    }),
  );
  if (!result.Body) throw new HttpError(404, "Image not found.");
  return result.Body.transformToByteArray();
}
