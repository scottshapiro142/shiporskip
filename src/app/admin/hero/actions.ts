'use server';

import { db } from '@/lib/db';
import { heroConfigurations, heroItems, heroVariants } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getHeroConfigurations(filters?: {
  status?: 'draft' | 'published' | 'scheduled' | 'archived';
  limit?: number;
}) {
  let query = db.select().from(heroConfigurations);

  if (filters?.status) {
    query = query.where(eq(heroConfigurations.status, filters.status));
  }

  query = query.orderBy(desc(heroConfigurations.createdAt));

  if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  return await query;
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
