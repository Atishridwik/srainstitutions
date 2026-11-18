import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import path from "node:path";
const root = process.cwd();
const file = path.join(root, ".data/local-config.json");
await fs.mkdir(path.dirname(file), { recursive: true });
let config;
try {
  config = JSON.parse(await fs.readFile(file, "utf8"));
} catch {
  config = {
    secret: crypto.randomBytes(48).toString("base64"),
    password: crypto.randomBytes(24).toString("base64url"),
  };
  await fs.writeFile(file, JSON.stringify(config), { mode: 0o600 });
}
const env = {
  ...process.env,
  APP_MODE: "demo",
  DATA_BACKEND: "sql",
  ALLOW_LOCAL_DEMO: "true",
  AUTH_SECRET: config.secret,
  DEMO_DATABASE_PATH: path.join(root, ".data/sra-demo.sqlite"),
  MEDIA_LOCAL_DIRECTORY: path.join(root, ".data/media"),
  PUBLIC_SITE_URL: "http://localhost:3001",
  ADMIN_SITE_URL: "http://localhost:3002",
  ADMIN_EMAIL: "admin@example.test",
  ADMIN_NAME: "Demo Administrator",
  ADMIN_PASSWORD: config.password,
};
const action = process.argv[2];
const run = (args, cwd = root) =>
  new Promise((resolve, reject) => {
    const p = spawn(process.execPath, args, {
      cwd,
      env,
      stdio: "inherit",
      windowsHide: true,
    });
    p.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error("Command failed " + code)),
    );
  });
if (action === "init") {
  await run([
    "node_modules/tsx/dist/cli.mjs",
    "scripts/database.ts",
    "migrate",
  ]);
  await run(["node_modules/tsx/dist/cli.mjs", "scripts/database.ts", "seed"]);
  await run(["node_modules/tsx/dist/cli.mjs", "scripts/database.ts", "admin"]);
} else if (["web", "admin"].includes(action)) {
  await run(
    [
      path.join(root, "node_modules/next/dist/bin/next"),
      process.argv.includes("--production") ? "start" : "dev",
      "--port",
      action === "web" ? "3001" : "3002",
    ],
    path.join(root, "apps", action),
  );
} else if (action === "credentials") {
  console.log("Local demo only: admin@example.test");
  console.log(config.password);
} else throw new Error("Use init, web, admin or credentials.");
