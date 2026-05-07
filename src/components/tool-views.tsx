"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useBookmarks, BookmarkButton } from "@/components/bookmarks";
import {
  ExternalLink,
  LayoutGrid,
  List,
  Table2,
  ArrowRight,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
} from "lucide-react";
import Link from "next/link";
import { getReviewerAvatar } from "@/lib/utils-tools";
import { ToolIcon } from "@/components/tool-icon";
import { getReviewScore } from "@/lib/data";

interface ReviewData {
  reviewer: { id: string; name: string; avatar: string; role: string };
  verdict: "ship" | "skip";
  score?: number;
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
type SortField = "name" | "date" | "category" | "verdict";
type SortDir = "asc" | "desc";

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
  return {
    shipCount,
    skipCount,
    consensus: shipCount > skipCount ? ("ship" as const) : ("skip" as const),
  };
}

function isJustAdded(dateStr: string): boolean {
  const toolDate = new Date(dateStr + "T00:00:00");
  const now = new Date();
  const diffMs = now.getTime() - toolDate.getTime();
  return diffMs >= 0 && diffMs < 48 * 60 * 60 * 1000;
}

function JustAddedBadge() {
  return (
    <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-1.5 py-0.5 rounded">
      Just Added
    </span>
  );
}

function getCategories(tools: ToolData[]): string[] {
  return [...new Set(tools.map((t) => t.category))].sort();
}

