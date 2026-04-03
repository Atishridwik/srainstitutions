import { NextRequest, NextResponse } from "next/server";
import { fetchAuthMutation } from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, name, email, dateOfBirth, phone, address } = body;

    // Save additional user data to Convex
    await fetchAuthMutation("users:createUserProfile", {
      userId,
      name,
      email,
      dateOfBirth,
      phone,
      address,
    });

    // Send to Brevo
    if (process.env.BREVO_API_KEY) {
      await fetch("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": process.env.BREVO_API_KEY,
        },
        body: JSON.stringify({
          email,
          attributes: {
            FIRSTNAME: name.split(" ")[0],
            LASTNAME: name.split(" ").slice(1).join(" ") || "",
            SMS: phone,
            DATE_OF_BIRTH: dateOfBirth,
            ADDRESS: address,
          },
          updateEnabled: true,
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Failed to complete registration" },
      { status: 500 }
    );
  }
}
