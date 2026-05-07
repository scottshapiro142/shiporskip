import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  const { email } = await request.json();

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const normalized = email.trim().toLowerCase();

  // Check if already on waitlist
  const existing = await db
    .select({ id: schema.newsletterWaitlist.id })
    .from(schema.newsletterWaitlist)
    .where(eq(schema.newsletterWaitlist.email, normalized))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json({ error: "Already on the waitlist" }, { status: 409 });
  }

  await db.insert(schema.newsletterWaitlist).values({ email: normalized });

  return NextResponse.json({ success: true });
}
