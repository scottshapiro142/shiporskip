"use client";

import { useRef, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid,
} from "recharts";
import { toPng } from "html-to-image";
import Link from "next/link";

/* ──────────────── Copy-as-image button ──────────────── */
function CopyImageButton({ targetRef }: { targetRef: React.RefObject<HTMLDivElement | null> }) {
  const handleCopy = useCallback(async () => {
    if (!targetRef.current) return;
    const dataUrl = await toPng(targetRef.current, { backgroundColor: "#fff", pixelRatio: 2 });
    const blob = await (await fetch(dataUrl)).blob();
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  }, [targetRef]);

  return (
    <button
      onClick={handleCopy}
      className="text-[10px] font-semibold text-gray-400 hover:text-[#5558e3] transition-colors uppercase tracking-wider"
    >
      Copy as image
    </button>
  );
}

/* ──────────────── 1. Ship Rate Over Time ──────────────── */
interface ShipRatePoint { week: string; shipRate: number; total: number; ships: number }

export function ShipRateChart({ data }: { data: ShipRatePoint[] }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Ship Rate Over Time</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Weekly percentage of tools that earned a Ship verdict</p>
        </div>
        <CopyImageButton targetRef={ref} />
      </div>
      <div ref={ref} className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 10, fill: "#999" }}
              tickFormatter={(v: string) => v.slice(5)}
              interval={Math.max(0, Math.floor(data.length / 8))}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#999" }}
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }}
              formatter={(value) => [`${value}%`, "Ship Rate"]}
              labelFormatter={(label) => `Week of ${label}`}
            />
            <Line type="monotone" dataKey="shipRate" stroke="#6c5ce7" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ──────────────── 2. Category Momentum ──────────────── */
const CAT_COLORS: Record<string, string> = {
  "Developer Tools": "#6c5ce7",
  "AI Agents": "#e17055",
  "AI Models": "#00b894",
  "Productivity": "#0984e3",
  "Design & Creative": "#fd79a8",
  "Infrastructure": "#a29bfe",
  "Security": "#d63031",
  "Marketing": "#f9ca24",
  "Research": "#00cec9",
  "Other": "#b2bec3",
};

