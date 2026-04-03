import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    message: "API is working",
    convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL,
    convexSiteUrl: process.env.NEXT_PUBLIC_CONVEX_SITE_URL,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  });
}
