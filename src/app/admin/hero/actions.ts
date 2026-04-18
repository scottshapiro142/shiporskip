'use server';

import { db } from '@/lib/db';
import { heroConfigurations, heroItems, heroVariants, heroAnalytics, tools, shippyAwards } from '@/lib/db/schema';
import { eq, desc, and, sql, gte, lte } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getHeroConfigurations(filters?: {
  status?: 'draft' | 'published' | 'scheduled' | 'archived';
  limit?: number;
}) {
  if (filters?.status) {
    if (filters?.limit) {
      return await db
        .select()
        .from(heroConfigurations)
        .where(eq(heroConfigurations.status, filters.status))
        .orderBy(desc(heroConfigurations.createdAt))
        .limit(filters.limit);
    }
    return await db
      .select()
      .from(heroConfigurations)
      .where(eq(heroConfigurations.status, filters.status))
      .orderBy(desc(heroConfigurations.createdAt));
  }

  if (filters?.limit) {
    return await db
      .select()
      .from(heroConfigurations)
      .orderBy(desc(heroConfigurations.createdAt))
      .limit(filters.limit);
  }

  return await db
    .select()
    .from(heroConfigurations)
    .orderBy(desc(heroConfigurations.createdAt));
}

export async function getHeroConfiguration(id: string) {
  const config = await db.query.heroConfigurations.findFirst({
    where: eq(heroConfigurations.id, id),
    with: {
      items: {
        orderBy: heroItems.position,
      },
      variants: true,
    },
  });

  if (!config) {
    throw new Error('Hero configuration not found');
  }

  return config;
}

export async function createHeroConfiguration() {
  const [config] = await db
    .insert(heroConfigurations)
    .values({
      status: 'draft',
      name: `Hero ${new Date().toLocaleDateString()}`,
    })
    .returning();

  // Create default variant distribution (auto)
  await db.insert(heroVariants).values({
    configId: config.id,
    variantType: 'auto',
    trafficPercentage: 100,
  });

  revalidatePath('/admin/hero');
  return config;
}

export async function updateHeroConfiguration(id: string, data: { name?: string }) {
  const [config] = await db
    .update(heroConfigurations)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(heroConfigurations.id, id))
    .returning();

  if (!config) {
    throw new Error('Hero configuration not found');
  }

  revalidatePath('/admin/hero');
  return config;
}

export async function deleteHeroConfiguration(id: string) {
  await db.delete(heroConfigurations).where(eq(heroConfigurations.id, id));
  revalidatePath('/admin/hero');
}

