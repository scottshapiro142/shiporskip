import { getTools, getAllVoteCounts } from "@/lib/db/queries";
import { ToolViews } from "@/components/tool-views";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Force dynamic rendering to fetch fresh data on each request
export const dynamic = 'force-dynamic';

export default async function AllToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [tools, voteCounts] = await Promise.all([getTools(), getAllVoteCounts()]);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">
          {category ? category : "All Reviews"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {category
            ? `${tools.filter((t) => t.category === category).length} tools in ${category}`
            : `Every AI tool we've reviewed — ${tools.length} and counting.`}
        </p>
      </div>

      <ToolViews tools={tools} initialCategory={category ?? null} voteCounts={voteCounts} />
    </div>
  );
}
