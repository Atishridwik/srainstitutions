import nodemailer from "nodemailer";
import { Resend } from "resend";

const FROM_DOMAIN = "noreply@srainstitutions.in";
const FROM_NAME = "SRA Little Buds Academy";
const FROM = `${FROM_NAME} <${FROM_DOMAIN}>`;

function buildHtml(otp: string, type: string) {
  const heading = type === "signup"
    ? "Welcome! Please verify your email."
    : type === "forgot"
    ? "Your password reset code:"
    : "Your one-time login code:";

  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fdf8f0;border-radius:24px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#ea580c,#f97316);padding:32px;text-align:center;">
        <h1 style="color:white;margin:0;font-size:24px;font-weight:900;">${FROM_NAME}</h1>
        <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Success Through Endeavour</p>
      </div>
      <div style="padding:40px 32px;text-align:center;">
        <p style="color:#374151;font-size:16px;margin:0 0 8px;">${heading}</p>
        <div style="background:white;border:2px dashed #f97316;border-radius:16px;padding:24px;margin:24px 0;">
          <div style="font-size:48px;font-weight:900;letter-spacing:12px;color:#ea580c;">${otp}</div>
        </div>
        <p style="color:#6b7280;font-size:13px;margin:0;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
      </div>
      <div style="background:#f3f4f6;padding:20px;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">© ${new Date().getFullYear()} ${FROM_NAME} · Sulur, Tamil Nadu</p>
      </div>
    </div>`;
}

// ── 1. Resend ──
async function sendViaResend(to: string, subject: string, html: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY not set");
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({ from: FROM, to, subject, html });
  if (error) throw new Error(`Resend error: ${error.message}`);
}

// ── 2. Brevo ──
async function sendViaBrevo(to: string, subject: string, html: string): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey || apiKey === "your_brevo_api_key_here") throw new Error("BREVO_API_KEY not set");
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({
      sender: { name: FROM_NAME, email: FROM_DOMAIN },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Brevo error: ${err}`);
  }
}

// ── 3. SMTP ──
async function sendViaSMTP(to: string, subject: string, html: string): Promise<void> {
  const user = process.env.SMTP_USER;
  const pass = (process.env.SMTP_PASS || "").replace(/\s/g, "");
  if (!user || !pass) throw new Error("SMTP credentials not set");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user, pass },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${FROM_NAME}" <${user}>`,
    to,
    subject,
    html,
  });
}

// ── Main export: Resend → Brevo → SMTP ──
export async function sendOTPEmail(to: string, otp: string, type: string): Promise<void> {
  const subject = type === "signup"
    ? "Verify your email – SRA Little Buds Academy"
    : type === "forgot"
    ? "Reset your password – SRA Little Buds Academy"
    : "Your login OTP – SRA Little Buds Academy";

  const html = buildHtml(otp, type);
  const errors: string[] = [];

  // Try Resend first
  try {
    await sendViaResend(to, subject, html);
    console.log("✅ Email sent via Resend");
    return;
  } catch (e: any) {
    console.warn("⚠️ Resend failed:", e.message);
    errors.push(`Resend: ${e.message}`);
  }

  // Try Brevo second
  try {
    await sendViaBrevo(to, subject, html);
    console.log("✅ Email sent via Brevo");
    return;
  } catch (e: any) {
    console.warn("⚠️ Brevo failed:", e.message);
    errors.push(`Brevo: ${e.message}`);
  }

  // Fall back to SMTP
  try {
    await sendViaSMTP(to, subject, html);
    console.log("✅ Email sent via SMTP");
    return;
  } catch (e: any) {
    console.warn("⚠️ SMTP failed:", e.message);
    errors.push(`SMTP: ${e.message}`);
  }

  throw new Error(`All email providers failed:\n${errors.join("\n")}`);
}
