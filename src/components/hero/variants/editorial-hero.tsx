"use client";

import { HeroSlide } from "../hero-carousel";
import { ReviewQuote } from "../review-quote";
import { VerdictBadge } from "../verdict-badge";
import { HeroCTA } from "../hero-cta";
import { getHeroVariant } from "@/lib/hero-variant";
import { trackHeroCTAClick } from "@/lib/analytics/hero";
import { ToolIcon } from "@/components/tool-icon";

interface EditorialHeroProps {
  slide: HeroSlide & {
    name: string;
    tagline: string;
    category?: string;
    url?: string;
    shipCount?: number;
    totalReviews?: number;
    topQuote?: string | null;
    topReviewer?: string | null;
  };
  index: number;
}

export function EditorialHero({ slide, index }: EditorialHeroProps) {
  // Only show tool slides in this variant
  if (slide.type !== "tool") {
    return null;
  }

  const shipCount = slide.shipCount ?? 0;
  const skipCount = (slide.totalReviews ?? 0) - shipCount;

  const handleCTAClick = () => {
    trackHeroCTAClick(getHeroVariant(), index, slide.slug, slide.type, "Read review");
  };

  return (
    <div className="flex items-start gap-5">
      <div className="size-20 md:size-24 rounded-2xl bg-muted shrink-0 mt-1 flex items-center justify-center overflow-hidden">
        <ToolIcon url={slide.url} name={slide.name} size={128} className="size-14 md:size-16 object-contain" />
      </div>

      <div className="flex-1 min-w-0">
        {/* Featured Review label */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Featured Review
          </span>
        </div>

        {/* Lead with reviewer quote */}
        {slide.topQuote && (
          <ReviewQuote
            quote={slide.topQuote}
            reviewer={slide.topReviewer ?? undefined}
            maxLines={3}
          />
        )}

        {/* Tool name + tagline (name bold, tagline lighter) */}
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-[1.1] mb-8">
          <span className="text-foreground">{slide.name}.</span>{" "}
          <span className="text-muted-foreground text-lg md:text-xl font-normal">
            {slide.tagline}
          </span>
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
            shipCount={shipCount}
            skipCount={skipCount}
          />
        </div>
      </div>
    </div>
  );
}
