import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import sharp from "sharp";
const config = JSON.parse(await fs.readFile(".data/local-config.json", "utf8"));
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:3001", { waitUntil: "networkidle" });
console.log(
  "Public status",
  await page.title(),
  "sections",
  await page.locator("main>section").count(),
);
await fs.mkdir("docs/visual-audit/desktop", { recursive: true });
await page.screenshot({ path: "docs/visual-audit/desktop/home.png" });
await page.goto("http://localhost:3002/login");
await page.getByLabel("Email address").fill("admin@example.test");
await page.getByLabel("Password", { exact: true }).fill(config.password);
await page.getByRole("button", { name: "Sign in", exact: true }).click();
await page.waitForURL("http://localhost:3002/", { timeout: 20000 });
console.log(
  "Admin login",
  await page.getByRole("heading", { name: "Admissions overview" }).count(),
);
await page.waitForTimeout(1000);
await fs.mkdir("docs/visual-audit/admin", { recursive: true });
await page.screenshot({ path: "docs/visual-audit/admin/desktop.png" });
console.log("Browser errors", errors);
await browser.close();
