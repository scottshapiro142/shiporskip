"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn as authSignIn } from "@/lib/auth";
import { AuthError } from "next-auth";

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function signIn(formData: FormData) {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validation = signInSchema.safeParse(data);

  if (!validation.success) {
    redirect(`/sign-in?error=${encodeURIComponent(validation.error.issues[0].message)}`);
  }

  const { email, password } = validation.data;

  try {
    // Server-side signIn throws on failure, redirects on success
    await authSignIn("credentials", {
      email,
      password,
      redirectTo: "/",
    });
  } catch (error: any) {
    // next-auth v5 throws NEXT_REDIRECT on successful redirect — rethrow it
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    // AuthError means invalid credentials
    if (error instanceof AuthError) {
      redirect(`/sign-in?error=${encodeURIComponent("Invalid email or password")}`);
    }
    console.error("Sign in error:", error);
    redirect(`/sign-in?error=${encodeURIComponent("Something went wrong. Please try again.")}`);
  }
}
