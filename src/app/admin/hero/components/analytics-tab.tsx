'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getLiveHeroConfig,
  getHeroAnalyticsSummary,
  getHeroAnalyticsByVariant,
} from '../actions';
import {
  BarChart3,
  Eye,
  MousePointerClick,
  TrendingUp,
  Users,
  Calendar,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface VariantMetrics {
  variantType: string;
  views: number;
  clicks: number;
  carouselNavs: number;
  totalEvents: number;
  ctr: number;
}

interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  totalCarouselNavs: number;
  uniqueSessions: number;
  ctr: number;
  topVariant: string | null;
}

type TimeRange = 7 | 30 | 90;

export function AnalyticsTab() {
  const [timeRange, setTimeRange] = useState<TimeRange>(30);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [variantMetrics, setVariantMetrics] = useState<VariantMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [configId, setConfigId] = useState<string | null>(null);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);

        // Get live configuration
        const liveConfig = await getLiveHeroConfig();
        setConfigId(liveConfig.id);

        // Load analytics data
        const [summaryData, variantsData] = await Promise.all([
          getHeroAnalyticsSummary(liveConfig.id, timeRange),
          getHeroAnalyticsByVariant(liveConfig.id, timeRange),
        ]);

        setSummary(summaryData);
        setVariantMetrics(variantsData.sort((a, b) => b.ctr - a.ctr));
      } catch (error) {
        console.error('Failed to load analytics:', error);
        // Set empty state if no live config or no data
        setSummary({
          totalViews: 0,
          totalClicks: 0,
          totalCarouselNavs: 0,
          uniqueSessions: 0,
          ctr: 0,
          topVariant: null,
        });
        setVariantMetrics([]);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, [timeRange]);

  function formatNumber(num: number): string {
    return new Intl.NumberFormat('en-US').format(num);
  }

  function formatPercentage(num: number): string {
    return `${num.toFixed(2)}%`;
  }

  function getVariantBadge(variantType: string) {
    switch (variantType) {
      case 'auto':
        return <Badge className="bg-blue-500">Auto</Badge>;
      case 'static':
        return <Badge variant="secondary">Static</Badge>;
      case 'minimal':
        return <Badge variant="outline">Minimal</Badge>;
      default:
        return <Badge variant="secondary">{variantType}</Badge>;
    }
  }

  function getRankBadge(rank: number) {
    if (rank === 0) {
      return <Badge className="bg-yellow-500">🥇 Best</Badge>;
    } else if (rank === 1) {
      return <Badge className="bg-gray-400">🥈 2nd</Badge>;
    } else if (rank === 2) {
      return <Badge className="bg-orange-400">🥉 3rd</Badge>;
    }
    return <Badge variant="outline">#{rank + 1}</Badge>;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
                <p className="mt-4 text-sm text-muted-foreground">Loading analytics...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasData = summary && (summary.totalViews > 0 || variantMetrics.length > 0);

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Track performance and engagement metrics
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={timeRange === 7 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(7)}
          >
            7 days
          </Button>
          <Button
            variant={timeRange === 30 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(30)}
          >
            30 days
          </Button>
          <Button
            variant={timeRange === 90 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(90)}
          >
            90 days
          </Button>
        </div>
      </div>

      {!hasData ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <BarChart3 className="mx-auto size-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No analytics data yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Analytics will appear once users start interacting with the hero section.
              </p>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Calendar className="size-4" />
                <span>Tracking events: views, clicks, carousel navigation</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <Eye className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(summary!.totalViews)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatNumber(summary!.uniqueSessions)} unique sessions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
                <MousePointerClick className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(summary!.totalClicks)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  CTA button clicks
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">CTR</CardTitle>
                <TrendingUp className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPercentage(summary!.ctr)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Click-through rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Carousel Navs</CardTitle>
                <Users className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(summary!.totalCarouselNavs)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Slide interactions
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Top Variant */}
          {summary!.topVariant && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top Performing Variant</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {getVariantBadge(summary!.topVariant!)}
                  <div className="text-sm text-muted-foreground">
                    Best click-through rate in the last {timeRange} days
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Variant Performance Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Variant Performance</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Ranked by click-through rate (CTR)
              </p>
            </CardHeader>
            <CardContent>
              {variantMetrics.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No variant data available for the selected time range
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Variant</TableHead>
                      <TableHead className="text-right">Views</TableHead>
                      <TableHead className="text-right">Clicks</TableHead>
                      <TableHead className="text-right">Carousel Navs</TableHead>
                      <TableHead className="text-right">CTR</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variantMetrics.map((variant, index) => (
                      <TableRow key={variant.variantType}>
                        <TableCell>
                          {getRankBadge(index)}
                        </TableCell>
                        <TableCell>
                          {getVariantBadge(variant.variantType)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatNumber(variant.views)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(variant.clicks)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(variant.carouselNavs)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`font-semibold ${
                            variant.ctr >= 5 ? 'text-green-600' :
                            variant.ctr >= 2 ? 'text-yellow-600' :
                            'text-muted-foreground'
                          }`}>
                            {formatPercentage(variant.ctr)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Key Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="size-2 rounded-full bg-blue-500 mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">User Engagement</p>
                    <p className="text-xs text-muted-foreground">
                      {summary!.totalViews > 0
                        ? `Users viewed the hero section ${formatNumber(summary!.totalViews)} times with ${formatNumber(summary!.uniqueSessions)} unique sessions.`
                        : 'No views recorded yet.'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="size-2 rounded-full bg-green-500 mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Conversion Performance</p>
                    <p className="text-xs text-muted-foreground">
                      {summary!.ctr > 2
                        ? `Strong CTR of ${formatPercentage(summary!.ctr)}. Users are engaging well with the CTA buttons.`
                        : summary!.ctr > 0
                        ? `CTR of ${formatPercentage(summary!.ctr)}. Consider testing different CTAs to improve conversion.`
                        : 'No clicks recorded yet.'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="size-2 rounded-full bg-purple-500 mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Carousel Interaction</p>
                    <p className="text-xs text-muted-foreground">
                      {summary!.totalCarouselNavs > 0
                        ? `${formatNumber(summary!.totalCarouselNavs)} carousel navigations show users are exploring multiple slides.`
                        : 'No carousel navigation recorded yet.'}
                    </p>
                  </div>
                </div>
                {variantMetrics.length > 1 && (
                  <div className="flex items-start gap-3">
                    <div className="size-2 rounded-full bg-yellow-500 mt-2" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">A/B Test Insights</p>
                      <p className="text-xs text-muted-foreground">
                        {variantMetrics.length > 1
                          ? `Testing ${variantMetrics.length} variants. ${summary!.topVariant} variant performing best.`
                          : 'Not enough data to compare variants.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
