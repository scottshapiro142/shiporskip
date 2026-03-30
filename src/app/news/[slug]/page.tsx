import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getNewsArticles, getNewsArticleBySlug, getReviewerAvatar, getToolIcon } from "@/lib/db/queries";
import { Comments } from "@/components/comments";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getNewsArticleBySlug(slug);
  if (!article) notFound();

  const allArticles = await getNewsArticles();
  const related = allArticles
    .filter((a) => a.slug !== slug)
    .slice(0, 3);

  return (
    <div className="flex gap-8">
      {/* Main content */}
      <article className="flex-1 min-w-0 space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </Link>

        <header>
          <div className="flex items-center gap-2 mb-3">
            <img
              src={getToolIcon(article.sourceUrl, 32)}
              alt={article.source}
              className="size-5 rounded"
            />
            <Badge variant="outline">{article.tag}</Badge>
            <span className="text-xs text-muted-foreground">
              {article.source}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              {article.date}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight leading-tight">
            {article.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
            {article.summary}
          </p>
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-3"
          >
            Original source
            <ExternalLink className="size-3" />
          </a>
        </header>

        <Separator />

        <div className="prose prose-invert prose-sm max-w-none">
          {article.body.split("\n\n").map((paragraph, i) => (
            <p
              key={i}
              className="text-sm text-muted-foreground leading-relaxed mb-4"
            >
              {paragraph}
            </p>
          ))}
        </div>

        <Separator />

        <section>
          <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
            Panel Takes
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {article.takes.map((take) => (
              <div
                key={take.reviewer.id}
                className="rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <img
                    src={getReviewerAvatar(take.reviewer.avatar, 64)}
                    alt={take.reviewer.name}
                    className="size-8 rounded-full bg-muted"
                  />
                  <div>
                    <p className="font-medium text-xs text-card-foreground">
                      {take.reviewer.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {take.reviewer.role}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  &ldquo;{take.take}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        <Comments slug={slug} type="news" />
      </article>

      {/* Right sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 space-y-6">
          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              More News
            </h3>
            <div className="space-y-2">
              {related.map((a) => (
                <Link
                  key={a.slug}
                  href={`/news/${a.slug}`}
                  className="group block rounded-md border border-border p-3 hover:bg-muted/50 transition-colors"
                >
                  <p className="text-sm font-medium text-card-foreground group-hover:text-foreground transition-colors line-clamp-2 leading-snug">
                    {a.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0"
                    >
                      {a.tag}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {a.time || a.date}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
