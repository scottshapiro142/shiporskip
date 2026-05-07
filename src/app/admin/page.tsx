import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getAdminStats, getPendingSubmissions, getTools, getNewsArticles } from "@/lib/db/queries";
import Link from "next/link";
import {
  Users,
  MessageSquare,
  Wrench,
  Newspaper,
  ThumbsUp,
  AlertCircle,
  Trophy,
  Video,
} from "lucide-react";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default async function AdminPage() {
  const [stats, pending, tools] = await Promise.all([
    getAdminStats(),
    getPendingSubmissions(),
    getTools(),
  ]);

  const shipCount = tools.reduce(
    (acc, t) => acc + t.reviews.filter((r) => r.verdict === "ship").length,
    0,
  );
  const totalReviews = tools.reduce((acc, t) => acc + t.reviews.length, 0);
  const shipRatio = totalReviews > 0 ? Math.round((shipCount / totalReviews) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Ship or Skip — live data overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/videos"
            className="flex items-center gap-2 text-sm bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/80 transition-colors"
          >
            <Video className="size-4" />
            Video Studio
          </Link>
          <Link
            href="/admin/hero"
            className="flex items-center gap-2 text-sm bg-foreground text-background px-4 py-2 rounded-md hover:bg-foreground/90 transition-colors"
          >
            <Trophy className="size-4" />
            Hero Admin
          </Link>
          <Link
            href="/admin/awards"
            className="flex items-center gap-2 text-sm bg-amber-500 text-background px-4 py-2 rounded-md hover:bg-amber-500/90 transition-colors"
          >
            <Trophy className="size-4" />
            Shippy Awards
          </Link>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Tools"
          value={stats.totalTools}
          subtitle={`${stats.pendingSubmissions} pending review`}
          icon={Wrench}
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
        />
        <StatCard
          title="Comments"
          value={stats.totalComments}
          icon={MessageSquare}
        />
        <StatCard
          title="Articles"
          value={stats.totalArticles}
          icon={Newspaper}
        />
      </div>

      {/* Secondary metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Submissions"
          value={stats.totalSubmissions}
          subtitle={`${stats.pendingSubmissions} pending`}
          icon={AlertCircle}
        />
        <StatCard
          title="Ship Ratio"
          value={`${shipRatio}%`}
          subtitle="Of all panel verdicts are Ship"
          icon={ThumbsUp}
        />
      </div>

      {/* Pending submissions */}
      {pending.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="size-4" />
              Pending Submissions ({pending.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pending.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-md border border-border p-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={`https://www.google.com/s2/favicons?domain=${new URL(sub.url).hostname}&sz=32`}
                      alt={sub.name}
                      className="size-6 rounded"
                    />
                    <div>
                      <p className="text-sm font-medium">{sub.name}</p>
                      <p className="text-xs text-muted-foreground">{sub.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground font-mono">
                        {sub.createdAt.toLocaleDateString()}
                      </p>
                      {sub.reason && (
                        <p className="text-[10px] text-muted-foreground max-w-xs truncate">
                          {sub.reason}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent tools */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wrench className="size-4" />
            Recent Tools ({tools.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tools.slice(0, 10).map((tool) => {
              const sc = tool.reviews.filter((r) => r.verdict === "ship").length;
              const consensus = sc > tool.reviews.length / 2 ? "ship" : "skip";
              return (
                <div key={tool.slug} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/tool/${tool.slug}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {tool.name}
                    </Link>
                    <Badge variant="secondary" className="text-[10px]">
                      {tool.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {consensus === "ship" ? (
                      <span className="text-[10px] font-bold uppercase text-ship">
                        Ship
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase text-skip">
                        Skip
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground font-mono">
                      {tool.date}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
