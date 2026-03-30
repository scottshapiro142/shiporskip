/** Get a favicon/logo URL for any domain */
export function getToolIcon(url: string, size = 32): string {
  const domain = url.replace(/^https?:\/\//, "").split("/")[0];
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=${size}`;
}

/** Generate a DiceBear Adventurer avatar URL */
export function getReviewerAvatar(seed: string, size = 64): string {
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}&size=${size}`;
}
