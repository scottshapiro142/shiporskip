import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getNewsArticles, getToolIcon } from "@/lib/db/queries";
import Link from "next/link";
import { Search } from "lucide-react";
import { NewsList } from "./news-list";

// Force dynamic rendering to fetch fresh data on each request
export const dynamic = 'force-dynamic';

export default async function AllNewsPage() {
  const articles = await getNewsArticles();

  return (
    <div className="space-y-6 pt-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All News</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {articles.length} articles covering the latest in AI
        </p>
      </div>

      <NewsList articles={articles} />
    </div>
  );
}
