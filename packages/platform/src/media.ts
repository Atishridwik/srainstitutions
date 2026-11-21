import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { HttpError } from "./service";
import {convexEnabled,authenticatedClient,schoolId}from"./convex";
import{makeFunctionReference}from"convex/server";
import{ConvexHttpClient}from"convex/browser";
import { responsiveUploadWidths } from "./website-media";
function cloudinaryConfig() {
  try {
    const url = new URL(process.env.CLOUDINARY_URL || "");
    if (url.protocol !== "cloudinary:" || !/^[\w-]+$/.test(url.hostname) || !url.username || !url.password) throw new Error();
    cloudinary.config({ cloud_name: url.hostname, api_key: decodeURIComponent(url.username), api_secret: decodeURIComponent(url.password), secure: true });
    return url.hostname;
  } catch {
    throw new HttpError(503, "Cloudinary image storage is unavailable.");
  }
}

const cloudId = (school: string, name: string) => `sra/${school}/${name.replace(/^c-/, "").slice(0, -5)}`;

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
  const maximum = 4 * 1024 * 1024;
  if (Number(request.headers.get("content-length") || 0) > maximum)
    throw new HttpError(413, "Maximum upload size is 4 MB.");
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
      throw new HttpError(413, "Maximum upload size is 4 MB.");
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
    .resize({ width: 3840, height: 3840, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
  const name = (convexEnabled() ? "c-" : "") + randomUUID() + ".webp";
  if(convexEnabled()){
    cloudinaryConfig();
    const school = await schoolId();
    const publicId = cloudId(school, name);
    try {
      await cloudinary.uploader.upload(`data:image/webp;base64,${buffer.toString("base64")}`, { public_id: publicId, overwrite: false, resource_type: "image", timeout: 20000 });
    } catch {
      throw new HttpError(503, "Cloudinary could not store this image. Please retry.");
    }
    try {
      await (await authenticatedClient()).mutation(makeFunctionReference<"mutation">("media:registerCloudinary"), {school, name});
    } catch (error) {
      await cloudinary.uploader.destroy(publicId).catch(() => undefined);
      throw error;
    }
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
  const sizeAfterEncoding = await sharp(buffer).metadata();
  return {
    path: "/images/uploads/" + name,
    width: sizeAfterEncoding.width,
    height: sizeAfterEncoding.height,
    bytes: buffer.length,
  };
}
export async function readImage(name: string, publishedOnly = false, requestedWidth?: string | null) {
  if (!/^(?:c-)?[a-f0-9-]{36}\.webp$/.test(name))
    throw new HttpError(404, "Image not found.");
  if(convexEnabled()) {
    const school = await schoolId();
    const client = new ConvexHttpClient(process.env.CONVEX_URL || "https://honorable-ladybug-976.convex.cloud");
    const useCloudinary = name.startsWith("c-") || await client.query(makeFunctionReference<"query">("media:isMigrated"), {name, school});
    if (publishedOnly && useCloudinary) {
      const published = await client.query(makeFunctionReference<"query">("media:isPublished"), {name, school});
      if (!published) throw new HttpError(404, "Image not found.");
    }
    const width = responsiveUploadWidths.find((value) => String(value) === requestedWidth);
    const url = useCloudinary
      ? `https://res.cloudinary.com/${cloudinaryConfig()}/image/upload/${width ? `c_limit,w_${width}/q_auto/` : ""}${cloudId(school, name)}.webp`
      : await client.query(makeFunctionReference<"query">("media:url"), {name, school});
    if (!url) throw new HttpError(404, "Image not found.");
    const response = await fetch(url, {signal: AbortSignal.timeout(15000)});
    if (response.status === 404) throw new HttpError(404, "Image not found.");
    if (!response.ok) throw new HttpError(503, "Image temporarily unavailable.");
    return new Uint8Array(await response.arrayBuffer());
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

export async function cloudinaryMediaList() {
  return (await authenticatedClient()).query(makeFunctionReference<"query">("media:list"), {school: await schoolId()});
}

export async function removeCloudinaryImage(name: string) {
  if (!/^(?:c-)?[a-f0-9-]{36}\.webp$/.test(name)) throw new HttpError(422, "Choose an uploaded Cloudinary image.");
  cloudinaryConfig();
  const school = await schoolId();
  const client = await authenticatedClient();
  const removal = makeFunctionReference<"mutation">("media:deleteCloudinary");
  const args = {school, name};
  await client.mutation(removal, {...args, action: "reserve"});
  try {
    const options = { invalidate: true, timeout: 15000 };
    const result = await cloudinary.uploader.destroy(cloudId(school, name), options);
    if (result.result !== "ok" && result.result !== "not found") throw new Error();
  } catch {
    await client.mutation(removal, {...args, action: "cancel"});
    throw new HttpError(503, "Unable to delete this image from Cloudinary.");
  }
  await client.mutation(removal, {...args, action: "finish"});
}
