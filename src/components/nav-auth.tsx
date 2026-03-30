"use client";

import { useUser, SignInButton, UserButton } from "@clerk/nextjs";

export function NavAuth() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) return null;

  if (isSignedIn) {
    return (
      <UserButton
        appearance={{
          elements: {
            avatarBox: "size-7",
          },
        }}
      />
    );
  }

  return (
    <SignInButton mode="modal">
      <button className="text-text-secondary hover:text-text transition-colors cursor-pointer">
        Sign in
      </button>
    </SignInButton>
  );
}
