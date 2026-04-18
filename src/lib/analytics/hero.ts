/**
 * Analytics tracking for hero section interactions
 */

export type HeroEventType = 'view' | 'cta_click' | 'carousel_nav';

export interface HeroEvent {
  type: HeroEventType;
  variant: string;
  sessionId: string;
  timestamp: number;
  slideIndex?: number;
  slideSlug?: string;
  slideType?: string;
  ctaText?: string;
  fromIndex?: number;
  toIndex?: number;
}

const SESSION_STORAGE_KEY = 'hero-session-id';

/**
 * Get or create a session ID for analytics tracking
 * Uses crypto.randomUUID() and persists in sessionStorage
 */
export function getSessionId(): string {
  if (typeof window === 'undefined') {
    return 'server-side';
  }

  try {
    // Try to get existing session ID
    let sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (!sessionId) {
      // Create new session ID using crypto.randomUUID()
      sessionId = crypto.randomUUID();
      sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }

    return sessionId;
  } catch (error) {
    console.warn('Failed to get/create session ID:', error);
    // Fallback to timestamp-based ID
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Track a hero analytics event
 * Sends event to Vercel Analytics if available and stores in localStorage
 */
export function trackHeroEvent(event: HeroEvent): void {
  if (typeof window === 'undefined') return;

  // Send to Vercel Analytics
  if ('va' in window && typeof window.va === 'function') {
    window.va('event', {
      name: `hero_${event.type}`,
      properties: {
        variant: event.variant,
        sessionId: event.sessionId,
        timestamp: event.timestamp,
        slideIndex: event.slideIndex,
        slideSlug: event.slideSlug,
        slideType: event.slideType,
        ctaText: event.ctaText,
        fromIndex: event.fromIndex,
        toIndex: event.toIndex,
      },
    });
  }

  // Also track in custom analytics storage for dashboard
  try {
    const events = getHeroAnalytics();
    events.push(event);

    // Keep only last 100 events to prevent storage overflow
    const trimmedEvents = events.slice(-100);
    localStorage.setItem('hero-analytics-events', JSON.stringify(trimmedEvents));
  } catch (error) {
    console.warn('Failed to store analytics event:', error);
  }

  // Send to database for persistent analytics
  // The API will automatically use the current published config if none is provided
  fetch('/api/analytics/hero', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      variantType: event.variant,
      slideIndex: event.slideIndex || 0,
      slideType: event.slideType || 'tool',
      eventType: event.type,
      sessionId: event.sessionId,
      timestamp: new Date(event.timestamp).toISOString(),
    }),
  }).catch((err) => {
    // Silent fail - don't break UX
    console.error('Failed to send analytics to database:', err);
  });
}

/**
 * Get all stored hero analytics events
 * Returns array of events from localStorage
 */
export function getHeroAnalytics(): HeroEvent[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = localStorage.getItem('hero-analytics-events');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to read analytics events:', error);
    return [];
  }
}

/**
 * Clear stored analytics events
 */
export function clearHeroAnalytics(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem('hero-analytics-events');
  } catch (error) {
    console.warn('Failed to clear analytics events:', error);
  }
}

/**
 * Track hero view event
 * Called when hero component mounts
 */
export function trackHeroView(
  variant: string,
  slideCount: number,
  hasAward: boolean
): void {
  const sessionId = getSessionId();

  trackHeroEvent({
    type: 'view',
    variant,
    sessionId,
    timestamp: Date.now(),
    slideType: hasAward ? 'award' : 'tool',
  });
}

/**
 * Track hero CTA click event
 * Called when user clicks a CTA button
 */
export function trackHeroCTAClick(
  variant: string,
  slideIndex: number,
  slideSlug: string,
  slideType: string,
  ctaText: string
): void {
  const sessionId = getSessionId();

  trackHeroEvent({
    type: 'cta_click',
    variant,
    sessionId,
    timestamp: Date.now(),
    slideIndex,
    slideSlug,
    slideType,
    ctaText,
  });
}

/**
 * Track hero carousel navigation event
 * Called when user navigates between slides
 */
export function trackHeroCarouselNav(
  variant: string,
  fromIndex: number,
  toIndex: number
): void {
  const sessionId = getSessionId();

  trackHeroEvent({
    type: 'carousel_nav',
    variant,
    sessionId,
    timestamp: Date.now(),
    fromIndex,
    toIndex,
  });
}

/**
 * Get analytics summary for dashboard
 * Aggregates events by type and variant
 */
export interface HeroAnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  totalNavigations: number;
  variantBreakdown: {
    [variant: string]: {
      views: number;
      clicks: number;
      clickThroughRate: number;
    };
  };
  topSlides: {
    slug: string;
    clicks: number;
  }[];
}

export function getHeroAnalyticsSummary(): HeroAnalyticsSummary {
  const events = getHeroAnalytics();

  const summary: HeroAnalyticsSummary = {
    totalViews: 0,
    totalClicks: 0,
    totalNavigations: 0,
    variantBreakdown: {},
    topSlides: [],
  };

  const slideClicks: { [slug: string]: number } = {};
  const variantViews: { [variant: string]: number } = {};
  const variantClicks: { [variant: string]: number } = {};

  events.forEach(event => {
    switch (event.type) {
      case 'view':
        summary.totalViews++;
        variantViews[event.variant] = (variantViews[event.variant] || 0) + 1;
        break;
      case 'cta_click':
        summary.totalClicks++;
        variantClicks[event.variant] = (variantClicks[event.variant] || 0) + 1;
        if (event.slideSlug) {
          slideClicks[event.slideSlug] = (slideClicks[event.slideSlug] || 0) + 1;
        }
        break;
      case 'carousel_nav':
        summary.totalNavigations++;
        break;
    }
  });

  // Calculate variant breakdown
  Object.keys(variantViews).forEach(variant => {
    const views = variantViews[variant] || 0;
    const clicks = variantClicks[variant] || 0;
    summary.variantBreakdown[variant] = {
      views,
      clicks,
      clickThroughRate: views > 0 ? (clicks / views) * 100 : 0,
    };
  });

  // Get top slides
  summary.topSlides = Object.entries(slideClicks)
    .map(([slug, clicks]) => ({ slug, clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 10);

  return summary;
}
