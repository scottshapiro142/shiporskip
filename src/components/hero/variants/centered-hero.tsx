"use client";

import { HeroSlide } from "../hero-carousel";
import { VerdictBadge } from "../verdict-badge";
import { HeroCTA } from "../hero-cta";
import { getHeroVariant } from "@/lib/hero-variant";
import { trackHeroCTAClick } from "@/lib/analytics/hero";

interface CenteredHeroProps {
  slide: HeroSlide & {
    name: string;
    tagline: string;
    shipCount?: number;
    totalReviews?: number;
  };
  index: number;
}

export function CenteredHero({ slide, index }: CenteredHeroProps) {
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
    <div className="text-center py-12 md:py-16">
      {/* Featured Review label */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
          Featured Review
        </span>
      </div>

      {/* Large centered heading with name bold, tagline normal */}
      <h2 className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.2] mb-8 max-w-4xl mx-auto">
        <span className="text-foreground">{slide.name}.</span>{" "}
        <span className="text-muted-foreground font-normal">{slide.tagline}</span>
      </h2>

      {/* VerdictBadge centered as bridge between heading and CTA */}
      <div className="flex items-center justify-center gap-5 mb-8">
        <VerdictBadge
          shipCount={shipCount}
          skipCount={skipCount}
        />
      </div>

      {/* CTA button centered */}
      <HeroCTA
        href={`/tool/${slide.slug}`}
        onClick={handleCTAClick}
      >
        Read review
      </HeroCTA>
    </div>
  );
}
