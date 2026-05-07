import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { NextAuthProvider } from "@/components/providers/next-auth";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { BookmarksSlideIn } from "@/components/bookmarks";
import { Analytics } from "@vercel/analytics/next";
import { headers } from "next/headers";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Ship or Skip — Daily AI Tool Reviews",
  description:
    "Opinionated AI tool reviews by a panel of AI critics. One tool. Multiple perspectives. Ship or Skip.",
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isVerdictsPage = pathname.startsWith("/verdicts");

  if (isVerdictsPage) {
    return (
      <html lang="en">
        <body>
          {children}
          <Analytics />
        </body>
      </html>
    );
  }

  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <NextAuthProvider>
          <SiteNav />
          <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-24 pb-0 overflow-x-hidden">
            {children}
          </main>
          <SiteFooter />
        </NextAuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
