"use client";

import type { HeroSlide } from '@/components/hero-banner';
import { VerdictBadge } from "../verdict-badge";
import { HeroCTA } from "../hero-cta";
import { getHeroVariant } from "@/lib/hero-variant";
import { trackHeroCTAClick } from "@/lib/analytics/hero";
import { ToolIcon } from "@/components/tool-icon";

interface SingleLineHeroProps {
  slide: HeroSlide;
  index: number;
}

export function SingleLineHero({ slide, index }: SingleLineHeroProps) {
  const variant = getHeroVariant();

  const handleCTAClick = () => {
    trackHeroCTAClick(variant, index, slide.slug, slide.type, "Read review");
  };

  if (slide.type !== "tool") {
    return null;
  }

  return (
    <div className="flex items-start gap-5">
      <div className="size-20 md:size-24 rounded-2xl bg-muted shrink-0 mt-1 flex items-center justify-center overflow-hidden">
        <ToolIcon url={slide.url} name={slide.name} size={128} className="size-14 md:size-16 object-contain" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Featured Review
          </span>
        </div>

        <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-[1.1] mb-8 text-foreground max-w-4xl break-words">
          {slide.name}. {slide.tagline}
        </h2>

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
