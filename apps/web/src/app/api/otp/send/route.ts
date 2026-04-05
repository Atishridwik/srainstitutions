import { NextRequest, NextResponse } from "next/server";
import { sendOTPEmail } from "@/lib/mailer";
import { createHmac } from "crypto";

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function signOTP(email: string, otp: string, expires: number): string {
  const secret = process.env.BETTER_AUTH_SECRET || "fallback-secret";
  const payload = `${email}:${otp}:${expires}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return Buffer.from(JSON.stringify({ email, otp, expires, sig })).toString("base64url");
}

export async function POST(req: NextRequest) {
  try {
    const { email, type } = await req.json();
    if (!email || !type) {
      return NextResponse.json({ error: "Email and type are required" }, { status: 400 });
    }

    const otp = generateOTP();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes
    const token = signOTP(email.toLowerCase(), otp, expires);

    await sendOTPEmail(email, otp, type);

    // Return signed token to client — no server memory needed
    return NextResponse.json({ success: true, token });
  } catch (error: any) {
    console.error("OTP send error:", error);
    return NextResponse.json({ error: error?.message || "Failed to send OTP" }, { status: 500 });
  }
}
