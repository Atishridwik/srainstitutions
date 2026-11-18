import fs from "node:fs/promises";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "apps/web/public/images/campus");
const target = path.join(root, "apps/admin/public/images/campus");
await fs.mkdir(target, { recursive: true });
for (const name of await fs.readdir(source)) {
  if (name.endsWith(".webp"))
    await fs.copyFile(path.join(source, name), path.join(target, name));
}
console.log(
  "Synchronized optimized campus assets for protected draft previews.",
);
