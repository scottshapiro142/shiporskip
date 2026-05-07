"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

interface ToolRow {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  category: string;
  date: string;
  shipCount: number;
  skipCount: number;
  hasAward: boolean;
}

function toolColor(name: string) {
  const colors = ["#6c5ce7","#e17055","#00b894","#0984e3","#d63031","#a29bfe","#fd79a8","#00cec9","#e84393","#6ab04c","#f9ca24","#7158e2"];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function ToolTile({ name }: { name: string }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  return (
    <span className="size-10 rounded-[10px] text-white font-bold flex items-center justify-center shrink-0 text-[17px]" style={{ backgroundColor: toolColor(name) }}>
      {letter}
    </span>
  );
}

function getVerdict(t: ToolRow) {
  if (t.shipCount > t.skipCount) return "Ship";
  if (t.skipCount > t.shipCount) return "Skip";
  return "Mixed";
}

/** Normalize messy categories into a canonical set */
const CANONICAL_CATS: Record<string, string> = {
  "Developer Tools": "Developer Tools",
  "Dev Tools": "Developer Tools",
  "Coding Tools": "Developer Tools",
  "Code Generation": "Developer Tools",
  "Developer Productivity": "Developer Tools",
  "Developer Security": "Developer Tools",
  "Developer Tools / Security": "Developer Tools",
  "Developer Tools / AI Agents": "Developer Tools",
  "Developer Tools / AI Infrastructure": "Developer Tools",
  "AI Coding Agents": "Developer Tools",
  "Web Development": "Developer Tools",
  "LLM Tools": "Developer Tools",
  "Productivity": "Productivity",
  "AI Productivity": "Productivity",
  "HR & Productivity": "Productivity",
  "Team Collaboration": "Productivity",
  "Travel & Productivity": "Productivity",
  "Business Tools": "Productivity",
  "Business AI": "Productivity",
  "Infrastructure": "Infrastructure",
  "AI Infrastructure": "Infrastructure",
  "AI Infrastructure / Security": "Infrastructure",
  "Local AI Infrastructure": "Infrastructure",
  "Agent Infrastructure": "Infrastructure",
  "ML Training & Infrastructure": "Infrastructure",
  "AI Assistants": "AI Assistants",
  "Chat & Assistants": "AI Assistants",
  "Personal AI": "AI Assistants",
  "Consumer AI": "AI Assistants",
  "AI Companion": "AI Assistants",
  "AI Clients": "AI Assistants",
  "AI Models": "AI Models",
  "Open Source Models": "AI Models",
  "Foundation Models": "AI Models",
  "Open-Weight Models": "AI Models",
  "AI/ML Models": "AI Models",
  "Models": "AI Models",
  "Language Models": "AI Models",
  "Local AI": "AI Models",
  "Local AI / Inference": "AI Models",
  "Local AI / Distributed Inference": "AI Models",
  "Edge AI": "AI Models",
  "Edge AI / Inference": "AI Models",
  "Edge AI / On-Device": "AI Models",
  "Multimodal AI": "AI Models",
  "Design & Creative": "Design & Creative",
  "Creative Tools": "Design & Creative",
  "Creative": "Design & Creative",
  "Creative AI": "Design & Creative",
  "AI Creative": "Design & Creative",
  "Design Tools": "Design & Creative",
  "Design": "Design & Creative",
  "Image Generation": "Design & Creative",
  "AI Agents": "AI Agents",
  "Agents": "AI Agents",
  "Agent/Automation": "AI Agents",
  "Agent & Automation": "AI Agents",
  "Agent Orchestration": "AI Agents",
  "Agent Frameworks": "AI Agents",
  "Open-Source Agents": "AI Agents",
  "Browser Automation": "AI Agents",
  "Computer Use": "AI Agents",
  "Automation": "AI Agents",
  "Data": "Data & Analytics",
  "Data & Analytics": "Data & Analytics",
  "Analytics": "Data & Analytics",
  "AI Analytics": "Data & Analytics",
  "Finance & Data": "Data & Analytics",
  "Research & Analytics": "Data & Analytics",
  "Marketing & Analytics": "Data & Analytics",
  "Security": "Security",
  "AI Security": "Security",
  "AI Safety & Governance": "Security",
  "Security & Privacy": "Security",
  "Security & Pentesting": "Security",
  "Privacy & Security": "Security",
  "Trust & Safety": "Security",
  // "Developer Security" already mapped to "Developer Tools" above
  "Audio & Voice": "Audio & Voice",
  "Voice & Audio": "Audio & Voice",
  "Voice AI": "Audio & Voice",
  "AI Voice": "Audio & Voice",
  "Voice & Audio AI": "Audio & Voice",
  "Audio / Voice AI": "Audio & Voice",
  "Audio / Voice": "Audio & Voice",
  "Audio AI": "Audio & Voice",
  "Audio & Speech": "Audio & Voice",
  "Audio & Music": "Audio & Voice",
  "Voice & Speech": "Audio & Voice",
  "Voice & Dictation": "Audio & Voice",
  "Communication": "Communication",
  "Marketing": "Marketing",
  "Marketing & SEO": "Marketing",
  "Marketing & Sales": "Marketing",
  "Marketing AI": "Marketing",
  "Marketing & Design": "Marketing",
  "Sales & Marketing": "Marketing",
  "Sales & GTM": "Marketing",
  "Sales": "Marketing",
  "Content & SEO": "Marketing",
  "Social & Content": "Marketing",
  "Social Media Tools": "Marketing",
  "Social Media AI": "Marketing",
  "Content Creation": "Marketing",
  "Search & Research": "Research",
  "Research": "Research",
  "Research Tools": "Research",
  "Research & Science": "Research",
  "Research & Writing": "Research",
  "AI Research": "Research",
  "Research & Open Source": "Research",
  "Research / Bio AI": "Research",
  "Research & Intelligence": "Research",
  "Research & Benchmarks": "Research",
  "Research & Education": "Research",
  "AI Search": "Research",
  "Education": "Education",
  "AI Education": "Education",
  "Education & Research": "Education",
  "Finance": "Finance",
  "Finance & Trading": "Finance",
  "Finance & Quant": "Finance",
  "Financial AI": "Finance",
  "AI / Finance": "Finance",
  "Video & Podcasts": "Video & Media",
  "Video & Media": "Video & Media",
  "Video Generation": "Video & Media",
  "Video": "Video & Media",
  "Video AI": "Video & Media",
  "AI Video": "Video & Media",
  "Video Tools": "Video & Media",
  "Video / Developer Tools": "Video & Media",
  "Video & Creative AI": "Video & Media",
  "Media Generation": "Video & Media",
  "Writing": "Writing",
  "E-commerce": "E-commerce",
  "Gaming": "Gaming",
  "Health": "Health",
  "Healthcare": "Health",
  "Health & Wellness": "Health",
  "No-Code": "No-Code",
  "No-Code / Low-Code": "No-Code",
  "No-Code / Website Builders": "No-Code",
  "AI Memory & Context": "Infrastructure",
  "AI Hardware": "Infrastructure",
  "Hardware": "Infrastructure",
  "Robotics & Simulation": "Infrastructure",
  "Robotics & Embodied AI": "Infrastructure",
  "Computer Vision": "AI Models",
  "AI Experiments": "AI Models",
  "Browser AI": "AI Models",
  "Browser Extension": "Productivity",
  "Mobile": "Productivity",
  "Mobile AI": "Productivity",
  "Legal AI": "Productivity",
  "Model Training": "Infrastructure",
  "Open Source": "AI Models",
};

function normalizeCategory(cat: string): string {
  return CANONICAL_CATS[cat] || cat;
}

const VERDICTS = ["All verdicts", "Ship", "Skip"];

const PAGE_SIZE = 20;

export function ToolsIndex({ tools: rawTools, initialCategory }: { tools: ToolRow[]; initialCategory: string | null }) {
  // Normalize categories
  const tools = useMemo(() => rawTools.map((t) => ({ ...t, category: normalizeCategory(t.category) })), [rawTools]);

  const [cat, setCat] = useState(initialCategory ? normalizeCategory(initialCategory) : "All");
  const [verdict, setVerdict] = useState("All verdicts");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  // Get unique normalized categories, sorted by count
  const dataCats = useMemo(() => {
    const counts = new Map<string, number>();
    tools.forEach((t) => counts.set(t.category, (counts.get(t.category) || 0) + 1));
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([c]) => c);
    return ["All", ...sorted];
  }, [tools]);

  const filtered = useMemo(() => {
    setPage(1);
    return tools.filter((t) => {
      if (cat !== "All" && t.category !== cat) return false;
      if (verdict !== "All verdicts" && getVerdict(t) !== verdict) return false;
      if (q) {
        const query = q.toLowerCase();
        if (!t.name.toLowerCase().includes(query) && !t.tagline.toLowerCase().includes(query)) return false;
      }
      return true;
    });
  }, [tools, cat, verdict, q]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      {/* Filter bar */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 mb-4">
        <div className="flex gap-2.5 items-center flex-wrap">
          <input
            type="search"
            placeholder="Search tools..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="flex-1 min-w-[200px] rounded-full border border-gray-200 bg-[#fafaff] px-4 py-2 text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1]"
          />
          <select
            value={verdict}
            onChange={(e) => setVerdict(e.target.value)}
            className="rounded-full border border-gray-200 bg-white px-3.5 py-2 text-[13px] text-gray-600 cursor-pointer focus:outline-none"
          >
            {VERDICTS.map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        <div className="flex gap-1.5 flex-wrap mt-3">
          {dataCats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-colors"
              style={{
                background: cat === c ? "#6366f1" : "#efedf5",
                color: cat === c ? "#fff" : "#6b6b78",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Column headers — desktop only */}
      <div
        className="hidden sm:grid items-center gap-4 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
        style={{ gridTemplateColumns: "48px 1.6fr 1fr 90px 100px 90px" }}
      >
        <span />
        <span>Tool</span>
        <span>Category</span>
        <span>Counts</span>
        <span>Verdict</span>
        <span className="text-right">Reviewed</span>
      </div>

      {/* Tool rows */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-sm text-gray-500">No tools match — try widening the filters.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {paginated.map((t) => {
            const v = getVerdict(t);
            return (
              <div key={t.slug}>
              {/* Desktop: grid row */}
              <Link
                href={`/tool/${t.slug}`}
                className="group hidden sm:grid items-center gap-4 px-4 py-3.5 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-md transition-all"
                style={{ gridTemplateColumns: "48px 1.6fr 1fr 90px 100px 90px" }}
              >
                <ToolTile name={t.name} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold text-gray-900 group-hover:text-[#6366f1] transition-colors truncate">
                      {t.name}
                    </span>
                    {t.hasAward && <span className="text-[13px]">&#127942;</span>}
                  </div>
                  <p className="text-[13px] text-gray-500 mt-0.5 truncate">{t.tagline}</p>
                </div>
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  {t.category}
                </span>
                <div className="flex gap-1.5">
                  <span className="text-[11px] font-semibold text-[#5558e3] bg-[#eeeefe] rounded-full px-2.5 py-0.5">
                    ▲ {t.shipCount}
                  </span>
                  <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 rounded-full px-2.5 py-0.5">
                    — {t.skipCount}
                  </span>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full text-center ${
                  v === "Ship" ? "text-[#5558e3] bg-[#eeeefe]"
                  : v === "Skip" ? "text-gray-500 bg-gray-100"
                  : "text-gray-600 bg-gray-100"
                }`}>
                  {v}
                </span>
                <span className="text-xs text-gray-400 text-right">{t.date}</span>
              </Link>
              {/* Mobile: compact card */}
              <Link
                key={`m-${t.slug}`}
                href={`/tool/${t.slug}`}
                className="group flex sm:hidden items-center gap-3 px-3 py-3 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-all"
              >
                <ToolTile name={t.name} />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-gray-900 group-hover:text-[#6366f1] truncate block">{t.name}</span>
                  <span className="text-[11px] text-gray-500">{t.category}</span>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                  v === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                }`}>{v}</span>
              </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
              .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`ellipsis-${i}`} className="px-2 py-1.5 text-sm text-gray-400">...</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`size-8 rounded-lg text-sm font-medium transition-colors ${
                      page === p
                        ? "bg-[#6366f1] text-white"
                        : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}

      <p className="text-center text-[13px] text-gray-400 mt-3">
        Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} tools
      </p>
    </div>
  );
}
