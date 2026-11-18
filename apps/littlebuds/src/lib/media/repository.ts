import { mediaById } from "./catalog";

export type MediaVariant = {
  url?: string; blob?: Blob; filename: string; width: number; height: number;
  position: { x: number; y: number };
  // Future Cloudinary adapter can persist these identifiers alongside the URL.
  publicId?: string;
};
export type MediaOverride = { id: string; alt: string; desktop?: MediaVariant; mobile?: MediaVariant; updatedAt: string };
export interface MediaRepository {
  list(): Promise<MediaOverride[]>;
  save(value: MediaOverride): Promise<void>;
  remove(id: string): Promise<void>;
  replaceAll(values: MediaOverride[]): Promise<void>;
}

let connection: Promise<IDBDatabase> | undefined;
function database() {
  if (!connection) connection = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("Browser storage is unavailable.")); return; }
    const request = indexedDB.open("sra-image-library", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("images", { keyPath: "id" });
    request.onsuccess = () => { request.result.onversionchange = () => { request.result.close(); connection = undefined; }; resolve(request.result); };
    request.onerror = () => { connection = undefined; reject(request.error); };
    request.onblocked = () => { connection = undefined; reject(new Error("Close older admin tabs and try again.")); };
  });
  return connection;
}

async function write(action: (store: IDBObjectStore) => void) {
  const db = await database();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("images", "readwrite");
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error || new Error("Could not save images. Check your browser storage space."));
    transaction.onerror = () => reject(transaction.error);
    action(transaction.objectStore("images"));
  });
}

// Replace this adapter when connecting Convex. The UI and stable slot IDs stay the same.
export const localMediaRepository: MediaRepository = {
  async list() {
    const db = await database();
    return new Promise((resolve, reject) => {
      const request = db.transaction("images").objectStore("images").getAll();
      request.onsuccess = () => resolve((request.result as MediaOverride[]).filter(item => mediaById.has(item.id)));
      request.onerror = () => reject(request.error);
    });
  },
  save: value => write(store => { store.put(value); }),
  remove: id => write(store => { store.delete(id); }),
  replaceAll: values => write(store => { store.clear(); values.forEach(value => store.put(value)); }),
};

export const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const maxImageBytes = 10 * 1024 * 1024;

export async function imageFromFile(file: File): Promise<MediaVariant> {
  if (!allowedImageTypes.includes(file.type)) throw new Error("Choose a JPG, PNG, WebP or AVIF image.");
  if (file.size > maxImageBytes) throw new Error("Choose an image smaller than 10 MB.");
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error("This image could not be opened. Try a different file."); });
  const dimensions = { width: bitmap.width, height: bitmap.height }; bitmap.close();
  return { blob: file, filename: file.name, ...dimensions, position: { x: 50, y: 50 } };
}

export function validateImageUrl(input: string) {
  const url = new URL(input.trim());
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Use a public HTTPS image URL.");
  return url.href;
}

export async function imageFromUrl(input: string): Promise<MediaVariant> {
  const url = validateImageUrl(input);
  const image = new Image();
  image.referrerPolicy = "no-referrer";
  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => { image.src = ""; reject(new Error("The image took too long to load.")); }, 15000);
    image.onload = () => { clearTimeout(timeout); resolve(); };
    image.onerror = () => { clearTimeout(timeout); reject(new Error("This URL did not load an image. Use a direct image link.")); };
    image.src = url;
  });
  return { url, filename: new URL(url).pathname.split("/").pop() || "Linked image", width: image.naturalWidth, height: image.naturalHeight, position: { x: 50, y: 50 } };
}
