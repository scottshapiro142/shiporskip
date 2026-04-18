'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { HeroItemCard } from '@/components/admin/hero-item-card';
import {
  searchTools,
  addHeroItem,
  removeHeroItem,
} from '../actions';
import { Search, Plus, Loader2, AlertCircle } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

interface Tool {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  url: string;
}

interface HeroItem {
  id: string;
  itemType: 'tool' | 'award';
  itemSlug: string;
  pool: 'tools' | 'awards';
  position: number;
}

interface ToolsPoolProps {
  configId: string;
  items: HeroItem[];
  onRefresh: () => void;
}

const MAX_TOOLS_POOL = 5;

export function ToolsPool({ configId, items, onRefresh }: ToolsPoolProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Tool[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  // Get tools pool items
  const toolsPoolItems = items
    .filter((item) => item.pool === 'tools')
    .sort((a, b) => a.position - b.position);

  const isPoolFull = toolsPoolItems.length >= MAX_TOOLS_POOL;

  // Search tools
  useEffect(() => {
    async function performSearch() {
      if (debouncedQuery.length < 2) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      try {
        setIsSearching(true);
        setError(null);
        const results = await searchTools(debouncedQuery);

        // Filter out items already in pool
        const poolSlugs = new Set(toolsPoolItems.map((item) => item.itemSlug));
        const availableResults = results.filter((tool) => !poolSlugs.has(tool.slug));

        setSearchResults(availableResults);
      } catch (err) {
        console.error('Search failed:', err);
        setError('Failed to search tools');
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }

    performSearch();
  }, [debouncedQuery, toolsPoolItems]);

  // Add tool to pool
  const handleAddTool = async (tool: Tool) => {
    if (isPoolFull) {
      setError(`Tools pool is full (${MAX_TOOLS_POOL}/${MAX_TOOLS_POOL}). Remove an item first.`);
      return;
    }

    try {
      setIsAdding(tool.slug);
      setError(null);

      await addHeroItem(configId, {
        type: 'tool',
        slug: tool.slug,
        pool: 'tools',
      });

      // Clear search and refresh
      setSearchQuery('');
      setSearchResults([]);
      onRefresh();
    } catch (err) {
      console.error('Failed to add tool:', err);
      setError(err instanceof Error ? err.message : 'Failed to add tool');
    } finally {
      setIsAdding(null);
    }
  };

  // Remove tool from pool
  const handleRemoveTool = async (itemId: string) => {
    try {
      setIsRemoving(itemId);
      setError(null);

      await removeHeroItem(configId, itemId);
      onRefresh();
    } catch (err) {
      console.error('Failed to remove tool:', err);
      setError('Failed to remove tool');
    } finally {
      setIsRemoving(null);
    }
  };

  // Get favicon URL for a tool
  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Left Panel - Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Search Tools</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Find tools to add to the featured pool
              </p>
            </div>
            <Badge variant="outline">
              {toolsPoolItems.length} / {MAX_TOOLS_POOL}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search tools by name or tagline..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              disabled={isPoolFull}
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-muted-foreground" />
            )}
          </div>

          {/* Pool Full Warning */}
          {isPoolFull && (
            <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <AlertCircle className="size-4 text-amber-500 shrink-0" />
              <p className="text-sm text-amber-700 dark:text-amber-400">
                Tools pool is full. Remove an item to add another.
              </p>
            </div>
          )}

          {/* Search Results */}
          {searchQuery.length >= 2 && (
            <div className="space-y-2">
              {isSearching ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="size-6 animate-spin text-muted-foreground" />
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">
                    No tools found. Try a different search term.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((tool) => {
                    const faviconUrl = getFaviconUrl(tool.url);
                    return (
                    <div
                      key={tool.id}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      {/* Favicon */}
                      <div className="size-8 shrink-0 rounded overflow-hidden bg-muted">
                        {faviconUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={faviconUrl}
                            alt=""
                            className="size-8 object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                      </div>

                      {/* Tool Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{tool.name}</h4>
                        {tool.tagline && (
                          <p className="text-xs text-muted-foreground truncate">
                            {tool.tagline}
                          </p>
                        )}
                        <Badge variant="secondary" className="mt-1 text-xs">
                          {tool.category}
                        </Badge>
                      </div>

                      {/* Add Button */}
                      <Button
                        size="sm"
                        onClick={() => handleAddTool(tool)}
                        disabled={isAdding === tool.slug || isPoolFull}
                      >
                        {isAdding === tool.slug ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="size-4 mr-1" />
                            Add
                          </>
                        )}
                      </Button>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {searchQuery.length < 2 && (
            <div className="text-center py-8">
              <Search className="size-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Start typing to search for tools
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Minimum 2 characters required
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right Panel - Featured Pool */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Featured Tools Pool</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Tools displayed in the hero section
              </p>
            </div>
            <Badge variant={isPoolFull ? "default" : "outline"}>
              {toolsPoolItems.length} / {MAX_TOOLS_POOL}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <AlertCircle className="size-4 text-destructive shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Pool Items */}
          {toolsPoolItems.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground mb-2">
                No tools in the featured pool yet
              </p>
              <p className="text-xs text-muted-foreground">
                Search and add up to {MAX_TOOLS_POOL} tools to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {toolsPoolItems.map((item) => (
                <HeroItemCard
                  key={item.id}
                  id={item.id}
                  itemType={item.itemType}
                  itemSlug={item.itemSlug}
                  pool={item.pool}
                  position={item.position}
                  onRemove={() => handleRemoveTool(item.id)}
                />
              ))}
            </div>
          )}

          {/* Pool Status */}
          {toolsPoolItems.length > 0 && (
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {toolsPoolItems.length} of {MAX_TOOLS_POOL} slots filled
                </span>
                {isPoolFull ? (
                  <Badge variant="default">Pool Full</Badge>
                ) : (
                  <Badge variant="outline">
                    {MAX_TOOLS_POOL - toolsPoolItems.length} slots available
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
