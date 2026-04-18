# Hero A/B Test Variations Design

**Date:** 2026-04-18
**Status:** Approved
**Goal:** Create 6 hero variations for A/B testing to identify which minimalist typographic style resonates most with the Ship or Skip audience

## Overview

Ship or Skip's current hero banner displays featured tool reviews and Shippy Awards in a carousel. This design creates 6 additional minimalist typographic variations to A/B test, each testing different information hierarchy and layout treatments while staying within a clean, text-focused aesthetic.

## Success Criteria

- All 6 variants render correctly with existing HeroSlide data structure
- Slide navigation works consistently across all variants
- Mobile responsive on all breakpoints (320px - 1920px)
- Analytics track variant assignment and engagement metrics
- Zero visual regressions from current hero implementation
- Clear winner emerges from A/B test data

## Architecture

### Component Structure

```
HeroVariants (new wrapper)
├── variant: "classic" | "verdict-first" | "single-line" | "centered" | "stacked" | "editorial"
├── slides: HeroSlide[] (existing data structure)
└── onSlideChange: (index: number) => void
    ├── HeroCarousel (shared, extracted from HeroBanner)
    ├── VerdictBadge (shared)
    ├── HeroCTA (shared)
    └── ReviewQuote (shared)
```

### Hero Variant Components

Each variant is a separate component:

1. **ClassicHero** — Classic Hierarchy (Variation 1)
2. **VerdictFirstHero** — Verdict First (Variation 3)
3. **SingleLineHero** — Single Line Statement (Variation 2)
4. **CenteredHero** — Centered Poetic (Variation 4)
5. **StackedHero** — Stacked Compact (Variation 5)
6. **EditorialHero** — Editorial Quote (Variation 6)

### Integration

- Replace current `HeroBanner` with `HeroVariants` in `src/app/page.tsx`
- Variant selection via random assignment with localStorage persistence
- All variants use the same `HeroSlide` data structure (no backend changes required)

## Visual Design System

### Typography Scale

```css
--hero-label: 10px uppercase, letter-spacing: 3px, color: #999
--hero-heading: 42-52px, font-weight: 800-900, line-height: 1.0-1.1
--hero-tagline-paired: 24-28px, font-weight: 400, color: #666
--hero-tagline-standalone: 18px, font-weight: 400, color: #666
--hero-quote: 16px, italic, color: #666
--hero-button: 14-16px, font-weight: 600
--hero-verdict: 18-20px, font-weight: 700
```

### Spacing System

- **Generous** (Classic, Single-Line, Editorial): 48px padding, 32px section margins
- **Compact** (Stacked): 40px padding, 20-28px margins
- **Centered** (Centered): 60px vertical padding for balance

### Color Palette

```css
--foreground: #000 (primary text, buttons)
--muted: #666 (secondary text)
--subtle: #999 (labels)
--ship: #22c55e (success verdict)
--skip: #ef4444 (failure verdict)
--border: #eee (dividers)
--background: #fff (hero background)
```

### Layout Principles

- Max-width: 800px for centered text, 640px for quotes
- Full-width bleed container (like current hero)
- Consistent horizontal padding: 48px desktop, 24px mobile

## The 6 Variants

### Variation 1: Classic Hierarchy

**Characteristics:**
- Large tool name (48px), medium tagline (28px)
- Traditional hierarchy: label → heading → tagline → CTA
- Left-aligned, generous whitespace
- Verdict badge to right of CTA

**Tests:** Readability, traditional approach

### Variation 2: Single Line Statement

**Characteristics:**
- Tool name + tagline as one continuous sentence (36px)
- More conversational, less headline-y
- Left-aligned, single flowing line
- Cleaner, less structured feel

**Tests:** Conversational vs headline approach

### Variation 3: Verdict First

**Characteristics:**
- Lead with ship/skip count in label position
- Tool name (48px) large, tagline (28px) smaller beneath
- Verdict in green with label styling
- Clear value proposition upfront

**Tests:** Information hierarchy (verdict first vs tool first)

### Variation 4: Centered Poetic

**Characteristics:**
- Centered alignment for all elements
- Tool name (44px) and tagline stacked
- Verdict badge as bridge between heading and CTA
- Editorial, elegant feel

**Tests:** Alignment (centered vs left-aligned)

### Variation 5: Stacked Compact

**Characteristics:**
- Very tight vertical spacing
- Tool name nearly square (52px, bold 900)
- Uses less vertical space
- Verdict inline with CTA in smaller format

**Tests:** Space efficiency and bold typography

### Variation 6: Editorial Quote

**Characteristics:**
- Lead with reviewer quote (16px italic, left border accent)
- Tool name (42px) and tagline (24px) follow quote
- Adds credibility and emotional context
- Storytelling feel

**Tests:** Social proof vs direct information

## A/B Testing Implementation

### Variant Assignment

```typescript
const variants = ['classic', 'verdict-first', 'single-line', 'centered', 'stacked', 'editorial'] as const;

const getVariant = (): typeof variants[number] => {
  // Check localStorage first
  const stored = localStorage.getItem('hero-variant');
  if (stored && variants.includes(stored as any)) {
    return stored as typeof variants[number];
  }

  // Random assignment on first visit
  const assigned = variants[Math.floor(Math.random() * variants.length)];
  localStorage.setItem('hero-variant', assigned);
  return assigned;
};
```

### Analytics Tracking

Track the following metrics per variant:

