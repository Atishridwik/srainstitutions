import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";

function verifyToken(token: string, email: string, otp: string): { valid: boolean; error?: string } {
  try {
    const secret = process.env.BETTER_AUTH_SECRET || "fallback-secret";
    const decoded = JSON.parse(Buffer.from(token, "base64url").toString());

    if (decoded.email !== email.toLowerCase()) {
      return { valid: false, error: "Email mismatch" };
    }
    if (Date.now() > decoded.expires) {
      return { valid: false, error: "OTP has expired. Please request a new one." };
    }
    if (decoded.otp !== otp.trim()) {
      return { valid: false, error: "Invalid OTP. Please try again." };
    }

    // Verify signature
    const payload = `${decoded.email}:${decoded.otp}:${decoded.expires}`;
    const expectedSig = createHmac("sha256", secret).update(payload).digest("hex");
    if (decoded.sig !== expectedSig) {
      return { valid: false, error: "Invalid token" };
    }

    return { valid: true };
  } catch {
    return { valid: false, error: "Invalid token format" };
  }
}

export async function POST(req: NextRequest) {
  try {
    const { email, otp, token } = await req.json();

    if (!email || !otp || !token) {
      return NextResponse.json({ error: "Email, OTP and token are required" }, { status: 400 });
    }

    const result = verifyToken(token, email, otp);
    if (!result.valid) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
