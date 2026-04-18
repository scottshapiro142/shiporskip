import { Rocket, XCircle } from "lucide-react";

interface VerdictBadgeProps {
  shipCount: number;
  skipCount: number;
  variant?: "default" | "compact" | "inline";
}

export function VerdictBadge({
  shipCount,
  skipCount,
  variant = "default",
}: VerdictBadgeProps) {
  if (variant === "inline") {
    return (
      <span className="text-sm text-muted-foreground">
        <span className="text-ship font-bold">{shipCount} ship</span>
        {" · "}
        <span className="text-skip font-bold">{skipCount} skip</span>
      </span>
    );
  }

  const showSlash = variant === "default";

  return (
    <div className="flex items-center gap-2 text-xs font-mono">
      <Rocket className="size-3.5 text-ship" />
      <span className="text-ship font-bold text-base">{shipCount}</span>
      {showSlash && (
        <span className="text-muted-foreground/30 text-lg">/</span>
      )}
      <XCircle className="size-3.5 text-skip" />
      <span className="text-skip font-bold text-base">{skipCount}</span>
    </div>
  );
}