1. **Assignment** — How many users see each variant
2. **Engagement** — Time spent on hero, slides viewed
3. **Conversion** — CTR on "Read Review" button
4. **Retention** — Return visit behavior by variant

Integrate with existing Vercel Analytics:

```typescript
window.va?.('event', {
  name: 'hero_variant_assigned',
  properties: {
    variant: variant,
    slideCount: slides.length,
    hasAward: slides[0]?.type === 'award'
  }
});

window.va?.('event', {
  name: 'hero_cta_clicked',
  properties: {
    variant: variant,
    slideIndex: activeIndex,
    slideType: slides[activeIndex]?.type
  }
});
```

## Shared Components

### HeroCarousel

Extracted from existing `HeroBanner`:

```typescript
interface HeroCarouselProps {
  slides: HeroSlide[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
  children: (slide: HeroSlide, index: number) => ReactNode;
}

// Features:
// - Auto-advance every 5 seconds
// - Pause on hover
// - Keyboard navigation (arrow keys)
// - Dot indicators with prev/next buttons
// - AnimatePresence transitions
```

### VerdictBadge

Reusable ship/skip count display:

```typescript
interface VerdictBadgeProps {
  shipCount: number;
  skipCount: number;
  variant?: 'default' | 'compact' | 'inline';
}

// Renders:
// - default: emoji + numbers separated by slash
// - compact: emoji + numbers, no slash
// - inline: text "4 ship · 1 skip"
```

### HeroCTA

Consistent button styling:

```typescript
interface HeroCTAProps {
  href: string;
  children: ReactNode;
}

// Black button, white text
// Hover: 90% opacity
// Arrow icon on hover
```

### ReviewQuote

Quote display with attribution:

```typescript
interface ReviewQuoteProps {
  quote: string;
  reviewer?: string;
  maxLines?: number;
}

// Left border accent (3px)
// Italic text
// Optional reviewer attribution
```

## Responsive Design

### Mobile Adjustments (< 768px)

```typescript
const mobileTypography = {
  heroHeading: '32-36px',      // down from 42-52px
  tagline: '18-20px',          // down from 24-28px
  padding: '24px',             // down from 48px
  button: '14px × 24px',       // down from 16px × 32px
  verdictNumbers: '16px',      // down from 18-20px
};
```

### Mobile-Specific Optimizations

- Hide panelist names on mobile (show "Featured Review" only)
- Verdict badge: show emoji + numbers, hide label text
- CTA button: full width on screens < 400px
- Carousel controls: larger touch targets (44px min)

### Variant-Specific Mobile Changes

- **Classic**: Stack vertically, reduce spacing
- **Single-line**: Break to 2 lines on screens < 400px
- **Verdict-first**: No change, already compact
- **Centered**: Maintain centering, reduce padding
- **Stacked**: Already optimized, minimal changes
- **Editorial**: Quote shows 2 lines instead of 3

## Accessibility

- All variants: minimum contrast ratio 4.5:1
- Keyboard navigation: arrow keys for carousel
- Screen reader: announce variant name and slide count
- Focus indicators: visible on all interactive elements
- Touch targets: minimum 44×44px

## Animation

All variants use the same slide transition for consistency:

```typescript
<AnimatePresence mode="wait">
  <motion.div
    key={slide.slug}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.3 }}
  >
    {/* Slide content */}
  </motion.div>
</AnimatePresence>
```

## Implementation Plan

### Phase 1: Shared Components (Foundation)
1. Create `HeroCarousel` — extract slide navigation logic from HeroBanner
2. Create `VerdictBadge` — reusable ship/skip count display
3. Create `HeroCTA` — styled button component
4. Create `ReviewQuote` — quote display component

### Phase 2: Hero Variants (Features)
5. Create `ClassicHero` — Variation 1
6. Create `VerdictFirstHero` — Variation 3
7. Create `SingleLineHero` — Variation 2
8. Create `CenteredHero` — Variation 4
9. Create `StackedHero` — Variation 5
10. Create `EditorialHero` — Variation 6

### Phase 3: Integration (Ship It)
11. Create `HeroVariants` wrapper with variant selection
12. Update `page.tsx` to use new component
13. Add analytics tracking for variant assignments
14. Test all variants across breakpoints
15. Deploy and monitor A/B test results

## Data Requirements

No backend changes required. All variants use the existing `HeroSlide` data structure:

```typescript
type HeroSlide = HeroTool | HeroAward;

interface HeroTool {
  type: "tool";
  slug: string;
  name: string;
  tagline: string;
  verdict: "ship" | "skip";
  shipCount: number;
  totalReviews: number;
  topQuote: string | null;
  topReviewer: string | null;
}

interface HeroAward {
  type: "award";
  slug: string;
  name: string;
  tagline: string;
  // ... award fields
}
```

## Migration Strategy

1. Keep existing `HeroBanner` component intact
2. Create new `HeroVariants` alongside it
3. Feature flag or gradual rollout (100% new, split between variants)
4. Monitor analytics for 1-2 weeks
5. Choose winning variant based on data
6. Deprecate losing variants, keep winner as new default
7. Remove old `HeroBanner` if new design wins

## Future Considerations

- After identifying winner, consider secondary A/B tests (e.g., CTA button text, verdict display format)
- Potentially extend variants to other sections of the site
- Consider user preference setting (let users choose their preferred layout)
- Test with different content types (tools vs awards)
