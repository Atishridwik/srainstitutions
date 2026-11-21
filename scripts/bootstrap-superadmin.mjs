import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const deployment = "admired-mouse-332";
const username = process.argv[2]?.trim().toLowerCase();
if (!username || !/^[a-z0-9][a-z0-9_]{2,29}$/.test(username)) {
  throw new Error("Supply a new production username with 3–30 characters.");
}

await mkdir(".data", { recursive: true });
const file = `.data/${deployment}-owner-${username}.json`;
const generated = { username, password: randomBytes(24).toString("base64url") };
try {
  await writeFile(file, JSON.stringify(generated, null, 2), { flag: "wx", mode: 0o600 });
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}
const account = JSON.parse(await readFile(file, "utf8"));
if (account.username !== username || typeof account.password !== "string") {
  throw new Error("Invalid local credential file.");
}

const site = `https://${deployment}.convex.site`;
const origin = "https://superadmin.srainstitutions.in";
async function auth(path, data) {
  return fetch(`${site}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000),
  });
}
const signUp = await auth("sign-up/email", { ...account, email: `${username}@accounts.invalid`, name: username });
// A retry may find the account from an earlier partial run. Prove ownership first.
if (!signUp.ok && !(await auth("sign-in/username", account)).ok) {
  throw new Error("The account could not be created or verified with the locally generated credential.");
}

await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ["node_modules/convex/bin/main.js", "run", "--deployment", deployment, "access:bootstrap", JSON.stringify({ username })], { windowsHide: true, stdio: ["ignore", "ignore", "ignore"] });
  child.on("error", reject);
  child.on("exit", (code) => code === 0 ? resolve() : reject(new Error("Convex did not grant the initial owner role. Check the authenticated deployment or use the existing Super Admin.")));
});
console.log(`Created the first production Super Admin. The generated credential is in ${file}.`);
