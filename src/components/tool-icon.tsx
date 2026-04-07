"use client";

import { useState } from "react";
import { getToolIcon } from "@/lib/utils-tools";

export function ToolIcon({
  url,
  name,
  size = 32,
  className,
}: {
  url: string | undefined;
  name: string;
  size?: number;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);
  const letter = (name || "?").charAt(0).toUpperCase();
  const fallback = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(letter)}&size=${size * 2}&backgroundColor=27272a&textColor=a1a1aa`;
  const src = errored ? fallback : getToolIcon(url, size);
  return (
    <img
      src={src}
      alt={name}
      className={className}
      onError={() => setErrored(true)}
    />
  );
}
