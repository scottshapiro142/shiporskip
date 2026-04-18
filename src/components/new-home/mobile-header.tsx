"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Home,
  Wrench,
  Newspaper,
  Trophy,
  MessageCircle,
  FileText,
  PlusCircle,
  Bot,
  Code,
  Palette,
  Megaphone,
  Zap
} from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tools", label: "Browse Tools", icon: Wrench },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/awards", label: "Awards", icon: Trophy },
  { href: "/ask", label: "Ask AI", icon: MessageCircle },
  { href: "/reviews", label: "Review Process", icon: FileText },
  { href: "/submit", label: "Submit Tool", icon: PlusCircle },
];

const categories = [
  { href: "/tools?cat=ai-native", label: "AI Tools", icon: Bot },
  { href: "/tools?cat=development", label: "Development", icon: Code },
  { href: "/tools?cat=design", label: "Design", icon: Palette },
  { href: "/tools?cat=marketing", label: "Marketing", icon: Megaphone },
  { href: "/tools?cat=productivity", label: "Productivity", icon: Zap },
];

interface MobileHeaderProps {
  className?: string;
}

export function MobileHeader({ className }: MobileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Sticky Header */}
      <header className={cn(
        "fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#f1f5f9]",
        "lg:hidden",
        className
      )}>
        <div className="flex items-center justify-between px-4 h-14">
          {/* Hamburger Button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="p-2 text-[#64748b] hover:text-[#ff6b6b] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-bold text-[#1a1a1a]">
              Ship<span className="text-[#64748b]">/</span>Skip
            </span>
          </Link>

          {/* Spacer for balance */}
          <div className="w-9" />
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />

          {/* Slide-out Drawer */}
          <div className="fixed inset-y-0 left-0 w-[280px] bg-white shadow-xl z-50 lg:hidden overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#f1f5f9]">
              <span className="text-lg font-bold text-[#1a1a1a]">
                Ship<span className="text-[#64748b]">/</span>Skip
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-2 text-[#64748b] hover:text-[#ff6b6b] transition-colors"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="p-4 space-y-2">
              <div className="mb-6">
                <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
                  Navigation
                </p>
                <div className="space-y-1">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b] transition-colors"
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{link.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
                  Categories
                </p>
                <div className="space-y-1">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <Link
                        key={cat.href}
                        href={cat.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b] transition-colors"
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{cat.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
