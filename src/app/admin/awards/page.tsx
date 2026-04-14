import { getTools } from "@/lib/db/queries";
import { db, schema } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
import { Trophy } from "lucide-react";
import { AwardsForm } from "@/components/admin/awards-form";

export const dynamic = "force-dynamic";

async function getAwards() {
  const awards = await db
    .select({
      id: schema.shippyAwards.id,
      weekStart: schema.shippyAwards.weekStart,
      year: schema.shippyAwards.year,
      toolId: schema.shippyAwards.toolId,
      displayTitle: schema.shippyAwards.displayTitle,
      panelistQuotes: schema.shippyAwards.panelistQuotes,
      featured: schema.shippyAwards.featured,
      toolSlug: schema.tools.slug,
      toolName: schema.tools.name,
      toolTagline: schema.tools.tagline,
    })
    .from(schema.shippyAwards)
    .innerJoin(schema.tools, eq(schema.shippyAwards.toolId, schema.tools.id))
    .orderBy(desc(schema.shippyAwards.weekStart));
  return awards;
}

export default async function AdminAwardsPage() {
  const tools = await getTools();
  const awards = await getAwards();

  // Get this week's Monday as default
  const today = new Date();
  const monday = new Date(today);
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);
  const defaultWeekStart = monday.toISOString().split("T")[0];
  const defaultYear = today.getFullYear();

  // Reviewers from data.ts
  const reviewers = [
    { id: "builder", name: "The Builder" },
    { id: "skeptic", name: "The Skeptic" },
    { id: "creator", name: "The Creator" },
    { id: "futurist", name: "The Futurist" },
  ];

  return (
    <div className="space-y-8 pt-[30px] pt-8">
      <div className="flex items-center gap-3 mb-[30px]">
      <div className="flex items-center gap-3">
        <Trophy className="size-6 text-amber-500" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shippy Awards</h1>
          <p className="text-sm text-muted-foreground">
            Weekly award given by panelists to the best and brightest tool
          </p>
        </div>
        </div>
      </div>

      <AwardsForm
        tools={tools}
        awards={awards}
        defaultWeekStart={defaultWeekStart}
        defaultYear={defaultYear}
        reviewers={reviewers}
      />
    </div>
  );
}
