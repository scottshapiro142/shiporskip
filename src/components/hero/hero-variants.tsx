'use client';

import { useEffect } from 'react';
import { HeroCarousel } from './hero-carousel';
import { ClassicHero } from './variants/classic-hero';
import { VerdictFirstHero } from './variants/verdict-first-hero';
import { SingleLineHero } from './variants/single-line-hero';
import { CenteredHero } from './variants/centered-hero';
import { StackedHero } from './variants/stacked-hero';
import { EditorialHero } from './variants/editorial-hero';
import { getHeroVariant, trackVariantAssignment } from '@/lib/hero-variant';
import type { HeroSlide } from '@/components/hero-banner';

interface HeroVariantsProps {
  slides: HeroSlide[];
}

export function HeroVariants({ slides }: HeroVariantsProps) {
  const variant = getHeroVariant();

  // Track variant assignment on mount
  useEffect(() => {
    const hasAward = slides.some(s => s.type === 'award');
    trackVariantAssignment(variant, slides.length, hasAward);
  }, [variant, slides.length, slides]);

  const renderSlide = (slide: HeroSlide, index: number) => {
    // Only tool slides for now (awards handled differently)
    if (slide.type !== 'tool') {
      return null;
    }

    // Cast to HeroTool since we've confirmed it's a tool type
    const toolSlide = slide as Extract<HeroSlide, { type: 'tool' }>;

    switch (variant) {
      case 'classic':
        return <ClassicHero key={slide.slug} slide={toolSlide} index={index} />;
      case 'verdict-first':
        return <VerdictFirstHero key={slide.slug} slide={toolSlide} index={index} />;
      case 'single-line':
        return <SingleLineHero key={slide.slug} slide={toolSlide} index={index} />;
      case 'centered':
        return <CenteredHero key={slide.slug} slide={toolSlide} index={index} />;
      case 'stacked':
        return <StackedHero key={slide.slug} slide={toolSlide} index={index} />;
      case 'editorial':
        return <EditorialHero key={slide.slug} slide={toolSlide} index={index} />;
      default:
        return <ClassicHero key={slide.slug} slide={toolSlide} index={index} />;
    }
  };

  return (
    <HeroCarousel slides={slides}>
      {renderSlide}
    </HeroCarousel>
  );
}
