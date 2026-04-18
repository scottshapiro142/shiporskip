"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-screen w-[260px] bg-white border-r border-[#f1f5f9] flex flex-col",
      "hidden lg:flex",
      className
    )}>
      {/* Logo */}
      <div className="p-6 border-b border-[#f1f5f9]">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-[#1a1a1a]">
            Ship<span className="text-[#64748b]">/</span>Skip
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
        <div className="mb-6">
          <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
            Navigation
          </p>
          <div className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    active
                      ? "bg-[#ff6b6b] text-white"
                      : "text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b]"
                  )}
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
    </aside>
  );
}
