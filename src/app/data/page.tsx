import {
  getDashboardStats,
  getWeeklyShipRate,
  getWeeklyCategoryBreakdown,
  getPanelistCategoryHeatmap,
  getControversialReviews,
  getUnanimousVerdicts,
  getShipIndex,
} from "@/lib/db/dashboard-queries";
import {
  ShipRateChart,
  CategoryMomentumChart,
  PanelistHeatmap,
  ControversialList,
  HallOfFameShame,
  ShipIndexChart,
} from "./charts";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Tools Data Dashboard — Ship or Skip",
  description:
    "The most comprehensive dataset on AI tooling. Ship rates, category trends, panelist disagreements, and the Ship Index — updated daily.",
};

export default async function DataPage() {
  const [stats, weeklyRate, categoryBreakdown, heatmap, controversial, unanimous, shipIndex] =
    await Promise.all([
      getDashboardStats(),
      getWeeklyShipRate(),
      getWeeklyCategoryBreakdown(),
      getPanelistCategoryHeatmap(),
      getControversialReviews(),
      getUnanimousVerdicts(),
      getShipIndex(),
    ]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Hero */}
      <section>
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          Data Dashboard
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          The State of AI Tools
        </h1>
        <p className="mt-2 text-[15px] text-gray-500 max-w-2xl leading-relaxed">
          {stats.total.toLocaleString()} tools reviewed by a panel of {stats.panelSize} critics.
          Structured data on every verdict, updated daily.
        </p>
      </section>

      {/* Hero Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Tools Reviewed", value: stats.total.toLocaleString() },
          { label: "Shipped", value: `${stats.shipRate}%` },
          { label: "Skipped", value: `${stats.skipRate}%` },
          { label: "Critics", value: stats.panelSize.toString() },
          { label: "Panel Splits", value: `${stats.splitRate}%` },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mt-1">{s.label}</p>
          </div>
        ))}
      </section>

      {/* 1. Ship Rate Over Time */}
      <ShipRateChart data={weeklyRate} />

      {/* 2. Category Momentum */}
      <CategoryMomentumChart data={categoryBreakdown.data} categories={categoryBreakdown.categories} />

      {/* 3. Panelist Heatmap */}
      <PanelistHeatmap
        grid={heatmap.grid}
        categories={heatmap.categories}
        reviewerIds={heatmap.reviewerIds}
      />

      {/* 4 + 5 side by side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 4. Controversial Reviews */}
        <ControversialList tools={controversial} />

        {/* 6. Ship Index */}
        <ShipIndexChart data={shipIndex} />
      </div>

      {/* 5. Hall of Fame / Shame */}
      <HallOfFameShame allShips={unanimous.allShips} allSkips={unanimous.allSkips} />

      {/* Footer note */}
      <p className="text-center text-xs text-gray-400 pb-4">
        Data updates daily. All verdicts are from the Ship or Skip review panel.
      </p>
    </div>
  );
}
