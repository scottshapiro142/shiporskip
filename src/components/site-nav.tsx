"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NavAuth } from "@/components/nav-auth";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "AI Tools & Apps" },
  { href: "/news", label: "News" },
  { href: "/awards", label: "Awards" },
  { href: "/ask", label: "Ask AI" },
  { href: "/reviews", label: "Review Process" },
  { href: "/submit", label: "Submit" },
];

export function SiteNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-6 h-14">
        {/* Left side: Hamburger on mobile, nothing on desktop */}
        <div className="hide-above-800 flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* Logo - always visible */}
        <a href="/" className="flex items-center gap-2.5">
          <span className="text-lg font-bold tracking-tight">
            Ship<span className="text-muted-foreground mx-0.5">/</span>Skip
          </span>
        </a>

        {/* Right side: Desktop nav on large screens, ThemeToggle + NavAuth on mobile */}
        <div className="flex items-center gap-6 text-sm">
          {/* Desktop navigation links - hidden on mobile */}
          <div className="hide-below-800 flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* ThemeToggle and NavAuth - always visible */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NavAuth />
          </div>
        </div>
      </div>

      {/* Mobile Menu - hidden on >= 800px */}
      {mobileMenuOpen && (
        <div className="hide-above-800 border-t border-border bg-background">
          <div className="px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
