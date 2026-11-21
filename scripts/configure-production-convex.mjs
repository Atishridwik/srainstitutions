import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

const deployment = "admired-mouse-332";
const credentials = ".data/convex-production.env";
await mkdir(".data", { recursive: true });
try {
  await writeFile(credentials, [
    `BETTER_AUTH_SECRET=${randomBytes(48).toString("base64url")}`,
    `ENQUIRY_GATEWAY_SECRET=${randomBytes(48).toString("base64url")}`,
    "ALLOW_LOCAL_AUTH=false",
    "",
  ].join("\n"), { flag: "wx", mode: 0o600 });
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}

const result = spawnSync(process.execPath, [
  "node_modules/convex/bin/main.js", "env", "set", "--deployment", deployment,
  "--from-file", credentials,
], { windowsHide: true, encoding: "utf8" });
if (result.status !== 0) throw new Error("Unable to apply the production Convex environment. Check deployment access and existing environment settings.");
console.log(`Configured private authentication and gateway settings on ${deployment}.`);
