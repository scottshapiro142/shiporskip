'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { HeroItemCard } from '@/components/admin/hero-item-card';
import {
  searchAwards,
  addHeroItem,
  removeHeroItem,
} from '../actions';
import { Search, Plus, Loader2, AlertCircle, Trophy } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

interface Award {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  weekStart: string;
  year: number;
}

interface HeroItem {
  id: string;
  itemType: 'tool' | 'award';
  itemSlug: string;
  pool: 'tools' | 'awards';
  position: number;
}

interface AwardsPoolProps {
  configId: string;
  items: HeroItem[];
  onRefresh: () => void;
}

const MAX_AWARDS_POOL = 1;

export function AwardsPool({ configId, items, onRefresh }: AwardsPoolProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Award[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  // Get awards pool items
  const awardsPoolItems = items
    .filter((item) => item.pool === 'awards')
    .sort((a, b) => a.position - b.position);

  const isPoolFull = awardsPoolItems.length >= MAX_AWARDS_POOL;

  // Search awards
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
        const results = await searchAwards(debouncedQuery);

        // Filter out items already in pool
        const poolSlugs = new Set(awardsPoolItems.map((item) => item.itemSlug));
        const availableResults = results.filter((award) => !poolSlugs.has(award.slug));

        setSearchResults(availableResults);
      } catch (err) {
        console.error('Search failed:', err);
        setError('Failed to search awards');
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }

    performSearch();
  }, [debouncedQuery, awardsPoolItems]);

  // Add award to pool
  const handleAddAward = async (award: Award) => {
    if (isPoolFull) {
      setError(`Awards pool is full (${MAX_AWARDS_POOL}/${MAX_AWARDS_POOL}). Remove an item first.`);
      return;
    }

    try {
      setIsAdding(award.slug);
      setError(null);

      await addHeroItem(configId, {
        type: 'award',
        slug: award.slug,
        pool: 'awards',
      });

      // Clear search and refresh
      setSearchQuery('');
      setSearchResults([]);
      onRefresh();
    } catch (err) {
      console.error('Failed to add award:', err);
      setError(err instanceof Error ? err.message : 'Failed to add award');
    } finally {
      setIsAdding(null);
    }
  };

  // Remove award from pool
  const handleRemoveAward = async (itemId: string) => {
    try {
      setIsRemoving(itemId);
      setError(null);

      await removeHeroItem(configId, itemId);
      onRefresh();
    } catch (err) {
      console.error('Failed to remove award:', err);
      setError('Failed to remove award');
    } finally {
      setIsRemoving(null);
    }
  };

  // Format week date for display
  const formatWeekDate = (weekStart: string) => {
    const date = new Date(weekStart);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Search Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Search Awards</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Find Shippy Awards to feature in the hero section
              </p>
            </div>
            <Badge variant="outline">
              {awardsPoolItems.length} / {MAX_AWARDS_POOL}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search awards by tool name or tagline..."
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
                Awards pool is full. Remove an item to add another.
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
                    No awards found. Try a different search term.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((award) => (
                    <div
                      key={award.id}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      {/* Trophy Icon */}
                      <div className="size-8 shrink-0 rounded-lg bg-amber-500/10 flex items-center justify-center">
                        <Trophy className="size-4 text-amber-500" />
                      </div>

                      {/* Award Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{award.name}</h4>
                        {award.tagline && (
                          <p className="text-xs text-muted-foreground truncate">
                            {award.tagline}
                          </p>
                        )}
                        <Badge variant="outline" className="mt-1 text-xs">
                          Week {formatWeekDate(award.weekStart)}, {award.year}
                        </Badge>
                      </div>

                      {/* Add Button */}
                      <Button
                        size="sm"
                        onClick={() => handleAddAward(award)}
                        disabled={isAdding === award.slug || isPoolFull}
                      >
                        {isAdding === award.slug ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="size-4 mr-1" />
                            Add
                          </>
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {searchQuery.length < 2 && (
            <div className="text-center py-8">
              <Trophy className="size-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Start typing to search for awards
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Minimum 2 characters required
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Featured Award Pool */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Featured Award Pool</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Award displayed in the hero section
              </p>
            </div>
            <Badge variant={isPoolFull ? "default" : "outline"}>
              {awardsPoolItems.length} / {MAX_AWARDS_POOL}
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
          {awardsPoolItems.length === 0 ? (
            <div className="text-center py-8">
              <Trophy className="size-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-2">
                No award in the featured pool yet
              </p>
              <p className="text-xs text-muted-foreground">
                Search and add 1 award to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {awardsPoolItems.map((item) => (
                <HeroItemCard
                  key={item.id}
                  id={item.id}
                  itemType={item.itemType}
                  itemSlug={item.itemSlug}
                  pool={item.pool}
                  position={item.position}
                  onRemove={() => handleRemoveAward(item.id)}
                />
              ))}
            </div>
          )}

          {/* Pool Status */}
          {awardsPoolItems.length > 0 && (
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {awardsPoolItems.length} of {MAX_AWARDS_POOL} slot filled
                </span>
                {isPoolFull ? (
                  <Badge variant="default">Pool Full</Badge>
                ) : (
                  <Badge variant="outline">
                    {MAX_AWARDS_POOL - awardsPoolItems.length} slot available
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
