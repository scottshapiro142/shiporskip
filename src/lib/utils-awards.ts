import type { Tool } from "./data";

export function isShippyAwardWinner(tool: Tool): boolean {
  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const skipCount = tool.reviews.filter((r) => r.verdict === "skip").length;
  return shipCount > skipCount;
}

export function getAwardYear(tool: Tool): number {
  return parseInt(tool.date.split("-")[0]);
}

export function getAwardBadgeUrl(slug: string): string {
  return `/api/og/award/${slug}`;
}
