/**
 * Email Test — All Scenarios
 * Usage: node apps/web/test-email.js your@email.com
 */

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env.local") });
const nodemailer = require("nodemailer");

const to = process.argv[2];
if (!to) { console.error("Usage: node apps/web/test-email.js your@email.com"); process.exit(1); }

const FROM_NAME = "SRA Little Buds Academy";
const FROM_DOMAIN = "noreply@srainstitutions.in";
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = (process.env.SMTP_PASS || "").replace(/\s/g, "");
const RESEND_KEY = process.env.RESEND_API_KEY;
const BREVO_KEY = process.env.BREVO_API_KEY;

const html = (scenario, provider) => `
<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#fdf8f0;border-radius:16px;border:2px solid #f97316;">
  <h2 style="color:#ea580c;margin:0 0 8px;">✅ ${provider}</h2>
  <p style="margin:4px 0;"><b>Scenario:</b> ${scenario}</p>
  <p style="margin:4px 0;"><b>To:</b> ${to}</p>
  <p style="margin:4px 0;color:#6b7280;font-size:12px;">SRA Little Buds Academy · Test Email</p>
</div>`;

// ── Providers ──
async function resend(subject, scenario) {
  if (!RESEND_KEY) throw new Error("RESEND_API_KEY not set");
  const { Resend } = require("resend");
  const r = new Resend(RESEND_KEY);
  const { error } = await r.emails.send({ from: `${FROM_NAME} <${FROM_DOMAIN}>`, to, subject, html: html(scenario, "Resend") });
  if (error) throw new Error(error.message);
}

async function brevo(subject, scenario) {
  if (!BREVO_KEY || BREVO_KEY === "your_brevo_api_key_here") throw new Error("BREVO_API_KEY not set");
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": BREVO_KEY },
    body: JSON.stringify({ sender: { name: FROM_NAME, email: FROM_DOMAIN }, to: [{ email: to }], subject, htmlContent: html(scenario, "Brevo") }),
  });
  if (!res.ok) throw new Error(await res.text());
}

async function smtp(subject, scenario) {
  if (!SMTP_USER || !SMTP_PASS) throw new Error("SMTP credentials not set");
  const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 587, secure: false, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  await t.sendMail({ from: `"${FROM_NAME}" <${SMTP_USER}>`, to, subject, html: html(scenario, "SMTP Gmail") });
}

// ── Helpers ──
function sep(title) { console.log(`\n${"─".repeat(50)}\n${title}\n${"─".repeat(50)}`); }
async function try_(label, fn) {
  try { await fn(); console.log(`  ✅ ${label}: SENT`); return true; }
  catch (e) { console.log(`  ❌ ${label}: FAILED — ${e.message}`); return false; }
}

// ── Scenarios ──
async function scenario1() {
  sep("SCENARIO 1 — All 3 providers send independently");
  await try_("Resend", () => resend("[S1] Resend Test", "Scenario 1 — All Providers"));
  await try_("Brevo",  () => brevo("[S1] Brevo Test",  "Scenario 1 — All Providers"));
  await try_("SMTP",   () => smtp("[S1] SMTP Test",    "Scenario 1 — All Providers"));
}

async function scenario2() {
  sep("SCENARIO 2 — Resend FAILS → Brevo sends");
  const saved = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = "re_INVALID_FORCED_FAIL";
  await try_("Resend (forced fail)", () => resend("[S2] Resend (should fail)", "Scenario 2"));
  process.env.RESEND_API_KEY = saved;
  await try_("Brevo (fallback)", () => brevo("[S2] Brevo Fallback", "Scenario 2 — Resend failed, Brevo sends"));
}

async function scenario3() {
  sep("SCENARIO 3 — Resend + Brevo FAIL → SMTP sends");
  const savedR = process.env.RESEND_API_KEY;
  const savedB = process.env.BREVO_API_KEY;
  process.env.RESEND_API_KEY = "re_INVALID_FORCED_FAIL";
  process.env.BREVO_API_KEY  = "INVALID_BREVO_FORCED_FAIL";
  await try_("Resend (forced fail)", () => resend("[S3] Resend (should fail)", "Scenario 3"));
  await try_("Brevo (forced fail)",  () => brevo("[S3] Brevo (should fail)",  "Scenario 3"));
  process.env.RESEND_API_KEY = savedR;
  process.env.BREVO_API_KEY  = savedB;
  await try_("SMTP (fallback)", () => smtp("[S3] SMTP Fallback", "Scenario 3 — Resend+Brevo failed, SMTP sends"));
}

async function main() {
  console.log(`\n📧 Sending test emails to: ${to}`);
  console.log(`   Resend key : ${RESEND_KEY ? RESEND_KEY.substring(0,12)+"..." : "NOT SET"}`);
  console.log(`   Brevo key  : ${BREVO_KEY  ? BREVO_KEY.substring(0,12)+"..."  : "NOT SET"}`);
  console.log(`   SMTP user  : ${SMTP_USER  || "NOT SET"}`);

  await scenario1();
  await scenario2();
  await scenario3();

  console.log(`\n${"─".repeat(50)}`);
  console.log("✅ All scenarios done. Check your inbox.");
  console.log(`${"─".repeat(50)}\n`);
}

main().catch(console.error);
