import { NextRequest, NextResponse } from "next/server";
import { sendOTPEmail } from "@/lib/mailer";
import { otpStore, generateOTP } from "@/lib/otp-store";

export async function POST(req: NextRequest) {
  try {
    const { email, type } = await req.json();

    if (!email || !type) {
      return NextResponse.json({ error: "Email and type are required" }, { status: 400 });
    }

    console.log("SMTP_USER:", process.env.SMTP_USER);
    console.log("SMTP_PASS length:", (process.env.SMTP_PASS || "").replace(/\s/g, "").length);

    const otp = generateOTP();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(email.toLowerCase(), { otp, expires, type });

    await sendOTPEmail(email, otp, type as "signup" | "login");

    return NextResponse.json({ success: true, message: "OTP sent to your email" });
  } catch (error: any) {
    console.error("OTP send error:", error);
    return NextResponse.json({ error: error?.message || "Failed to send OTP" }, { status: 500 });
  }
}
