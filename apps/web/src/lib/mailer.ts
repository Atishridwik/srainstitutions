import nodemailer from "nodemailer";

const FROM_NAME = "SRA Little Buds Academy";
const SMTP_FROM_ADDRESS = "slittlebudsacademy@gmail.com";

function buildHtml(otp: string, type: string): string {
  const heading =
    type === "signup" ? "Welcome! Please verify your email." :
    type === "forgot"  ? "Your password reset code:" :
    "Your one-time login code:";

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
        <p style="color:#6b7280;font-size:13px;margin:0;">
          This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.
        </p>
      </div>
      <div style="background:#f3f4f6;padding:20px;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">
          © ${new Date().getFullYear()} ${FROM_NAME} · Sulur, Tamil Nadu
        </p>
      </div>
    </div>`;
}

// ── Try Resend (if key is available) ──
async function tryResend(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.length < 20) return false;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from: `${FROM_NAME} <noreply@srainstitutions.in>`,
      to, subject, html,
    });
    if (error) throw new Error(error.message);
    console.log("✅ Email sent via Resend");
    return true;
  } catch (e: any) {
    console.warn("⚠️ Resend failed:", e.message);
    return false;
  }
}

// ── Try Brevo (if key is available) ──
async function tryBrevo(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key || key === "your_brevo_api_key_here" || key.length < 20) return false;
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": key },
      body: JSON.stringify({
        sender: { name: FROM_NAME, email: "noreply@srainstitutions.in" },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    });
    if (!res.ok) throw new Error(await res.text());
    console.log("✅ Email sent via Brevo");
    return true;
  } catch (e: any) {
    console.warn("⚠️ Brevo failed:", e.message);
    return false;
  }
}

// ── SMTP (always available as final fallback) ──
async function sendViaSMTP(to: string, subject: string, html: string): Promise<void> {
  const user = process.env.SMTP_USER || SMTP_FROM_ADDRESS;
  const pass = (process.env.SMTP_PASS || "").replace(/\s/g, "");
  if (!pass) throw new Error("SMTP_PASS not configured");

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"${FROM_NAME}" <${user}>`,
    to, subject, html,
  });
  console.log("✅ Email sent via SMTP");
}

// ── Main: Resend → Brevo → SMTP ──
export async function sendOTPEmail(to: string, otp: string, type: string): Promise<void> {
  const subject =
    type === "signup" ? "Verify your email – SRA Little Buds Academy" :
    type === "forgot"  ? "Reset your password – SRA Little Buds Academy" :
    "Your login OTP – SRA Little Buds Academy";

  const html = buildHtml(otp, type);

  if (await tryResend(to, subject, html)) return;
  if (await tryBrevo(to, subject, html)) return;
  await sendViaSMTP(to, subject, html);
}
