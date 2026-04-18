"use client";

import type { HeroSlide } from '@/lib/db/queries';
import { VerdictBadge } from "../verdict-badge";
import { HeroCTA } from "../hero-cta";
import { trackCTAClick } from "@/lib/hero-variant";
import { getHeroVariant } from "@/lib/hero-variant";

interface SingleLineHeroProps {
  slide: HeroSlide;
  index: number;
}

export function SingleLineHero({ slide, index }: SingleLineHeroProps) {
  const variant = getHeroVariant();

  if (slide.type !== "tool") {
    return null;
  }

  const handleCTAClick = () => {
    trackCTAClick(variant, index, slide.type);
  };

  return (
    <div className="flex items-start gap-5">
      <div className="size-20 md:size-24 rounded-2xl bg-muted shrink-0 mt-1 flex items-center justify-center overflow-hidden">
        <div className="text-4xl">⚡</div>
      </div>

      <div className="flex-1 min-w-0">
        {/* Featured Review label */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Featured Review
          </span>
        </div>

        {/* Tool name and tagline as one continuous sentence */}
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-[1.1] mb-8 text-foreground max-w-4xl">
          {slide.name}. {slide.tagline}
        </h2>

        {/* CTA button with VerdictBadge to right */}
        <div className="flex items-center gap-4">
          <HeroCTA
            href={`/tool/${slide.slug}`}
            onClick={handleCTAClick}
          >
            Read review
          </HeroCTA>

          <VerdictBadge
            shipCount={slide.shipCount}
            skipCount={slide.totalReviews - slide.shipCount}
          />
        </div>
      </div>
    </div>
  );
}
