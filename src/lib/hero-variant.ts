export const HERO_VARIANTS = [
  'classic',
  'verdict-first',
  'single-line',
  'centered',
  'stacked',
  'editorial',
] as const;

export type HeroVariant = typeof HERO_VARIANTS[number];

const VARIANT_STORAGE_KEY = 'hero-variant';

/**
 * Get the hero variant for this session.
 * Uses localStorage to persist variant across visits.
 * Randomly assigns on first visit.
 */
export function getHeroVariant(): HeroVariant {
  if (typeof window === 'undefined') {
    return HERO_VARIANTS[0]; // Default for SSR
  }

  try {
    const stored = localStorage.getItem(VARIANT_STORAGE_KEY);
    if (stored && HERO_VARIANTS.includes(stored as HeroVariant)) {
      return stored as HeroVariant;
    }
  } catch (error) {
    console.warn('Failed to read hero variant from localStorage:', error);
  }

  // Random assignment
  const assigned = HERO_VARIANTS[Math.floor(Math.random() * HERO_VARIANTS.length)];

  try {
    localStorage.setItem(VARIANT_STORAGE_KEY, assigned);
  } catch (error) {
    console.warn('Failed to save hero variant to localStorage:', error);
  }

  return assigned;
}

/**
 * Track hero variant assignment in analytics
 */
export function trackVariantAssignment(variant: HeroVariant, slideCount: number, hasAward: boolean): void {
  if (typeof window === 'undefined') return;

  // Vercel Analytics
  if ('va' in window && typeof window.va === 'function') {
    window.va('event', {
      name: 'hero_variant_assigned',
      properties: {
        variant,
        slideCount,
        hasAward,
      },
    });
  }
}

/**
 * Track hero CTA click in analytics
 */
export function trackCTAClick(variant: HeroVariant, slideIndex: number, slideType: string): void {
  if (typeof window === 'undefined') return;

  if ('va' in window && typeof window.va === 'function') {
    window.va('event', {
      name: 'hero_cta_clicked',
      properties: {
        variant,
        slideIndex,
        slideType,
      },
    });
  }
}
