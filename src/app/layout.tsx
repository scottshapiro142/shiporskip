import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { NextAuthProvider } from "@/components/providers/next-auth";
import { SiteNav } from "@/components/site-nav";
import { BookmarksSlideIn } from "@/components/bookmarks";
import { Analytics } from "@vercel/analytics/next";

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
    <NextAuthProvider>
      <html lang="en" className={cn("dark", "font-sans", geist.variable)}>
        <body className="min-h-screen bg-background text-foreground antialiased">
          <SiteNav />
          <main className="mx-auto max-w-6xl px-6 pt-14 pb-20 overflow-x-hidden">
            {children}
          </main>
          <Analytics />
        </body>
      </html>
    </NextAuthProvider>
  );
}
