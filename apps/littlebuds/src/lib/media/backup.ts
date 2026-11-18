import { mediaById } from "./catalog";
import { allowedImageTypes, maxImageBytes, validateImageUrl, type MediaOverride, type MediaVariant } from "./repository";

function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob); });
}
export async function createMediaBackup(values: MediaOverride[]) {
  const serialize = async (variant?: MediaVariant) => variant ? { ...variant, blob: undefined, data: variant.blob ? await dataUrl(variant.blob) : undefined } : undefined;
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), images: await Promise.all(values.map(async value => ({ ...value, desktop: await serialize(value.desktop), mobile: await serialize(value.mobile) }))) }, null, 2);
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("This is not a valid image backup.");
  return value as Record<string, unknown>;
}
async function parseVariant(input: unknown): Promise<MediaVariant | undefined> {
  if (input === undefined) return undefined;
  const value = object(input), position = object(value.position);
  if (typeof position.x !== "number" || typeof position.y !== "number" || !Number.isFinite(position.x) || !Number.isFinite(position.y) || position.x < 0 || position.x > 100 || position.y < 0 || position.y > 100) throw new Error("The backup contains an invalid crop position.");
  if (typeof value.width !== "number" || typeof value.height !== "number" || !Number.isFinite(value.width) || !Number.isFinite(value.height) || value.width <= 0 || value.height <= 0) throw new Error("The backup contains invalid image dimensions.");
  const result: MediaVariant = { filename: String(value.filename || "Imported image").slice(0,200), width: value.width, height: value.height, position: { x: position.x, y: position.y } };
  if (typeof value.data === "string") {
    const match = value.data.match(/^data:(image\/(?:jpeg|png|webp|avif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match || !allowedImageTypes.includes(match[1]) || match[2].length > maxImageBytes * 1.34) throw new Error("The backup contains an unsupported or oversized image.");
    const bytes = Uint8Array.from(atob(match[2]), c => c.charCodeAt(0));
    if (bytes.length > maxImageBytes) throw new Error("An imported image is larger than 10 MB.");
    result.blob = new Blob([bytes], { type: match[1] });
    const bitmap = await createImageBitmap(result.blob).catch(() => { throw new Error("An image in the backup could not be opened."); });
    result.width = bitmap.width; result.height = bitmap.height; bitmap.close();
  } else if (typeof value.url === "string") result.url = validateImageUrl(value.url);
  else throw new Error("The backup contains an image without a source.");
  if (typeof value.publicId === "string") result.publicId = value.publicId.slice(0,500);
  return result;
}
export async function parseMediaBackup(text: string): Promise<MediaOverride[]> {
  const data = object(JSON.parse(text));
  if (data.version !== 1 || !Array.isArray(data.images) || data.images.length > mediaById.size) throw new Error("Choose a version 1 SRA image backup.");
  const seen = new Set<string>();
  return Promise.all(data.images.map(async input => {
    const value = object(input);
    if (typeof value.id !== "string" || !mediaById.has(value.id) || seen.has(value.id)) throw new Error("The backup contains an unknown or duplicate image slot.");
    seen.add(value.id);
    if (typeof value.alt !== "string" || value.alt.length > 300) throw new Error("The backup contains an invalid image description.");
    return { id: value.id, alt: value.alt, desktop: await parseVariant(value.desktop), mobile: await parseVariant(value.mobile), updatedAt: new Date().toISOString() };
  }));
}
