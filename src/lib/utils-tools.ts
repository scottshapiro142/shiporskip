/** Get a favicon/logo URL for any domain */
export function getToolIcon(url: string | undefined, size = 32): string {
  if (!url) return getFallbackIcon("?", size);
  const domain = url.replace(/^https?:\/\//, "").split("/")[0];
  // icon.horse handles more domains and returns apple-touch-icons when available
  return `https://icon.horse/icon/${domain}`;
}

/** Get a DiceBear initials fallback icon */
export function getFallbackIcon(letter: string, size = 32): string {
  const seed = letter.charAt(0).toUpperCase();
  return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seed)}&size=${size}&backgroundColor=27272a&textColor=a1a1aa`;
}

/** Generate a DiceBear Adventurer avatar URL */
export function getReviewerAvatar(seed: string, size = 64): string {
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}&size=${size}`;
}