// --- Grid View ---
function GridView({ tools, bookmarks, voteCounts }: { tools: ToolData[]; bookmarks: ReturnType<typeof useBookmarks>; voteCounts: VoteCounts }) {
  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
      {tools.map((tool, idx) => {
        const { shipCount, skipCount, consensus } = getConsensus(tool);
        const community = voteCounts[tool.slug];
        const communityShip = community?.shipCount ?? 0;
        const communitySkip = community?.skipCount ?? 0;
        const communityTotal = communityShip + communitySkip;
        return (
          <Link
            key={tool.slug}
            href={`/tool/${tool.slug}`}
            className="group rounded-lg border border-border bg-card p-4 hover:border-border/80 hover:bg-card/80 transition-all flex flex-col"
          >
            {/* Top row: icon + name + verdict */}
            <div className="flex items-start gap-3 mb-2">
              <ToolIcon
                url={tool.url}
                name={tool.name}
                size={64}
                className="size-9 rounded-lg bg-muted shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm text-card-foreground group-hover:text-foreground transition-colors truncate">
                  {tool.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">
                    {tool.category}
                  </span>
                  <span className="text-[9px] text-muted-foreground/60 font-mono">
                    Reviewed {tool.date}
                  </span>
                </div>
              </div>
              {consensus === "ship" ? (
                <span className="text-[10px] font-bold uppercase text-ship bg-ship-bg border border-ship/20 px-2 py-0.5 rounded shrink-0">
                  Ship
                </span>
              ) : (
                <span className="text-[10px] font-bold uppercase text-skip bg-skip-bg border border-skip/20 px-2 py-0.5 rounded shrink-0">
                  Skip
                </span>
              )}
            </div>

            {/* Tagline */}
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1 mb-3">
              {tool.tagline}
            </p>

            {/* Panel verdicts — each panelist with name + verdict */}
            <div className="pt-3 border-t border-border space-y-2">
              <div className="flex items-center" style={{ gap: "30px" }}>
                {tool.reviews.map((r) => (
                  <div key={r.reviewer.id} className="flex items-center gap-1" title={r.reviewer.name}>
                    <img
                      src={getReviewerAvatar(r.reviewer.avatar, 32)}
                      alt={r.reviewer.name}
                      className="size-5 rounded-full bg-muted shrink-0"
                    />
                    {r.verdict === "ship" ? (
                      <span className="text-[9px] font-bold uppercase text-ship">{getReviewScore(r)}/100</span>
                    ) : (
                      <span className="text-[9px] font-bold uppercase text-skip">{getReviewScore(r)}/100</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Community votes + bookmark */}
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                {communityTotal > 0 ? (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">Community</span>
                    <span className="text-[10px] font-mono">
                      <span className="text-ship">{communityShip}</span>
                      <span className="text-muted-foreground mx-0.5">/</span>
                      <span className="text-skip">{communitySkip}</span>
                    </span>
                    <div className="flex h-1 rounded-full overflow-hidden bg-muted w-12">
                      <div className="bg-ship" style={{ width: `${Math.round((communityShip / communityTotal) * 100)}%` }} />
                      <div className="bg-skip" style={{ width: `${Math.round((communitySkip / communityTotal) * 100)}%` }} />
                    </div>
                  </div>
                ) : (
                  <span className="text-[10px] text-muted-foreground/50">No community votes yet</span>
                )}
                <div className="flex items-center gap-2">
                  {isJustAdded(tool.date) && <JustAddedBadge />}
                  <BookmarkButton
                    tool={{ slug: tool.slug, name: tool.name, url: tool.url, category: tool.category }}
                    bookmarks={bookmarks}
                  />
                </div>
              </div>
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
                <ToolIcon
                  url={tool.url}
                  name={tool.name}
                  size={64}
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
                    <Link href={`/tools?category=${encodeURIComponent(tool.category)}`} className="relative z-10">
                      <Badge variant="secondary" className="text-xs hover:bg-muted">
                        {tool.category}
                      </Badge>
                    </Link>
                    {isJustAdded(tool.date) && <JustAddedBadge />}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {tool.tagline}
                  </p>
                  <div className="flex items-center gap-4 mt-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      {tool.reviews.map((r) => (
                        <div key={r.reviewer.id} className="flex items-center gap-1">
                          <img
                            src={getReviewerAvatar(r.reviewer.avatar, 48)}
                            alt={r.reviewer.name}
                            className="size-5 rounded-full bg-muted"
                          />
                          <span className="text-[10px] text-muted-foreground">{(r.reviewer?.name || "").replace("The ", "")}</span>
                          {r.verdict === "ship" ? (
                            <span className="text-[9px] font-bold uppercase text-ship">{getReviewScore(r)}/100</span>
                          ) : (
                            <span className="text-[9px] font-bold uppercase text-skip">{getReviewScore(r)}/100</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      Reviewed {tool.date}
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

// --- Sortable Table Header ---
function SortableHeader({
  label,
  field,
  currentSort,
  currentDir,
  onSort,
  className,
}: {
  label: string;
  field: SortField;
  currentSort: SortField;
  currentDir: SortDir;
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const isActive = currentSort === field;
  return (
    <th
      className={`px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider cursor-pointer select-none hover:text-foreground transition-colors ${className ?? ""}`}
      onClick={() => onSort(field)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {isActive ? (
          currentDir === "asc" ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : (
          <ArrowUpDown className="size-3 opacity-40" />
        )}
      </span>
    </th>
  );
}

// --- Table View ---
function TableView({
  tools,
  sortField,
  sortDir,
  onSort,
}: {
  tools: ToolData[];
  sortField: SortField;
  sortDir: SortDir;
  onSort: (field: SortField) => void;
}) {
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-card">
            <SortableHeader
              label="Tool"
              field="name"
              currentSort={sortField}
              currentDir={sortDir}
              onSort={onSort}
              className="text-left"
            />
            <SortableHeader
              label="Category"
              field="category"
              currentSort={sortField}
              currentDir={sortDir}
              onSort={onSort}
              className="text-left hidden md:table-cell"
            />
            <th className="text-left px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
              Pricing
            </th>
            <SortableHeader
              label="Verdict"
              field="verdict"
              currentSort={sortField}
              currentDir={sortDir}
              onSort={onSort}
              className="text-center"
            />
            <th className="text-center px-4 py-2.5 text-xs font-mono text-muted-foreground uppercase tracking-wider hidden md:table-cell">
              Panel
            </th>
            <SortableHeader
              label="Date"
              field="date"
              currentSort={sortField}
              currentDir={sortDir}
              onSort={onSort}
              className="text-right hidden lg:table-cell"
            />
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
                    <ToolIcon
                      url={tool.url}
                      name={tool.name}
                      size={32}
                      className="size-5 rounded shrink-0"
                    />
                    <div>
                      <span className="font-medium">{tool.name}</span>
                      {isJustAdded(tool.date) && <span className="ml-2 align-middle"><JustAddedBadge /></span>}
                      <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                        {tool.tagline}
                      </p>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <Link href={`/tools?category=${encodeURIComponent(tool.category)}`}>
                    <Badge variant="secondary" className="text-[10px] hover:bg-muted">
                      {tool.category}
                    </Badge>
                  </Link>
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
                  <span className="text-xs font-mono">
                    <span className="text-ship">{shipCount}</span>
                    <span className="text-muted-foreground mx-1">/</span>
                    <span className="text-skip">{skipCount}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-xs text-muted-foreground font-mono hidden lg:table-cell">
                  Reviewed {tool.date}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export type VoteCounts = Record<string, { shipCount: number; skipCount: number }>;

// --- Main Component ---
export function ToolViews({
  tools,
  showMore = false,
  initialCategory,
  hideFilters = false,
  voteCounts = {},
}: {
  tools: ToolData[];
  showMore?: boolean;
  initialCategory?: string | null;
  hideFilters?: boolean;
  voteCounts?: VoteCounts;
}) {
  const [view, setView] = useState<ViewMode>("grid");
  const bookmarksCtx = useBookmarks();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(initialCategory ?? null);
  const [verdictFilter, setVerdictFilter] = useState<"ship" | "skip" | null>(null);
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const categories = useMemo(() => getCategories(tools), [tools]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "name" || field === "category" ? "asc" : "desc");
    }
  };

  const filtered = useMemo(() => {
    let result = tools;

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.tagline.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      );
    }

    // Category filter
    if (categoryFilter) {
      result = result.filter((t) => t.category === categoryFilter);
    }

    // Verdict filter
    if (verdictFilter) {
      result = result.filter((t) => getConsensus(t).consensus === verdictFilter);
    }

    // Sort
    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "date":
          cmp = a.date.localeCompare(b.date);
          break;
        case "category":
          cmp = a.category.localeCompare(b.category);
          break;
        case "verdict": {
          const av = getConsensus(a).consensus;
          const bv = getConsensus(b).consensus;
          cmp = av.localeCompare(bv);
          break;
        }
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [tools, search, categoryFilter, verdictFilter, sortField, sortDir]);

  const hasFilters = search || categoryFilter || verdictFilter;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
          {showMore ? "Latest Reviews" : "All Reviews"} ({filtered.length})
        </h2>
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          {([
            { mode: "grid" as const, icon: LayoutGrid, label: "Grid" },
            { mode: "list" as const, icon: List, label: "List" },
            { mode: "table" as const, icon: Table2, label: "Table" },
          ] as const).map(({ mode, icon: Icon, label }) => (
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

      {/* Search + Filters */}
      {!hideFilters && <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none z-10" />
          <Input
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 text-sm"
            style={{ paddingLeft: "2.25rem" }}
          />
        </div>

        {/* Category filter */}
        <select
          value={categoryFilter ?? ""}
          onChange={(e) => setCategoryFilter(e.target.value || null)}
          className="h-8 rounded-md border border-border bg-background px-2.5 text-xs text-foreground cursor-pointer"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Verdict filter */}
        <div className="flex items-center rounded-md border border-border p-0.5 ml-auto">
          {([
            { value: null, label: "All" },
            { value: "ship" as const, label: "Ship" },
            { value: "skip" as const, label: "Skip" },
          ]).map(({ value, label }) => {
            const isActive = verdictFilter === value;
            return (
              <button
                key={label}
                onClick={() => setVerdictFilter(value)}
                className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider transition-colors ${
                  isActive
                    ? value === "ship"
                      ? "bg-ship-bg text-ship"
                      : value === "skip"
                        ? "bg-skip-bg text-skip"
                        : "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <button
            onClick={() => {
              setSearch("");
              setCategoryFilter(null);
              setVerdictFilter(null);
            }}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-3" />
            Clear
          </button>
        )}
      </div>}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No tools match your filters.
          </p>
        </div>
      ) : (
        <div className={view !== "grid" ? "max-h-[600px] overflow-y-auto rounded-lg" : ""}>
          {view === "grid" && <GridView tools={filtered} bookmarks={bookmarksCtx} voteCounts={voteCounts} />}
          {view === "list" && <ListView tools={filtered} />}
          {view === "table" && (
            <TableView
              tools={filtered}
              sortField={sortField}
              sortDir={sortDir}
              onSort={handleSort}
            />
          )}
        </div>
      )}

      {showMore && (
        <div className="mt-6 text-right">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            View all reviews
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
