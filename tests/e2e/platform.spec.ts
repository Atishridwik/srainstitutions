import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createOTP } from "@better-auth/utils/otp";
import { base32 } from "@better-auth/utils/base32";
test("public content, interactions, all routes and mobile navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("main>section")).toHaveCount(10);
  await page.getByRole("button", { name: "Next campus image" }).click();
  await expect(page.locator(".campus-gallery>img")).toHaveAttribute(
    "src",
    /side/,
  );
  await page.getByRole("tab", { name: "Discovery Years" }).click();
  await expect(page.locator("#stage-detail")).toContainText("Strengthen");
  await page.getByRole("tab", { name: "Arts & Expression" }).click();
  await expect(page.locator(".activity-panel")).toContainText("Music");
  await page.getByRole("tab", { name: /Compulsory lunch service/ }).click();
  await expect(page.locator(".service-description")).toContainText(
    "separate additional charge",
  );
  await expect(page.locator("#school-day")).toContainText("3:15 PM");
  await page.getByRole("button", { name: "Academics", exact: true }).click();
  await expect(page.locator(".faq")).toContainText("CBSE");
  for (const path of [
    "/about",
    "/academics",
    "/campus",
    "/student-life",
    "/admissions",
    "/admission-enquiry",
    "/contact",
    "/faq",
    "/privacy-policy",
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  expect(errors).toEqual([]);
});
test("public enquiry is stored and then manageable in admin", async ({
  page,
  request,
}) => {
  const mobile = "9" + String(Date.now()).slice(-9);
  const campaign = "qa-" + randomUUID();
  await page.goto("/admission-enquiry?utm_source=QA&utm_campaign=" + campaign);
  await page.getByLabel("Parent’s Name").fill("Fictional QA Parent");
  await page.getByLabel("Mobile Number").fill(mobile);
  await page.getByLabel("Seeking Admission For").selectOption("3");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(1600);
  await page.getByRole("button", { name: "Register Interest" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Your enquiry has been received.",
  );
  const reference = (await page.getByRole("status").innerText()).split(
    "Reference: ",
  )[1];
  expect(reference).toBeTruthy();
  const unauth = await request.get(
    "http://localhost:3002/api/manage/enquiries",
  );
  expect(unauth.status()).toBe(401);
  const config = JSON.parse(
    await fs.readFile(".data/local-config.json", "utf8"),
  );
  await page.goto("http://localhost:3002/login");
  await page.getByLabel("Email address").fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill(config.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("http://localhost:3002/");
  await page.goto("http://localhost:3002/enquiries/" + reference);
  await expect(
    page.getByRole("heading", { name: "Fictional QA Parent" }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("Contacted");
  await expect(page.getByRole("status")).toContainText("Changes saved");
  await page.getByLabel("Add a note").fill("Fictional QA follow-up note");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.locator(".note")).toContainText(
    "Fictional QA follow-up note",
  );
  const csrf = await page.request.patch(
    "http://localhost:3002/api/manage/enquiries/" + reference,
    {
      headers: { Origin: "https://invalid.example" },
      data: { status: "Admitted" },
    },
  );
  expect(csrf.status()).toBe(403);
  const bad = await page.request.patch(
    "http://localhost:3002/api/manage/enquiries/" + reference,
    {
      headers: { Origin: "http://localhost:3002" },
      data: { role: "Super Administrator" },
    },
  );
  expect(bad.status()).toBe(422);
  await page.goto("http://localhost:3002/enquiries");
  await page
    .getByText("Source, assignment, dates and sorting", { exact: true })
    .click();
  await page.getByLabel("Lead source", { exact: true }).fill("QA");
  await page.getByLabel("Search parent, mobile or enquiry ID").fill(reference);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  const exportUrl = await page
    .getByRole("link", { name: "Export current page" })
    .getAttribute("href");
  expect(exportUrl).toContain("source=QA");
  const exported = await page.request.get("http://localhost:3002" + exportUrl);
  expect(exported.ok()).toBe(true);
  expect(await exported.text()).toContain(reference);
  await page.goto("http://localhost:3002/marketing");
  await expect(
    page.getByRole("cell", { name: campaign, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Enquiries by date (IST)" }),
  ).toBeVisible();
  const draft = {
    id: "home",
    eyebrow: "Opening Academic Year 2027–28",
    title: "Inspiring Minds.\nBuilding Futures.",
    body: "Fictional QA publication verification.",
    image: "/images/campus/front-1440.webp",
    alt: "Campus architectural visualization",
    buttonLabel: "Enquire Now",
    buttonHref: "/admission-enquiry",
  };
  const publish = await page.request.post(
    "http://localhost:3002/api/manage/website/home",
    {
      headers: { Origin: "http://localhost:3002" },
      data: { action: "publish", content: draft },
    },
  );
  expect(publish.ok()).toBe(true);
  const savedDraft = await page.request.post(
    "http://localhost:3002/api/manage/website/home",
    {
      headers: { Origin: "http://localhost:3002" },
      data: {
        action: "draft",
        content: { ...draft, title: "Private preview heading" },
      },
    },
  );
  expect(savedDraft.ok()).toBe(true);
  const previewResponse = await page.goto("http://localhost:3002/preview/home");
  expect(previewResponse?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator("h1")).toHaveText("Private preview heading");
  await expect(page.locator("main>section")).toHaveCount(10);
  await expect(
    page.getByText("Saved draft preview", { exact: true }),
  ).toBeVisible();
  expect(
    await page
      .locator(".hero")
      .evaluate(
        (element) => element.getBoundingClientRect().width === innerWidth,
      ),
  ).toBe(true);
  expect(
    await page
      .locator(".hero-image")
      .evaluate((element) => (element as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
  await page.screenshot({
    path: "docs/visual-audit/admin/full-layout-draft-preview.png",
  });
  const privatePreview = await request.get(
    "http://localhost:3002/preview/home",
    { maxRedirects: 0 },
  );
  expect(privatePreview.status()).toBe(307);
  await page.getByRole("button", { name: "Return to editor" }).click();
  await page.waitForURL("http://localhost:3002/website/home");
  const content = await request.get("/api/public/content");
  const publicContent = JSON.stringify(await content.json());
  expect(publicContent).not.toContain("Private preview heading");
  expect(publicContent).toContain("Fictional QA publication verification.");
  await page.request.post("http://localhost:3002/api/manage/website/home", {
    headers: { Origin: "http://localhost:3002" },
    data: { action: "unpublish" },
  });
  await page.request.delete(
    "http://localhost:3002/api/manage/enquiries/" + reference,
    { headers: { Origin: "http://localhost:3002" } },
  );
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/login");
});
test("invalid enquiry and missing consent fail without success", async ({
  request,
}) => {
  const result = await request.post("/api/enquiries", {
    headers: { Origin: "http://localhost:3001" },
    data: {
      parentName: "<script>",
      mobile: "123",
      classRequested: 3,
      consent: false,
      startedAt: Date.now() - 5000,
      idempotencyKey: randomUUID(),
    },
  });
  expect(result.status()).toBe(422);
  expect(await result.json()).not.toHaveProperty("reference");
});

test("staff provisioning, role enforcement, uploads and session revocation", async ({
  page,
  browser,
}) => {
  const config = JSON.parse(
    await fs.readFile(".data/local-config.json", "utf8"),
  );
  await page.goto("http://localhost:3002/login");
  await page.getByLabel("Email address").fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill(config.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("http://localhost:3002/");
  const headers = { Origin: "http://localhost:3002" };
  const password = randomUUID() + "A7!";
  const email = `viewer-${randomUUID()}@example.test`;
  const created = await page.request.post(
    "http://localhost:3002/api/manage/staff",
    {
      headers,
      data: {
        name: "Fictional QA Viewer",
        email,
        password,
        role: "Read-only Viewer",
        active: true,
      },
    },
  );
  expect(created.ok()).toBe(true);
  const id = (await created.json()).id;
  await page.goto("http://localhost:3002/staff");
  await expect(
    page
      .getByRole("cell", { name: "Fictional QA Viewer", exact: false })
      .last(),
  ).toBeVisible();
  const context = await browser.newContext();
  const viewer = await context.newPage();
  await viewer.goto("http://localhost:3002/login");
  await viewer.getByLabel("Email address").fill(email);
  await viewer.getByLabel("Password", { exact: true }).fill(password);
  await viewer.getByRole("button", { name: "Sign in", exact: true }).click();
  await viewer.waitForURL("http://localhost:3002/");
  expect(
    (
      await viewer.request.get("http://localhost:3002/api/manage/enquiries")
    ).status(),
  ).toBe(403);
  expect(
    (
      await viewer.request.post("http://localhost:3002/api/manage/staff", {
        headers,
        data: { role: "Super Administrator" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await viewer.request.post(
        "http://localhost:3002/api/auth/admin/create-user",
        {
          headers,
          data: { email: "bypass@example.test", name: "Bypass", password },
        },
      )
    ).status(),
  ).toBe(404);
  expect(
    (
      await page.request.post("http://localhost:3002/api/media", {
        headers: { ...headers, "Content-Type": "image/png" },
        data: '<svg onload="alert(1)" />',
      })
    ).status(),
  ).toBe(422);
  const upload = await page.request.post("http://localhost:3002/api/media", {
    headers: { ...headers, "Content-Type": "image/webp" },
    data: await fs.readFile("apps/web/public/images/campus/front-480.webp"),
  });
  expect(upload.ok()).toBe(true);
  expect(
    (
      await page.request.get(
        "http://localhost:3001" + (await upload.json()).path,
      )
    ).ok(),
  ).toBe(true);
  expect(
    (
      await page.request.patch("http://localhost:3002/api/manage/staff/" + id, {
        headers,
        data: { role: "Read-only Viewer", active: false },
      })
    ).ok(),
  ).toBe(true);
  expect(
    (
      await viewer.request.get("http://localhost:3002/api/manage/overview")
    ).status(),
  ).toBe(401);
  await context.close();
});

test("authenticator enrollment, recovery login and reset-token rejection", async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  const headers = { Origin: "http://localhost:3002" };
  const config = JSON.parse(
    await fs.readFile(".data/local-config.json", "utf8"),
  );
  let auth = await page.request.post(
    "http://localhost:3002/api/auth/sign-in/email",
    {
      headers,
      data: { email: "admin@example.test", password: config.password },
    },
  );
  // The preceding real-login scenarios share a test machine. Respect the
  // production limiter instead of disabling it for browser tests.
  for (let attempt = 0; auth.status() === 429 && attempt < 20; attempt++) {
    await page.waitForTimeout(3000);
    auth = await page.request.post(
      "http://localhost:3002/api/auth/sign-in/email",
      {
        headers,
        data: { email: "admin@example.test", password: config.password },
      },
    );
  }
  if (!auth.ok()) {
    const failure = await auth.json();
    throw new Error(
      `Authentication returned ${auth.status()}: ${failure.message || failure.error || "No public error message"}`,
    );
  }
  const email = `mfa-${randomUUID()}@example.test`,
    password = randomUUID() + "A7!";
  const created = await page.request.post(
    "http://localhost:3002/api/manage/staff",
    {
      headers,
      data: {
        name: "Fictional MFA Staff",
        email,
        password,
        role: "Admissions Staff",
        active: true,
      },
    },
  );
  expect(created.ok()).toBe(true);
  const id = (await created.json()).id;
  const context = await browser.newContext();
  const staff = await context.newPage();
  const signedIn = await staff.request.post(
    "http://localhost:3002/api/auth/sign-in/email",
    { headers, data: { email, password } },
  );
  expect(signedIn.ok()).toBe(true);
  await staff.goto("http://localhost:3002/account");
  await staff.getByLabel("Confirm current password").fill(password);
  await staff.getByRole("button", { name: "Set up authenticator" }).click();
  await expect(staff.getByLabel("Authenticator setup URI")).toBeVisible();
  const uri = new URL(
    await staff.getByLabel("Authenticator setup URI").inputValue(),
  );
  const recovery = (await staff.locator(".panel pre").innerText()).split(
    "\n",
  )[0];
  const code = await createOTP(
    base32.decode(uri.searchParams.get("secret")!),
  ).totp();
  await staff.getByLabel("Six-digit authenticator code").fill(code);
  await staff.getByRole("button", { name: "Verify authenticator" }).click();
  await expect(staff.getByRole("status")).toContainText(
    "Two-factor authentication verified",
  );
  await staff.getByRole("button", { name: "Sign out" }).click();
  await staff.waitForURL("**/login");
  await staff.getByLabel("Email address").fill(email);
  await staff.getByLabel("Password", { exact: true }).fill(password);
  await staff.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(staff.getByLabel("Authenticator code")).toBeVisible();
  await staff.getByRole("button", { name: "Use a recovery code" }).click();
  await staff.getByLabel("Recovery code", { exact: true }).fill(recovery);
  await staff.getByRole("button", { name: "Sign in", exact: true }).click();
  await staff.waitForURL("http://localhost:3002/");
  const bad = await staff.request.post(
    "http://localhost:3002/api/auth/reset-password",
    { headers, data: { token: "invalid-token", newPassword: password } },
  );
  expect(bad.ok()).toBe(false);
  await page.request.patch("http://localhost:3002/api/manage/staff/" + id, {
    headers,
    data: { role: "Admissions Staff", active: false },
  });
  await context.close();
});
