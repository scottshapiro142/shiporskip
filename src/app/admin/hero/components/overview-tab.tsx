'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getLiveHeroConfig,
  getHeroConfigurations,
  restorePreviousHero,
} from '../actions';
import { ArrowRight, Calendar, Clock, Sparkles, History } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface HeroItem {
  id: string;
  itemType: 'tool' | 'award';
  itemSlug: string;
  pool: 'tools' | 'awards';
  position: number;
}

interface HeroVariant {
  id: string;
  variantType: string;
  trafficPercentage: number;
}

interface HeroConfiguration {
  id: string;
  status: 'draft' | 'published' | 'scheduled' | 'archived';
  name: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  publishedAt: Date | string | null;
  scheduledFor: Date | string | null;
  createdBy: number | null;
  items?: HeroItem[];
  variants?: HeroVariant[];
}

export function OverviewTab() {
  const [liveConfig, setLiveConfig] = useState<HeroConfiguration | null>(null);
  const [recentDrafts, setRecentDrafts] = useState<HeroConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        // Load live configuration
        try {
          const live = await getLiveHeroConfig();
          setLiveConfig(live);
        } catch (error) {
          // No live config exists yet
          setLiveConfig(null);
        }

        // Load recent drafts
        const drafts = await getHeroConfigurations({
          status: 'draft',
          limit: 5,
        });
        setRecentDrafts(drafts);
      } catch (error) {
        console.error('Failed to load overview data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function getStatusBadge(status: string) {
    switch (status) {
      case 'published':
        return <Badge className="bg-green-500">Live</Badge>;
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'scheduled':
        return <Badge variant="outline">Scheduled</Badge>;
      case 'archived':
        return <Badge variant="outline">Archived</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  }

  function formatDate(date: Date | string | null) {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
                <p className="mt-4 text-sm text-muted-foreground">Loading overview...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-md">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {/* Live Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-5 text-green-500" />
                Live Configuration
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Currently displayed on the homepage
              </p>
            </div>
            <div className="flex items-center gap-2">
              {liveConfig && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    if (!confirm('Restore previous hero configuration? This will replace the current hero.')) {
                      return;
                    }
                    try {
                      setRestoring(true);
                      setError(null);
                      setSuccess(null);
                      await restorePreviousHero();
                      setSuccess('Previous hero restored successfully');
                      router.refresh();
                    } catch (error) {
                      setError(error instanceof Error ? error.message : 'Failed to restore');
                    } finally {
                      setRestoring(false);
                    }
                  }}
                  disabled={restoring}
                >
                  <History className="mr-2 h-4 w-4" />
                  {restoring ? 'Restoring...' : 'Restore previous'}
                </Button>
              )}
              {liveConfig && (
                <Link href={`/admin/hero?config=${liveConfig.id}`}>
                  <Button variant="outline" size="sm">
                    Edit
                    <ArrowRight className="ml-2 size-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {liveConfig ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold">{liveConfig.name || 'Untitled'}</h3>
                {getStatusBadge(liveConfig.status)}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="size-4" />
                  <span>Published: {formatDate(liveConfig.publishedAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-4" />
                  <span>Updated: {formatDate(liveConfig.updatedAt)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Content</span>
                  <span className="text-muted-foreground">
                    {(liveConfig.items || []).length} items
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Tools Pool</span>
                    <span>
                      {(liveConfig.items || []).filter((i) => i.pool === 'tools').length} / 5
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Awards Pool</span>
                    <span>
                      {(liveConfig.items || []).filter((i) => i.pool === 'awards').length} / 1
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Variants</span>
                  <span className="text-muted-foreground">
                    {(liveConfig.variants || []).length} variant{(liveConfig.variants || []).length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(liveConfig.variants || []).map((variant) => (
                    <Badge key={variant.id} variant="outline">
                      {variant.variantType} ({variant.trafficPercentage}%)
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                No live configuration found. Create a draft and publish it to go live.
              </p>
              <Link href="/admin/hero">
                <Button>
                  Create Configuration
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Drafts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Drafts</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Work in progress configurations
              </p>
            </div>
            <Link href="/admin/hero">
              <Button variant="outline" size="sm">
                View All
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentDrafts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                No drafts yet. Create your first configuration.
              </p>
              <Link href="/admin/hero">
                <Button>
                  Create Draft
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDrafts.map((draft) => (
                <div
                  key={draft.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-medium">{draft.name || 'Untitled'}</h4>
                      {getStatusBadge(draft.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {formatDate(draft.createdAt)}
                      </span>
                      <span>
                        {(draft.items || []).length} item{(draft.items || []).length !== 1 ? 's' : ''}
                      </span>
                      <span>
                        {(draft.variants || []).length} variant{(draft.variants || []).length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <Link href={`/admin/hero?config=${draft.id}`}>
                    <Button variant="ghost" size="sm">
                      Edit
                      <ArrowRight className="ml-2 size-4" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
