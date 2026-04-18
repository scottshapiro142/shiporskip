"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn as authSignIn } from "@/lib/auth";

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
    const result = await authSignIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      redirect(`/sign-in?error=${encodeURIComponent("Invalid email or password")}`);
    }

    if (result?.ok) {
      redirect("/");
    }

    redirect(`/sign-in?error=${encodeURIComponent("Authentication failed")}`);
  } catch (error: any) {
    // Don't catch redirect errors
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("Sign in error:", error);
    redirect(`/sign-in?error=${encodeURIComponent("Something went wrong. Please try again.")}`);
  }
}
