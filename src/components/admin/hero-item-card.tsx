'use client';

import { Trophy, Wrench, X } from 'lucide-react';
import { Card, CardContent, CardAction } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Tool {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  shipCount?: number;
  skipCount?: number;
}

interface Award {
  id: string;
  toolName: string;
  toolTagline: string;
  toolCategory: string;
  weekStart: string;
  displayTitle?: string;
}

interface HeroItemCardProps {
  id: string;
  itemType: 'tool' | 'award';
  itemSlug: string;
  pool: 'tools' | 'awards';
  position: number;
  itemData?: Tool | Award;
  onRemove?: (id: string) => void;
}

export function HeroItemCard({
  id,
  itemType,
  itemSlug,
  pool,
  position,
  itemData,
  onRemove,
}: HeroItemCardProps) {
  const isTool = itemType === 'tool';
  const isAward = itemType === 'award';

  // Get item details from data or use defaults
  const name = isTool && itemData
    ? (itemData as Tool).name
    : isAward && itemData
      ? (itemData as Award).toolName
      : itemSlug;

  const tagline = isTool && itemData
    ? (itemData as Tool).tagline
    : isAward && itemData
      ? (itemData as Award).toolTagline
      : '';

  const category = isTool && itemData
    ? (itemData as Tool).category
    : isAward && itemData
      ? (itemData as Award).toolCategory
      : '';

  const shipCount = isTool && itemData ? (itemData as Tool).shipCount ?? 0 : 0;
  const skipCount = isTool && itemData ? (itemData as Tool).skipCount ?? 0 : 0;

  const weekStart = isAward && itemData ? (itemData as Award).weekStart : '';
  const displayTitle = isAward && itemData ? (itemData as Award).displayTitle : '';

  return (
    <Card className="group relative">
      <CardAction>
        {onRemove && (
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onRemove(id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="size-3" />
          </Button>
        )}
      </CardAction>

      <CardContent className="pt-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${
            isTool
              ? 'bg-blue-500/10 text-blue-500'
              : 'bg-amber-500/10 text-amber-500'
          }`}>
            {isTool ? (
              <Wrench className="size-5" />
            ) : (
              <Trophy className="size-5" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">{name}</h4>
                {tagline && (
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                    {tagline}
                  </p>
                )}
              </div>
              <Badge variant="outline" className="shrink-0 text-xs">
                {position + 1}
              </Badge>
            </div>

            <div className="flex items-center gap-2 mt-2">
              {/* Category Badge */}
              {category && (
                <Badge variant="secondary" className="text-xs">
                  {category}
                </Badge>
              )}

              {/* Award-specific badge */}
              {isAward && weekStart && (
                <Badge variant="outline" className="text-xs">
                  Week {new Date(weekStart).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })}
                </Badge>
              )}

              {/* Ship/Skip counts (tools only) */}
              {isTool && (shipCount > 0 || skipCount > 0) && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <span className="text-green-500">{shipCount} ship</span>
                  <span>/</span>
                  <span className="text-red-500">{skipCount} skip</span>
                </div>
              )}
            </div>

            {/* Display title for awards */}
            {isAward && displayTitle && (
              <p className="text-xs text-amber-500 mt-1.5 italic line-clamp-1">
                "{displayTitle}"
              </p>
            )}
          </div>
        </div>

        {/* Pool indicator */}
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Pool: {pool}</span>
            <span className="font-mono text-[10px]">{itemSlug}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
