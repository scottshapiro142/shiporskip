"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

const signUpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function signUp(formData: FormData) {
  const data = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validation = signUpSchema.safeParse(data);

  if (!validation.success) {
    redirect(`/sign-up?error=${encodeURIComponent(validation.error.issues[0].message)}`);
  }

  const { name, email, password } = validation.data;

  try {
    // Check if user already exists
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);

    if (existing.length > 0) {
      redirect(`/sign-up?error=${encodeURIComponent("An account with this email already exists")}`);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    await db.insert(schema.users).values({
      name,
      email,
      password: hashedPassword,
      role: "user",
      status: "active",
    });

    redirect("/sign-in?registered=true");
  } catch (error: any) {
    // Don't catch redirect errors
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("Sign up error:", error);
    redirect(`/sign-up?error=${encodeURIComponent("Something went wrong. Please try again.")}`);
  }
}
