import { Badge } from "@/components/ui/badge";
import { getNewsArticles, getToolIcon } from "@/lib/db/queries";
import Link from "next/link";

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

      <div className="space-y-3">
        {articles.map((article) => (
          <Link
            key={article.slug}
            href={`/news/${article.slug}`}
            className="group flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-card/50 transition-all duration-200"
          >
            <img
              src={getToolIcon(article.sourceUrl, 32)}
              alt={article.source}
              className="size-8 rounded-lg bg-muted shrink-0 mt-0.5"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-card-foreground group-hover:text-foreground transition-colors line-clamp-2">
                {article.title}
              </p>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {article.summary}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  {article.tag}
                </Badge>
                <span className="text-[11px] text-muted-foreground">
                  {article.source}
                </span>
                <span className="text-[11px] text-muted-foreground font-mono">
                  {article.date}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
