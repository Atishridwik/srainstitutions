import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const root = "E:/Axion/sra/sra international",
  dest = "apps/web/public/images/campus";
await fs.mkdir(dest, { recursive: true });
const manifest = [];
for (const [name, file] of [
  ["front", "front.png"],
  ["side", "side.png"],
  ["aerial", "areal.png"],
]) {
  const source = path.join(root, "campus/enhanced image", file);
  const meta = await sharp(source).metadata();
  for (const width of [480, 768, 1080, 1440, meta.width]) {
    await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(`${dest}/${name}-${width}.webp`);
  }
  manifest.push({ name, sourceWidth: meta.width, sourceHeight: meta.height });
}
await sharp(path.join(root, "LOGO.jpeg"))
  .webp({ quality: 95 })
  .toFile(`${dest}/logo.webp`);
const crops = [
  ["classroom", 4, 680, 94, 992, 466],
  ["student", 5, 640, 450, 540, 390],
  ["learning", 5, 410, 355, 235, 135],
  ["activities", 5, 690, 150, 245, 115],
  ["play", 5, 1060, 170, 225, 110],
  ["lunch", 5, 1330, 425, 230, 100],
  ["arrival", 5, 160, 620, 240, 145],
  ["home-time", 5, 1320, 675, 240, 100],
];
for (const [name, page, left, top, width, height] of crops)
  await sharp(path.join(root, "preview/desktop", `${page}.png`))
    .extract({ left, top, width, height })
    .webp({ quality: 92 })
    .toFile(`${dest}/${name}.webp`);
await fs.writeFile(
  `${dest}/manifest.json`,
  JSON.stringify({ campus: manifest, illustrativeCrops: crops }, null, 2),
);
console.log(
  "Prepared original campus images and photograph-only reference crops.",
);
