import { getTools } from "./queries";
import { reviewers } from "../data";
import type { Tool } from "../data";

/** Get Monday of the week for a given date string */
function getWeekStart(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().slice(0, 10);
}

/** Hero stats for the dashboard */
export async function getDashboardStats() {
  const tools = await getTools();
  const total = tools.length;
  let shipped = 0;
  let skipped = 0;
  let splitCount = 0;

  for (const t of tools) {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    const skips = t.reviews.length - ships;
    if (ships > skips) shipped++;
    else skipped++;
    // Split = exactly half ship, half skip (e.g. 3-4 or 4-3 with 1 diff, or true 50/50)
    if (Math.abs(ships - skips) <= 1 && t.reviews.length >= 4) splitCount++;
  }

  const shipRate = total > 0 ? Math.round((shipped / total) * 100) : 0;
  const skipRate = total > 0 ? Math.round((skipped / total) * 100) : 0;
  const splitRate = total > 0 ? Math.round((splitCount / total) * 100) : 0;

  return { total, shipped, skipped, shipRate, skipRate, splitRate, panelSize: reviewers.length };
}

/** Weekly ship rate for line chart */
export async function getWeeklyShipRate() {
  const tools = await getTools();
  const weekMap = new Map<string, { ships: number; total: number }>();

  for (const t of tools) {
    const week = getWeekStart(t.date);
    const entry = weekMap.get(week) || { ships: 0, total: 0 };
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    entry.total++;
    if (ships > t.reviews.length / 2) entry.ships++;
    weekMap.set(week, entry);
  }

  return Array.from(weekMap.entries())
    .map(([week, { ships, total }]) => ({
      week,
      shipRate: Math.round((ships / total) * 100),
      total,
      ships,
    }))
    .sort((a, b) => a.week.localeCompare(b.week));
}

/** Normalize categories for dashboard grouping */
const DASHBOARD_CATS: Record<string, string> = {
  "Developer Tools": "Developer Tools",
  "Dev Tools": "Developer Tools",
  "Coding Tools": "Developer Tools",
  "Code Generation": "Developer Tools",
  "AI Coding Agents": "Developer Tools",
  "Developer Productivity": "Developer Tools",
  "Web Development": "Developer Tools",
  "AI Agents": "AI Agents",
  "Agents": "AI Agents",
  "Agent/Automation": "AI Agents",
  "Agent Frameworks": "AI Agents",
  "Browser Automation": "AI Agents",
  "Automation": "AI Agents",
  "AI Models": "AI Models",
  "Open Source Models": "AI Models",
  "Foundation Models": "AI Models",
  "Language Models": "AI Models",
  "Local AI": "AI Models",
  "Productivity": "Productivity",
  "AI Productivity": "Productivity",
  "Business Tools": "Productivity",
  "Design & Creative": "Design & Creative",
  "Creative Tools": "Design & Creative",
  "Design Tools": "Design & Creative",
  "Image Generation": "Design & Creative",
  "Infrastructure": "Infrastructure",
  "AI Infrastructure": "Infrastructure",
  "Security": "Security",
  "AI Security": "Security",
  "Marketing": "Marketing",
  "Marketing & SEO": "Marketing",
  "Sales": "Marketing",
  "Research": "Research",
  "AI Research": "Research",
  "AI Search": "Research",
};

function normCat(cat: string): string {
  return DASHBOARD_CATS[cat] || "Other";
}

/** Weekly reviews by category for stacked area chart */
export async function getWeeklyCategoryBreakdown() {
  const tools = await getTools();
  const weekCatMap = new Map<string, Map<string, number>>();
  const allCats = new Set<string>();

  for (const t of tools) {
    const week = getWeekStart(t.date);
    const cat = normCat(t.category);
    allCats.add(cat);
    if (!weekCatMap.has(week)) weekCatMap.set(week, new Map());
    const catMap = weekCatMap.get(week)!;
    catMap.set(cat, (catMap.get(cat) || 0) + 1);
  }

  const categories = Array.from(allCats).sort();
  const data = Array.from(weekCatMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, catMap]) => {
      const row: Record<string, string | number> = { week };
      for (const cat of categories) row[cat] = catMap.get(cat) || 0;
      return row;
    });

  return { data, categories };
}

/** Panelist ship rate by category for heatmap */
export async function getPanelistCategoryHeatmap() {
  const tools = await getTools();
  const grid: Record<string, Record<string, { ships: number; total: number }>> = {};

  const topCats = new Map<string, number>();
  for (const t of tools) {
    const cat = normCat(t.category);
    topCats.set(cat, (topCats.get(cat) || 0) + 1);
  }
  const categories = Array.from(topCats.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([c]) => c);

  for (const cat of categories) {
    grid[cat] = {};
    for (const r of reviewers) {
      grid[cat][r.id] = { ships: 0, total: 0 };
    }
  }

  for (const t of tools) {
    const cat = normCat(t.category);
    if (!categories.includes(cat)) continue;
    for (const review of t.reviews) {
      const cell = grid[cat]?.[review.reviewer.id];
      if (cell) {
        cell.total++;
        if (review.verdict === "ship") cell.ships++;
      }
    }
  }

  return { grid, categories, reviewerIds: reviewers.map((r) => ({ id: r.id, name: r.name.replace("The ", "") })) };
}

/** Most controversial reviews (closest splits) */
export async function getControversialReviews() {
  const tools = await getTools();
  return tools
    .map((t) => {
      const ships = t.reviews.filter((r) => r.verdict === "ship").length;
      const skips = t.reviews.length - ships;
      return {
        slug: t.slug,
        name: t.name,
        category: t.category,
        ships,
        skips,
        diff: Math.abs(ships - skips),
        reviews: t.reviews,
      };
    })
    .filter((t) => t.diff <= 1 && t.reviews.length >= 4)
    .sort((a, b) => a.diff - b.diff || b.reviews.length - a.reviews.length)
    .slice(0, 20);
}

/** Unanimous verdicts (all ship or all skip) */
export async function getUnanimousVerdicts() {
  const tools = await getTools();

  const allShips: { slug: string; name: string; category: string; date: string }[] = [];
  const allSkips: { slug: string; name: string; category: string; date: string }[] = [];

  for (const t of tools) {
    if (t.reviews.length < 4) continue;
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    if (ships === t.reviews.length) allShips.push({ slug: t.slug, name: t.name, category: t.category, date: t.date });
    else if (ships === 0) allSkips.push({ slug: t.slug, name: t.name, category: t.category, date: t.date });
  }

  return { allShips, allSkips };
}

/** Monthly Ship Index — average panel score across all reviews that month */
export async function getShipIndex() {
  const tools = await getTools();
  const monthMap = new Map<string, { totalScore: number; count: number }>();

  for (const t of tools) {
    const month = t.date.slice(0, 7); // YYYY-MM
    const entry = monthMap.get(month) || { totalScore: 0, count: 0 };
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    // Score: percentage of ships
    const score = (ships / t.reviews.length) * 100;
    entry.totalScore += score;
    entry.count++;
    monthMap.set(month, entry);
  }

  return Array.from(monthMap.entries())
    .map(([month, { totalScore, count }]) => ({
      month,
      index: Math.round(totalScore / count),
      tools: count,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}
