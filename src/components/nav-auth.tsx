"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Bookmark, User, LogOut, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { isAdmin } from "@/lib/actions/user";

export function NavAuth() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [isUserAdmin, setIsUserAdmin] = useState(false);

  // Sync user to database and check admin status when session changes
  useEffect(() => {
    if (session?.user) {
      // Sync user to database (non-blocking)
      fetch('/api/auth/sync-user', { method: 'POST' }).catch(console.error);

      // Check if user is admin
      isAdmin().then(setIsUserAdmin).catch(() => setIsUserAdmin(false));
    } else {
      setIsUserAdmin(false);
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="size-7 rounded-full bg-muted animate-pulse" />
    );
  }

  if (session?.user) {
    return (
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="size-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-medium">
            {session.user.email?.[0].toUpperCase() || session.user.name?.[0].toUpperCase()}
          </span>
        </button>

        {open && (
          <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-border bg-card shadow-lg z-50">
            <div className="p-2">
              <Link
                href="/bookmarks"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
              >
                <Bookmark className="size-4" />
                My Bookmarks
              </Link>
              {isUserAdmin && (
                <>
                  <Link
                    href="/admin/awards"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
                  >
                    <Shield className="size-4" />
                    Admin
                  </Link>
                  <Link
                    href="/admin/hero"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
                  >
                    <Shield className="size-4" />
                    Hero Admin
                  </Link>
                </>
              )}
              <button
                onClick={() => {
                  signOut();
                  setOpen(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
              >
                <LogOut className="size-4" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href="/sign-in"
      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      Sign in
    </Link>
  );
}
