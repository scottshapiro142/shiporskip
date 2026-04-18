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
const CONFIG_VARIANT_KEY = 'hero-config-variant';

/**
 * Get the hero variant for this session.
 * Uses localStorage to persist variant across visits.
 * Randomly assigns on first visit.
 */
export function getHeroVariant(): HeroVariant {
  if (typeof window === 'undefined') {
    return HERO_VARIANTS[0]; // Default for SSR
  }

  // First check if there's a config-assigned variant
  try {
    const configVariant = localStorage.getItem(CONFIG_VARIANT_KEY);
    if (configVariant && HERO_VARIANTS.includes(configVariant as HeroVariant)) {
      return configVariant as HeroVariant;
    }
  } catch (error) {
    console.warn('Failed to read config variant from localStorage:', error);
  }

  // Fall back to stored variant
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
 * Set the hero variant from database configuration.
 * This overrides the random assignment and persists across visits.
 */
export function setConfiguredVariant(variant: HeroVariant): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(CONFIG_VARIANT_KEY, variant);
  } catch (error) {
    console.warn('Failed to save config variant to localStorage:', error);
  }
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
