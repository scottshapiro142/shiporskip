import { getAnalyticsData, reviewers } from "@/lib/db/queries";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, ThumbsUp, Activity, BarChart3, Award } from "lucide-react";

export default async function AdminAnalyticsPage() {
  const analytics = await getAnalyticsData();

  if (!analytics) {
    notFound();
  }

  // Map reviewer IDs to names
  const reviewerMap = new Map(reviewers.map(r => [r.id, r.name]));
  const mostHelpfulReviewers = analytics.mostHelpfulReviewers.map((r: any) => ({
    ...r,
    reviewer_name: reviewerMap.get(r.reviewer_id) || r.reviewer_id,
  }));

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  return (
    <div className="space-y-6 pt-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Platform engagement and performance metrics
        </p>
      </div>

      {/* Key Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tools</CardTitle>
            <BarChart3 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analytics.tools.total_tools || 0)}</div>
            <p className="text-xs text-muted-foreground">
              +{analytics.tools.tools_last_7_days || 0} this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analytics.users.total_users || 0)}</div>
            <p className="text-xs text-muted-foreground">
              +{analytics.users.users_last_7_days || 0} this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Review Votes</CardTitle>
            <ThumbsUp className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analytics.votes.total_votes || 0)}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((analytics.votes.helpful_votes || 0) / (analytics.votes.total_votes || 1) * 100)}% helpful
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Activity</CardTitle>
            <Activity className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analytics.votes.votes_last_7_days || 0)}</div>
            <p className="text-xs text-muted-foreground">votes this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Tables */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Most Voted Tools */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="size-4" />
              Most Voted Tools
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.mostVotedTools.slice(0, 5).map((tool: any, index: number) => (
                <div key={tool.slug} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                    <div>
                      <p className="text-sm font-medium">{tool.name}</p>
                      <p className="text-xs text-muted-foreground">{tool.slug}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold">{formatNumber(tool.vote_count)} votes</span>
                </div>
              ))}
              {analytics.mostVotedTools.length === 0 && (
                <p className="text-sm text-muted-foreground">No votes yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-4" />
              Top Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.topCategories.slice(0, 5).map((cat: any, index: number) => (
                <div key={cat.category} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{cat.category}</p>
                    <p className="text-xs text-muted-foreground">{formatNumber(cat.recent_count)} new this month</p>
                  </div>
                  <span className="text-sm font-bold">{formatNumber(cat.tool_count)} tools</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Most Helpful Reviewers */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ThumbsUp className="size-4" />
              Most Helpful Reviewers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {mostHelpfulReviewers.slice(0, 6).map((reviewer: any) => (
                <div key={reviewer.reviewer_id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{reviewer.reviewer_name}</p>
                    <p className="text-xs text-muted-foreground">{formatNumber(reviewer.total_reviews)} reviews</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-ship">{Math.round(reviewer.helpful_ratio * 100)}% helpful</p>
                    <p className="text-xs text-muted-foreground">ratio</p>
                  </div>
                </div>
              ))}
              {mostHelpfulReviewers.length === 0 && (
                <p className="text-sm text-muted-foreground col-span-2">No reviewer votes yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <Card className="bg-ship/10 border-ship/20">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-semibold text-ship">Data Freshness:</span>
            {" "}Analytics are calculated in real-time from the database. Voting data
            reflects user engagement with the panel review system. Categories with
            higher tool counts may indicate trending AI market segments.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}