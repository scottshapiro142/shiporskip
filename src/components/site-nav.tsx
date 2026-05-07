"use client";

import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, LogOut, Bookmark, Settings, User } from "lucide-react";
import Link from "next/link";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "AI Tools & Apps" },
  { href: "/news", label: "News" },
  { href: "/awards", label: "Awards" },
  { href: "/data", label: "Data" },
  { href: "/reviews", label: "About" },
  { href: "/submit", label: "Submit" },
];

function AvatarMenu() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const initial = (session?.user?.name || session?.user?.email || "U").charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="size-9 rounded-full bg-[#eeeefe] text-[#5558e3] font-bold text-sm flex items-center justify-center hover:ring-2 hover:ring-[#6366f1]/20 transition-all"
      >
        {session?.user?.image ? (
          <img src={session.user.image} alt="" className="size-9 rounded-full" />
        ) : (
          initial
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-200 bg-white shadow-lg py-2 animate-fade-in z-50">
          {/* User info */}
          <div className="px-4 py-2.5 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900 truncate">{session?.user?.name || "User"}</p>
            <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <Link
              href="/bookmarks"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#6366f1] transition-colors"
            >
              <Bookmark className="size-4 text-gray-400" />
              Bookmarks
            </Link>
            <Link
              href="/submit"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#6366f1] transition-colors"
            >
              <Settings className="size-4 text-gray-400" />
              Submit a Tool
            </Link>
          </div>

          {/* Sign out */}
          <div className="border-t border-gray-100 pt-1">
            <button
              onClick={() => { setOpen(false); signOut({ callbackUrl: "/" }); }}
              className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="size-4 text-gray-400" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteNav() {
  const { status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-[1200px] flex items-center justify-between px-6 h-16">
        {/* Mobile hamburger */}
        <div className="hide-above-800 flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-500 hover:text-[#6366f1] transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-gray-900">
            Ship <span className="text-[#6c5ce7]">or</span> Skip
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hide-below-800 flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-gray-500 hover:text-[#6366f1] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth: Sign In button or Avatar menu */}
        {status === "authenticated" ? (
          <AvatarMenu />
        ) : (
          <Link
            href="/sign-in"
            className="rounded-full bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white px-5 py-2 text-sm font-medium transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="hide-above-800 border-t border-gray-200 bg-white">
          <div className="px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-gray-500 hover:text-[#6366f1] transition-colors py-2"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
