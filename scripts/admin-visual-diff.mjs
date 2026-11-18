import fs from "node:fs/promises";
import sharp from "sharp";
const root = "docs/visual-audit";
const report = JSON.parse(await fs.readFile(`${root}/results.json`, "utf8"));
for (const mode of ["desktop", "mobile"]) {
  const actualPath = `${root}/admin/${mode}.png`;
  const reference = `E:/Axion/sra/sra international/preview/${mode}/admin${mode === "desktop" ? "  " : " "}panel.png`;
  const meta = await sharp(reference).metadata();
  const actual = await sharp(actualPath)
    .resize(meta.width, meta.height)
    .removeAlpha()
    .raw()
    .toBuffer();
  const expected = await sharp(reference).removeAlpha().raw().toBuffer();
  const diff = Buffer.alloc(actual.length);
  let sum = 0;
  for (let i = 0; i < diff.length; i++) {
    diff[i] = Math.abs(actual[i] - expected[i]);
    sum += diff[i];
  }
  await sharp(diff, {
    raw: { width: meta.width, height: meta.height, channels: 3 },
  })
    .png()
    .toFile(`${root}/comparison/admin-${mode}-difference.png`);
  const overlay = await sharp(actualPath)
    .resize(meta.width, meta.height)
    .ensureAlpha()
    .raw()
    .toBuffer();
  for (let i = 3; i < overlay.length; i += 4) overlay[i] = 128;
  await sharp(reference)
    .composite([
      {
        input: overlay,
        raw: { width: meta.width, height: meta.height, channels: 4 },
      },
    ])
    .png()
    .toFile(`${root}/comparison/admin-${mode}-overlay.png`);
  report.comparison = report.comparison.filter(
    (r) => !(r.mode === mode && r.section === "admin"),
  );
  report.comparison.push({
    mode,
    section: "admin",
    referenceDimensions: [meta.width, meta.height],
    meanAbsoluteChannelDifference: +(sum / actual.length).toFixed(2),
    note: "Actual local records differ from reference demonstration values. Mobile raster scaled from logical viewport; original square logo preserved.",
  });
}
await fs.writeFile(`${root}/results.json`, JSON.stringify(report, null, 2));
console.log("Admin desktop and mobile overlay/difference images generated.");