export function CategoryMomentumChart({ data, categories }: { data: Record<string, string | number>[]; categories: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Category Momentum</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Reviews per week by category — which spaces are heating up</p>
        </div>
        <CopyImageButton targetRef={ref} />
      </div>
      <div ref={ref} className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 10, fill: "#999" }}
              tickFormatter={(v: string) => v.slice(5)}
              interval={Math.max(0, Math.floor(data.length / 8))}
            />
            <YAxis tick={{ fontSize: 10, fill: "#999" }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e5e5" }} />
            {categories.map((cat) => (
              <Area
                key={cat}
                type="monotone"
                dataKey={cat}
                stackId="1"
                stroke={CAT_COLORS[cat] || "#b2bec3"}
                fill={CAT_COLORS[cat] || "#b2bec3"}
                fillOpacity={0.6}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3">
        {categories.map((cat) => (
          <span key={cat} className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: CAT_COLORS[cat] || "#b2bec3" }} />
            {cat}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ──────────────── 3. Panelist Disagreement Heatmap ──────────────── */
interface HeatmapProps {
  grid: Record<string, Record<string, { ships: number; total: number }>>;
  categories: string[];
  reviewerIds: { id: string; name: string }[];
}

export function PanelistHeatmap({ grid, categories, reviewerIds }: HeatmapProps) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Panelist Ship Rate by Category</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">How often each critic ships tools in each category</p>
        </div>
        <CopyImageButton targetRef={ref} />
      </div>
      <div ref={ref} className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead>
            <tr>
              <th className="text-left text-gray-400 font-semibold uppercase tracking-wider pb-2 pr-3">Category</th>
              {reviewerIds.map((r) => (
                <th key={r.id} className="text-center text-gray-400 font-semibold uppercase tracking-wider pb-2 px-1.5 whitespace-nowrap">
                  {r.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat} className="border-t border-gray-100">
                <td className="py-2 pr-3 text-gray-700 font-medium whitespace-nowrap">{cat}</td>
                {reviewerIds.map((r) => {
                  const cell = grid[cat]?.[r.id];
                  if (!cell || cell.total === 0) {
                    return <td key={r.id} className="text-center py-2 px-1.5 text-gray-300">—</td>;
                  }
                  const rate = Math.round((cell.ships / cell.total) * 100);
                  // Color: green for high ship rate, red for low
                  const bg = rate >= 70 ? "#e8f5e9" : rate >= 50 ? "#fff8e1" : rate >= 30 ? "#fff3e0" : "#ffebee";
                  const fg = rate >= 70 ? "#2e7d32" : rate >= 50 ? "#f57f17" : rate >= 30 ? "#e65100" : "#c62828";
                  return (
                    <td key={r.id} className="text-center py-2 px-1.5">
                      <span
                        className="inline-block rounded px-2 py-0.5 font-bold tabular-nums"
                        style={{ backgroundColor: bg, color: fg }}
                      >
                        {rate}%
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ──────────────── 4. Controversial Reviews ──────────────── */
interface ControversialTool {
  slug: string;
  name: string;
  category: string;
  ships: number;
  skips: number;
}

export function ControversialList({ tools }: { tools: ControversialTool[] }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <h3 className="text-sm font-bold text-gray-900 mb-1">Most Controversial Reviews</h3>
      <p className="text-[11px] text-gray-400 mb-4">Closest panel splits — the tools that divided the critics</p>
      <div className="space-y-2">
        {tools.map((t) => (
          <Link
            key={t.slug}
            href={`/tool/${t.slug}`}
            className="flex items-center gap-3 group py-2 border-b border-gray-100 last:border-0"
          >
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-gray-900 group-hover:text-[#6366f1] transition-colors">
                {t.name}
              </span>
              <span className="text-[10px] text-gray-400 ml-2">{t.category}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-[#5558e3]">{t.ships} Ships</span>
              <span className="text-xs text-gray-300">|</span>
              <span className="text-xs font-bold text-gray-500">{t.skips} Skips</span>
            </div>
            <span className="text-[10px] text-[#6366f1] font-medium shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              Read &rarr;
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ──────────────── 5. Hall of Fame / Shame ──────────────── */
interface UnanimousTool { slug: string; name: string; category: string; date: string }

export function HallOfFameShame({ allShips, allSkips }: { allShips: UnanimousTool[]; allSkips: UnanimousTool[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Hall of Fame */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h3 className="text-sm font-bold text-gray-900 mb-1 flex items-center gap-1.5">
          Hall of Fame
        </h3>
        <p className="text-[11px] text-gray-400 mb-4">Unanimous Ships — every critic agreed</p>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {allShips.map((t) => (
            <Link key={t.slug} href={`/tool/${t.slug}`} className="flex items-center justify-between gap-2 group py-1.5">
              <span className="text-sm text-gray-900 group-hover:text-[#6366f1] font-medium transition-colors truncate">{t.name}</span>
              <span className="text-[10px] text-gray-400 shrink-0">{t.date}</span>
            </Link>
          ))}
          {allShips.length === 0 && <p className="text-xs text-gray-400">No unanimous ships yet</p>}
        </div>
      </div>
      {/* Hall of Shame */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h3 className="text-sm font-bold text-gray-900 mb-1 flex items-center gap-1.5">
          Hall of Shame
        </h3>
        <p className="text-[11px] text-gray-400 mb-4">Unanimous Skips — every critic agreed</p>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {allSkips.map((t) => (
            <Link key={t.slug} href={`/tool/${t.slug}`} className="flex items-center justify-between gap-2 group py-1.5">
              <span className="text-sm text-gray-700 group-hover:text-[#6366f1] font-medium transition-colors truncate">{t.name}</span>
              <span className="text-[10px] text-gray-400 shrink-0">{t.date}</span>
            </Link>
          ))}
          {allSkips.length === 0 && <p className="text-xs text-gray-400">No unanimous skips yet</p>}
        </div>
      </div>
    </div>
  );
}

/* ──────────────── 6. The Ship Index ──────────────── */
interface ShipIndexPoint { month: string; index: number; tools: number }

export function ShipIndexChart({ data }: { data: ShipIndexPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = data[data.length - 1];
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">The Ship Index</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Monthly market sentiment — average panel verdict across all reviews
          </p>
        </div>
        <div className="flex items-center gap-3">
          {latest && (
            <span className="text-lg font-bold text-[#6c5ce7]">{latest.index}</span>
          )}
          <CopyImageButton targetRef={ref} />
        </div>
      </div>
      <div ref={ref} className="h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 10, fill: "#999" }}
              tickFormatter={(v: string) => v.slice(5)}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#999" }}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }}
              formatter={(value) => [value, "Ship Index"]}
              labelFormatter={(label) => `${label}`}
            />
            <Area
              type="monotone"
              dataKey="index"
              stroke="#6c5ce7"
              fill="#6c5ce7"
              fillOpacity={0.1}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