export async function publishHeroConfiguration(id: string) {
  // Get current published config
  const currentPublished = await db.query.heroConfigurations.findFirst({
    where: eq(heroConfigurations.status, 'published'),
    orderBy: desc(heroConfigurations.publishedAt),
  });

  // Archive current published config if exists
  if (currentPublished) {
    await db
      .update(heroConfigurations)
      .set({ status: 'archived' })
      .where(eq(heroConfigurations.id, currentPublished.id));
  }

  // Publish new config
  const [config] = await db
    .update(heroConfigurations)
    .set({
      status: 'published',
      publishedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(heroConfigurations.id, id))
    .returning();

  revalidatePath('/');
  revalidatePath('/admin/hero');
  return config;
}

export async function getLiveHeroConfig() {
  const config = await db.query.heroConfigurations.findFirst({
    where: eq(heroConfigurations.status, 'published'),
    with: {
      items: {
        orderBy: heroItems.position,
      },
      variants: true,
    },
    orderBy: desc(heroConfigurations.publishedAt),
  });

  if (!config) {
    throw new Error('No published hero configuration found');
  }

  return config;
}

export async function addHeroItem(
  configId: string,
  item: {
    type: 'tool' | 'award';
    slug: string;
    pool: 'tools' | 'awards';
  }
) {
  // Get current config to check pool limits
  const config = await getHeroConfiguration(configId);

  // Check pool limits
  const poolItems = config.items.filter((i) => i.pool === item.pool);
  const maxItems = item.pool === 'tools' ? 5 : 1;

  if (poolItems.length >= maxItems) {
    throw new Error(
      `${item.pool} pool is full (${maxItems}/${maxItems}). Remove an item first.`
    );
  }

  // Check for duplicates
  const duplicate = config.items.find(
    (i) => i.itemType === item.type && i.itemSlug === item.slug
  );

  if (duplicate) {
    throw new Error('This item is already in the pool.');
  }

  // Get next position
  const nextPosition = poolItems.length;

  // Add item
  const [heroItem] = await db
    .insert(heroItems)
    .values({
      configId,
      itemType: item.type,
      itemSlug: item.slug,
      pool: item.pool,
      position: nextPosition,
    })
    .returning();

  revalidatePath('/admin/hero');
  return heroItem;
}

export async function removeHeroItem(configId: string, itemId: string) {
  await db.delete(heroItems).where(eq(heroItems.id, itemId));

  // Reorder remaining items
  const config = await getHeroConfiguration(configId);
  const poolItems = config.items.filter((i) => i.configId === configId);

  for (let i = 0; i < poolItems.length; i++) {
    await db
      .update(heroItems)
      .set({ position: i })
      .where(eq(heroItems.id, poolItems[i].id));
  }

  revalidatePath('/admin/hero');
}

export async function reorderHeroItems(
  configId: string,
  items: Array<{ id: string; position: number }>
) {
  for (const item of items) {
    await db
      .update(heroItems)
      .set({ position: item.position })
      .where(eq(heroItems.id, item.id));
  }

  revalidatePath('/admin/hero');
}

export async function searchTools(query: string) {
  if (!query || query.length < 2) {
    return [];
  }

  const results = await db
    .select({
      id: tools.id,
      slug: tools.slug,
      name: tools.name,
      tagline: tools.tagline,
      category: tools.category,
      url: tools.url,
    })
    .from(tools)
    .where(
      sql`${tools.name} ILIKE ${'%' + query + '%'} OR ${
        tools.tagline
      } ILIKE ${'%' + query + '%'}`
    )
    .limit(20);

  return results;
}

export async function searchAwards(query: string) {
  if (!query || query.length < 2) {
    return [];
  }

  const results = await db
    .select({
      id: shippyAwards.id,
      slug: tools.slug,
      name: tools.name,
      tagline: tools.tagline,
      weekStart: shippyAwards.weekStart,
      year: shippyAwards.year,
    })
    .from(shippyAwards)
    .innerJoin(tools, eq(shippyAwards.toolId, tools.id))
    .where(
      sql`${tools.name} ILIKE ${'%' + query + '%'} OR ${
        tools.tagline
      } ILIKE ${'%' + query + '%'}`
    )
    .limit(20);

  return results;
}

export async function updateVariantDistribution(
  configId: string,
  variants: Array<{ variantType: string; trafficPercentage: number }>
) {
  // Validate percentages sum to 100%
  const totalPercentage = variants.reduce(
    (sum, v) => sum + v.trafficPercentage,
    0
  );

  if (totalPercentage !== 100) {
    throw new Error(
      `Variant distribution must sum to 100%. Current total: ${totalPercentage}%`
    );
  }

  // Validate each variant has valid percentage
  for (const variant of variants) {
    if (variant.trafficPercentage < 0 || variant.trafficPercentage > 100) {
      throw new Error(
        `Invalid percentage for variant ${variant.variantType}: ${variant.trafficPercentage}%. Must be between 0 and 100.`
      );
    }
  }

  // Delete existing variants for this config
  await db.delete(heroVariants).where(eq(heroVariants.configId, configId));

  // Insert new variants
  if (variants.length > 0) {
    await db.insert(heroVariants).values(
      variants.map((v) => ({
        configId,
        variantType: v.variantType,
        trafficPercentage: v.trafficPercentage,
      }))
    );
  }

  revalidatePath('/admin/hero');
  revalidatePath('/');
}

export async function forceVariant(configId: string, variantType: string) {
  // Delete existing variants for this config
  await db.delete(heroVariants).where(eq(heroVariants.configId, configId));

  // Set single forced variant with 100% traffic
  await db.insert(heroVariants).values({
    configId,
    variantType,
    trafficPercentage: 100,
  });

  revalidatePath('/admin/hero');
  revalidatePath('/');
}

export async function scheduleHeroConfiguration(
  configId: string,
  scheduledFor: Date
) {
  if (scheduledFor < new Date()) {
    throw new Error('Cannot schedule in the past. Choose a future date.');
  }

  const [config] = await db
    .update(heroConfigurations)
    .set({
      status: 'scheduled',
      scheduledFor,
      updatedAt: new Date(),
    })
    .where(eq(heroConfigurations.id, configId))
    .returning();

  revalidatePath('/admin/hero');
  return config;
}

export async function getScheduledConfigurations() {
  return await db
    .select()
    .from(heroConfigurations)
    .where(eq(heroConfigurations.status, 'scheduled'))
    .orderBy(heroConfigurations.scheduledFor);
}

// Analytics functions
export async function getHeroAnalytics(configId: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const analytics = await db
    .select()
    .from(heroAnalytics)
    .where(
      and(
        eq(heroAnalytics.configId, configId),
        gte(heroAnalytics.timestamp, startDate)
      )
    )
    .orderBy(desc(heroAnalytics.timestamp));

  return analytics;
}

export async function getHeroAnalyticsByVariant(configId: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const analytics = await db
    .select()
    .from(heroAnalytics)
    .where(
      and(
        eq(heroAnalytics.configId, configId),
        gte(heroAnalytics.timestamp, startDate)
      )
    )
    .orderBy(desc(heroAnalytics.timestamp));

  // Group by variant type
  const grouped = analytics.reduce((acc, row) => {
    if (!acc[row.variantType]) {
      acc[row.variantType] = {
        variantType: row.variantType,
        views: 0,
        clicks: 0,
        carouselNavs: 0,
        totalEvents: 0,
      };
    }

    acc[row.variantType].totalEvents++;

    if (row.eventType === 'view') {
      acc[row.variantType].views++;
    } else if (row.eventType === 'cta_click') {
      acc[row.variantType].clicks++;
    } else if (row.eventType === 'carousel_nav') {
      acc[row.variantType].carouselNavs++;
    }

    return acc;
  }, {} as Record<string, {
    variantType: string;
    views: number;
    clicks: number;
    carouselNavs: number;
    totalEvents: number;
  }>);

  // Convert to array and calculate CTR
  return Object.values(grouped).map((variant) => ({
    ...variant,
    ctr: variant.views > 0 ? (variant.clicks / variant.views) * 100 : 0,
  }));
}

export async function getHeroAnalyticsSummary(configId: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const analytics = await db
    .select()
    .from(heroAnalytics)
    .where(
      and(
        eq(heroAnalytics.configId, configId),
        gte(heroAnalytics.timestamp, startDate)
      )
    );

  const summary = {
    totalViews: 0,
    totalClicks: 0,
    totalCarouselNavs: 0,
    uniqueSessions: new Set<string>(),
    topVariant: null as string | null,
  };

  const variantStats: Record<string, { views: number; clicks: number }> = {};

  for (const event of analytics) {
    if (event.sessionId) {
      summary.uniqueSessions.add(event.sessionId);
    }

    if (event.eventType === 'view') {
      summary.totalViews++;
    } else if (event.eventType === 'cta_click') {
      summary.totalClicks++;
    } else if (event.eventType === 'carousel_nav') {
      summary.totalCarouselNavs++;
    }

    // Track variant performance
    if (!variantStats[event.variantType]) {
      variantStats[event.variantType] = { views: 0, clicks: 0 };
    }

    if (event.eventType === 'view') {
      variantStats[event.variantType].views++;
    } else if (event.eventType === 'cta_click') {
      variantStats[event.variantType].clicks++;
    }
  }

  // Find top performing variant by CTR
  let topCtr = 0;
  for (const [variant, stats] of Object.entries(variantStats)) {
    const ctr = stats.views > 0 ? (stats.clicks / stats.views) * 100 : 0;
    if (ctr > topCtr && stats.views >= 10) { // Minimum 10 views to be considered
      topCtr = ctr;
      summary.topVariant = variant;
    }
  }

  return {
    totalViews: summary.totalViews,
    totalClicks: summary.totalClicks,
    totalCarouselNavs: summary.totalCarouselNavs,
    uniqueSessions: summary.uniqueSessions.size,
    ctr: summary.totalViews > 0 ? (summary.totalClicks / summary.totalViews) * 100 : 0,
    topVariant: summary.topVariant,
  };
}

export async function restorePreviousHero() {
  // Get current published config
  const currentPublished = await db
    .select()
    .from(heroConfigurations)
    .where(eq(heroConfigurations.status, 'published'))
    .orderBy(desc(heroConfigurations.publishedAt))
    .limit(1);

  if (!currentPublished.length) {
    throw new Error('No published hero configuration found');
  }

  // Archive current config
  await db
    .update(heroConfigurations)
    .set({ status: 'archived' })
    .where(eq(heroConfigurations.id, currentPublished[0].id));

  // Get most recent archived config (before the one we just archived)
  const previousConfigs = await db
    .select()
    .from(heroConfigurations)
    .where(eq(heroConfigurations.status, 'archived'))
    .orderBy(desc(heroConfigurations.publishedAt))
    .limit(2);

  // We need at least one previous archived config (excluding the one we just archived)
  if (previousConfigs.length < 2) {
    // If we only have one (the one we just archived), restore it
    await db
      .update(heroConfigurations)
      .set({
        status: 'published',
        publishedAt: new Date(),
      })
      .where(eq(heroConfigurations.id, previousConfigs[0].id));

    revalidatePath('/');
    revalidatePath('/admin/hero');

    return previousConfigs[0];
  }

  // Re-publish the previous config (second in list, since first is the one we just archived)
  await db
    .update(heroConfigurations)
    .set({
      status: 'published',
      publishedAt: new Date(),
    })
    .where(eq(heroConfigurations.id, previousConfigs[1].id));

  revalidatePath('/');
  revalidatePath('/admin/hero');

  return previousConfigs[1];
}
