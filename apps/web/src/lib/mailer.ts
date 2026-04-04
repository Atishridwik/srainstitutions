import nodemailer from "nodemailer";

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: (process.env.SMTP_PASS || "").replace(/\s/g, ""),
    },
  });
}

export async function sendOTPEmail(to: string, otp: string, type: string) {
  const transporter = createTransporter();

  const subject = type === "signup"
    ? "Verify your email – SRA Little Buds Academy"
    : type === "forgot"
    ? "Reset your password – SRA Little Buds Academy"
    : "Your login OTP – SRA Little Buds Academy";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fdf8f0;border-radius:24px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#ea580c,#f97316);padding:32px;text-align:center;">
        <h1 style="color:white;margin:0;font-size:24px;font-weight:900;">SRA Little Buds Academy</h1>
        <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Success Through Endeavour</p>
      </div>
      <div style="padding:40px 32px;text-align:center;">
        <p style="color:#374151;font-size:16px;margin:0 0 8px;">
          ${type === "signup" ? "Welcome! Please verify your email." : type === "forgot" ? "Your password reset code:" : "Your one-time login code:"}
        </p>
        <div style="background:white;border:2px dashed #f97316;border-radius:16px;padding:24px;margin:24px 0;">
          <div style="font-size:48px;font-weight:900;letter-spacing:12px;color:#ea580c;">${otp}</div>
        </div>
        <p style="color:#6b7280;font-size:13px;margin:0;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
      </div>
      <div style="background:#f3f4f6;padding:20px;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">© ${new Date().getFullYear()} SRA Little Buds Academy · Sulur, Tamil Nadu</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"SRA Little Buds Academy" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
}
