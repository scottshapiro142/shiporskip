"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, LayoutGrid, List, Table2 } from "lucide-react";
import Link from "next/link";
import { getToolIcon, getReviewerAvatar } from "@/lib/utils-tools";

interface ReviewData {
  reviewer: { id: string; name: string; avatar: string; role: string };
  verdict: "ship" | "skip";
  take: string;
}

interface ToolData {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  category: string;
  date: string;
  pricing: string;
  reviews: ReviewData[];
}

type ViewMode = "grid" | "list" | "table";

function VerdictBadge({ verdict }: { verdict: "ship" | "skip" }) {
  return verdict === "ship" ? (
    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-ship">
      Ship
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-skip">
      Skip
    </span>
  );
}

function getConsensus(tool: ToolData) {
  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const skipCount = tool.reviews.filter((r) => r.verdict === "skip").length;
  return { shipCount, skipCount, consensus: shipCount > skipCount ? ("ship" as const) : ("skip" as const) };
}

// --- Grid View ---
function GridView({ tools }: { tools: ToolData[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => {
        const { shipCount, consensus } = getConsensus(tool);
        return (
          <Link
            key={tool.slug}
            href={`/tool/${tool.slug}`}
            className="group rounded-lg border border-border bg-card p-5 hover:border-border/80 hover:bg-card/80 transition-all flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={getToolIcon(tool.url, 64)}
                  alt={tool.name}
                  className="size-8 rounded-md shrink-0"
                />
                <div>
                  <h3 className="font-semibold text-sm text-card-foreground group-hover:text-foreground transition-colors">
                    {tool.name}
                  </h3>
                  <Badge variant="secondary" className="text-[10px] mt-0.5">
                    {tool.category}
                  </Badge>
                </div>
              </div>
              {consensus === "ship" ? (
                <span className="text-xs font-bold uppercase text-ship bg-ship-bg border border-ship/20 px-2 py-0.5 rounded">
                  Ship
                </span>
              ) : (
                <span className="text-xs font-bold uppercase text-skip bg-skip-bg border border-skip/20 px-2 py-0.5 rounded">
                  Skip
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1">
              {tool.tagline}
            </p>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
              <div className="flex items-center gap-1">
                {tool.reviews.map((r) => (
                  <img
                    key={r.reviewer.id}
                    src={getReviewerAvatar(r.reviewer.avatar, 32)}
                    alt={r.reviewer.name}
                    className="size-5 rounded-full bg-muted"
                  />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground font-mono">
                {shipCount}/{tool.reviews.length} ship
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

// --- List View ---
function ListView({ tools }: { tools: ToolData[] }) {
  return (
    <div className="space-y-3">
      {tools.map((tool) => {
        const { shipCount, consensus } = getConsensus(tool);
        return (
          <div
            key={tool.slug}
            className="group relative rounded-lg border border-border bg-card p-5 hover:border-border/80 hover:bg-card/80 transition-all"
          >
            <Link href={`/tool/${tool.slug}`} className="absolute inset-0 z-0">
              <span className="sr-only">View {tool.name} review</span>
            </Link>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <img
                  src={getToolIcon(tool.url, 64)}
                  alt={tool.name}
                  className="size-8 rounded-md mt-0.5 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-card-foreground group-hover:text-foreground transition-colors">
                      {tool.name}
                    </h3>
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                    <Badge variant="secondary" className="text-xs">
                      {tool.category}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {tool.tagline}
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1.5">
                      {tool.reviews.map((r) => (
                        <img
                          key={r.reviewer.id}
                          src={getReviewerAvatar(r.reviewer.avatar, 48)}
                          alt={r.reviewer.name}
                          title={`${r.reviewer.name}: ${r.verdict}`}
                          className="size-6 rounded-full bg-muted"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      {tool.date}
                    </span>
                  </div>
                </div>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-1">
                <VerdictBadge verdict={consensus} />
                <span className="text-[11px] text-muted-foreground font-mono">
                  {shipCount}/{tool.reviews.length}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- Table View ---
function TableView({ tools }: { tools: ToolData[] }) {
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-card">
            <th className="text-left px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider">
              Tool
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider hidden md:table-cell">
              Category
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
              Pricing
            </th>
            <th className="text-center px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider">
              Verdict
            </th>
            <th className="text-center px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider hidden md:table-cell">
              Panel
            </th>
            <th className="text-right px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
              Date
            </th>
          </tr>
        </thead>
        <tbody>
          {tools.map((tool) => {
            const { shipCount, skipCount, consensus } = getConsensus(tool);
            return (
              <tr
                key={tool.slug}
                className="border-b border-border last:border-0 hover:bg-card/80 transition-colors"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/tool/${tool.slug}`}
                    className="flex items-center gap-2.5 hover:text-foreground transition-colors"
                  >
                    <img
                      src={getToolIcon(tool.url, 32)}
                      alt={tool.name}
                      className="size-5 rounded shrink-0"
                    />
                    <div>
                      <span className="font-medium">{tool.name}</span>
                      <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                        {tool.tagline}
                      </p>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <Badge variant="secondary" className="text-[10px]">
                    {tool.category}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">
                  {tool.pricing.split(" / ")[0]}
                </td>
                <td className="px-4 py-3 text-center">
                  {consensus === "ship" ? (
                    <span className="text-xs font-bold uppercase text-ship bg-ship-bg border border-ship/20 px-2 py-0.5 rounded">
                      Ship
                    </span>
                  ) : (
                    <span className="text-xs font-bold uppercase text-skip bg-skip-bg border border-skip/20 px-2 py-0.5 rounded">
                      Skip
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center hidden md:table-cell">
                  <span className="text-xs text-muted-foreground font-mono">
                    {shipCount}
                    <span className="text-ship mx-0.5">S</span>
                    {skipCount}
                    <span className="text-skip mx-0.5">K</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-xs text-muted-foreground font-mono hidden lg:table-cell">
                  {tool.date}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// --- Main Component ---
export function ToolViews({ tools }: { tools: ToolData[] }) {
  const [view, setView] = useState<ViewMode>("grid");

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
          Latest Reviews ({tools.length})
        </h2>
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          {([
            { mode: "grid" as const, icon: LayoutGrid, label: "Grid" },
            { mode: "list" as const, icon: List, label: "List" },
            { mode: "table" as const, icon: Table2, label: "Table" },
          ]).map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              onClick={() => setView(mode)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors ${
                view === mode
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={label}
            >
              <Icon className="size-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {view === "grid" && <GridView tools={tools} />}
      {view === "list" && <ListView tools={tools} />}
      {view === "table" && <TableView tools={tools} />}
    </section>
  );
}
