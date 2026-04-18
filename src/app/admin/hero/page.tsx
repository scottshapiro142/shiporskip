'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, Plus, Loader2, AlertCircle } from 'lucide-react';
import { OverviewTab } from './components/overview-tab';
import { ToolsPool } from './components/tools-pool';
import { AwardsPool } from './components/awards-pool';
import { VariantsTab } from './components/variants-tab';
import { ScheduleTab } from './components/schedule-tab';
import { AnalyticsTab } from './components/analytics-tab';
import { getHeroConfigurations, createHeroConfiguration, getHeroConfiguration } from './actions';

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
  items?: HeroItem[];
  variants?: HeroVariant[];
}

export default function HeroAdminPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedConfig, setSelectedConfig] = useState<HeroConfiguration | null>(null);
  const [configs, setConfigs] = useState<HeroConfiguration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load draft configurations
  useEffect(() => {
    async function loadConfigs() {
      try {
        setIsLoading(true);
        setError(null);
        const drafts = await getHeroConfigurations({ status: 'draft' });
        setConfigs(drafts);

        // Auto-select first draft if available
        if (drafts.length > 0 && !selectedConfig) {
          setSelectedConfig(drafts[0]);
        }
      } catch (err) {
        console.error('Failed to load configurations:', err);
        setError('Failed to load configurations');
      } finally {
        setIsLoading(false);
      }
    }

    loadConfigs();
  }, [selectedConfig]);

  // Create new draft
  const handleCreateDraft = async () => {
    try {
      setIsCreating(true);
      setError(null);
      const newConfig = await createHeroConfiguration();
      setConfigs((prev) => [newConfig, ...prev]);
      setSelectedConfig(newConfig);
      setActiveTab('tools');
    } catch (err) {
      console.error('Failed to create draft:', err);
      setError(err instanceof Error ? err.message : 'Failed to create draft');
    } finally {
      setIsCreating(false);
    }
  };

  // Refresh selected config
  const handleRefreshConfig = async () => {
    if (!selectedConfig) return;

    try {
      const updatedConfig = await getHeroConfiguration(selectedConfig.id);
      setSelectedConfig(updatedConfig);

      // Also update the configs list
      const updatedConfigs = await getHeroConfigurations({ status: 'draft' });
      setConfigs(updatedConfigs);
    } catch (err) {
      console.error('Failed to refresh config:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="size-4" />
            Back to Admin
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            Hero Banner Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage featured tools, awards, and hero variants
          </p>
        </div>
        <Button onClick={handleCreateDraft} disabled={isCreating}>
          {isCreating ? (
            <Loader2 className="size-4 mr-2 animate-spin" />
          ) : (
            <Plus className="size-4 mr-2" />
          )}
          New Draft
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <AlertCircle className="size-4 text-destructive shrink-0" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Configuration Selector */}
      {!isLoading && configs.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Working Configuration</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Select a draft to edit its pools and variants
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {configs.map((config) => (
                <Button
                  key={config.id}
                  variant={selectedConfig?.id === config.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedConfig(config)}
                >
                  {config.name || 'Untitled Configuration'}
                  {selectedConfig?.id === config.id && (
                    <Badge variant="secondary" className="ml-2">
                      Active
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="py-12">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="size-8 animate-spin text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">Loading configurations...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      {!isLoading && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tools" disabled={!selectedConfig}>
              Tools Pool
            </TabsTrigger>
            <TabsTrigger value="awards" disabled={!selectedConfig}>
              Awards Pool
            </TabsTrigger>
            <TabsTrigger value="variants" disabled={!selectedConfig}>
              Variants
            </TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab />
          </TabsContent>

          <TabsContent value="tools">
            {selectedConfig ? (
              <ToolsPool
                configId={selectedConfig.id}
                items={selectedConfig.items || []}
                onRefresh={handleRefreshConfig}
              />
            ) : (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      No configuration selected
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Create or select a draft configuration to manage the tools pool
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="awards">
            {selectedConfig ? (
              <AwardsPool
                configId={selectedConfig.id}
                items={selectedConfig.items || []}
                onRefresh={handleRefreshConfig}
              />
            ) : (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      No configuration selected
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Create or select a draft configuration to manage the awards pool
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="variants">
            {selectedConfig ? (
              <VariantsTab
                configId={selectedConfig.id}
                variants={selectedConfig.variants || []}
                onRefresh={handleRefreshConfig}
              />
            ) : (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      No configuration selected
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Create or select a draft configuration to manage variants
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="schedule">
            <ScheduleTab />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsTab />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
