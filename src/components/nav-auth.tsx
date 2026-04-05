"use client";

import { useUser, SignInButton, UserButton } from "@clerk/nextjs";
import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";

export function NavAuth() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();

  if (!isLoaded) return null;

  if (isSignedIn) {
    return (
      <UserButton
        appearance={{
          elements: {
            avatarBox: "size-7",
          },
        }}
      >
        <UserButton.MenuItems>
          <UserButton.Action
            label="My Bookmarks"
            labelIcon={<Bookmark className="size-4" />}
            onClick={() => router.push("/bookmarks")}
          />
        </UserButton.MenuItems>
      </UserButton>
    );
  }

  return (
    <SignInButton mode="modal">
      <button className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
        Sign in
      </button>
    </SignInButton>
  );
}
