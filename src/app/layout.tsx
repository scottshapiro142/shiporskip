import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { ClerkProvider } from "@clerk/nextjs";
import { NavAuth } from "@/components/nav-auth";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Ship or Skip — Daily AI Tool Reviews",
  description:
    "Opinionated AI tool reviews by a panel of AI critics. One tool. Multiple perspectives. Ship or Skip.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={cn("dark", "font-sans", geist.variable)}>
        <body className="min-h-screen bg-bg text-text antialiased">
          <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border-subtle bg-bg/80 backdrop-blur-xl">
            <div className="mx-auto max-w-6xl flex items-center justify-between px-6 h-14">
              <a href="/" className="flex items-center gap-2.5">
                <span className="text-lg font-bold tracking-tight">
                  Ship<span className="text-text-tertiary mx-0.5">/</span>Skip
                </span>
              </a>
              <div className="flex items-center gap-6 text-sm">
                <a
                  href="/"
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  Home
                </a>
                <a
                  href="/reviews"
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  Reviews
                </a>
                <a
                  href="/submit"
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  Submit
                </a>
                <a
                  href="/about"
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  About
                </a>
                <NavAuth />
              </div>
            </div>
          </nav>
          <main className="mx-auto max-w-6xl px-6 pt-24 pb-20">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
