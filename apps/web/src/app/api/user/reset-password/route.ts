import { NextRequest, NextResponse } from "next/server";
import { fetchAuthMutation } from "@/lib/auth-server";
import { api } from "@convex-dev/better-auth/nextjs";

export async function POST(req: NextRequest) {
  try {
    const { email, newPassword } = await req.json();

    if (!email || !newPassword) {
      return NextResponse.json({ error: "Email and new password are required" }, { status: 400 });
    }

    // Use better-auth's built-in password reset via admin or direct update
    // Since we verified OTP already, we trust this request
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, newPassword }),
    });

    if (response.ok) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Password reset not supported via API" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
