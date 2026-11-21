import { readFile, writeFile } from "node:fs/promises";

const deployment = "admired-mouse-332";
const urls = {
  CONVEX_URL: `https://${deployment}.convex.cloud`,
  CONVEX_SITE_URL: `https://${deployment}.convex.site`,
};

const files = [".env.local", ...["portal", "web", "admin", "littlebuds"].map((app) => `apps/${app}/.env.local`)];
for (const file of files) {
  const original = await readFile(file, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  const overrides = file === ".env.local"
    ? { CONVEX_DEPLOYMENT: `prod:${deployment}`, ...urls }
    : { DATA_BACKEND: "convex", ...urls };
  const lines = original.split(/\r?\n/).filter((line) => {
    const name = line.match(/^\s*([A-Z_]+)\s*=/)?.[1];
    return !name || !Object.hasOwn(overrides, name) && !["NEXT_PUBLIC_CONVEX_URL", "ENQUIRY_GATEWAY_SECRET"].includes(name);
  });
  await writeFile(file, `${lines.join("\n").trimEnd()}\n${Object.entries(overrides).map(([key, value]) => `${key}=${value}`).join("\n")}\n`.trimStart(), { mode: 0o600 });
}
console.log(`Updated the five local environment files to ${deployment}. The production write secret remains on the server.`);
