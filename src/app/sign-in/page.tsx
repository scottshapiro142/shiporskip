import Link from "next/link";
import { redirect } from "next/navigation";

export default function SignInPage() {
  async function handleSubmit(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // For MVP: accept any credentials
    // In production, verify against hashed passwords
    if (email && password && email.includes("@")) {
      // Import auth dynamically for server action
      const { signIn } = await import("@/lib/auth");
      await signIn("credentials", {
        email,
        password,
        redirectTo: "/",
      });
    }

    redirect("/");
  }

  return (
    <div className="flex justify-center pt-12">
      <div className="w-full max-w-md p-8 rounded-lg border border-border bg-card">
        <h1 className="text-2xl font-bold text-center mb-6">Sign In</h1>

        <form action={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground"
              placeholder="•••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-md bg-foreground text-background font-medium hover:bg-foreground/90 transition-colors"
          >
            Sign In
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-foreground hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
