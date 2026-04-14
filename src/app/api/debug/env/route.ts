import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    hasGoogleId: !!process.env.AUTH_GOOGLE_ID,
    googleIdPrefix: process.env.AUTH_GOOGLE_ID?.substring(0, 20) || "not set",
    hasGoogleSecret: !!process.env.AUTH_GOOGLE_SECRET,
    hasNextAuthUrl: !!process.env.NEXTAUTH_URL,
    nextAuthUrl: process.env.NEXTAUTH_URL || "not set",
  });
}
