# Hero Banner Admin Interface Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a comprehensive admin interface at `/admin/hero` for managing hero banner content, including manual selection of featured tools/awards, variant control, scheduling, and analytics.

**Architecture:** Next.js App Router with Server Actions for backend, PostgreSQL for data storage, React components for UI. Two-phase implementation: core CRUD + publishing (Phase 1), then scheduling + analytics (Phase 2).

**Tech Stack:** Next.js 15, PostgreSQL, Drizzle ORM, shadcn/ui, Framer Motion, Recharts

---

## File Structure

### New Files to Create

**Database Schema & Migrations:**
- `src/lib/db/schema/hero.ts` - Hero tables schema definitions
- `src/lib/db/migrations/xxx_create_hero_tables.sql` - Migration SQL

**Server Actions (Backend):**
- `src/app/admin/hero/actions.ts` - All hero-related Server Actions
- `src/lib/hero-config.ts` - Helper functions for hero config management

**Admin Pages:**
- `src/app/admin/hero/page.tsx` - Main admin page with tabs
- `src/app/admin/hero/components/tools-pool.tsx` - Tools pool management
- `src/app/admin/hero/components/awards-pool.tsx` - Awards pool management
- `src/app/admin/hero/components/variants-tab.tsx` - Variant control
- `src/app/admin/hero/components/overview-tab.tsx` - Overview dashboard
- `src/app/admin/hero/components/schedule-tab.tsx` - Scheduling calendar
- `src/app/admin/hero/components/analytics-tab.tsx` - Analytics dashboard

**Shared Components:**
- `src/components/admin/hero-item-card.tsx` - Reusable item card component
- `src/components/admin/hero-pool.tsx` - Generic pool component
- `src/components/admin/variant-preview.tsx` - Variant preview modal

**Analytics:**
- `src/lib/analytics/hero.ts` - Analytics tracking and queries

### Files to Modify

**Existing:**
- `src/lib/db/schema.ts` - Import and register hero schemas
- `src/lib/db/queries.ts` - Add hero-related queries
- `src/app/page.tsx` - Update to use live hero config
- `src/components/hero/hero-variants.tsx` - Update to read from config
- `src/app/admin/page.tsx` - Add link to hero admin

---

## Phase 1: Core Features (Database, API, Basic UI)

### Task 1: Create Database Schema

**Files:**
- Create: `src/lib/db/schema/hero.ts`
- Modify: `src/lib/db/schema.ts`

- [ ] **Step 1: Write schema definitions**

```typescript
// src/lib/db/schema/hero.ts
import { pgTable, uuid, varchar, timestamp, integer, text, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';

export const heroConfigurations = pgTable('hero_configurations', {
  id: uuid('id').primaryKey().defaultRandom(),
  status: varchar('status', { enum: ['draft', 'published', 'scheduled', 'archived'] }).notNull(),
  scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdBy: uuid('created_by').references(() => users.id),
  name: varchar('name', { length: 255 }),
});

export const heroItems = pgTable('hero_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  configId: uuid('config_id').notNull().references(() => heroConfigurations.id, { onDelete: 'cascade' }),
  itemType: varchar('item_type', { enum: ['tool', 'award'] }).notNull(),
  itemSlug: varchar('item_slug', { length: 255 }).notNull(),
  position: integer('position').notNull(),
  pool: varchar('pool', { enum: ['tools', 'awards'] }).notNull(),
});

export const heroVariants = pgTable('hero_variants', {
  id: uuid('id').primaryKey().defaultRandom(),
  configId: uuid('config_id').notNull().references(() => heroConfigurations.id, { onDelete: 'cascade' }),
  variantType: varchar('variant_type', { length: 20 }).notNull(),
  trafficPercentage: integer('traffic_percentage').default(0).notNull(),
});

export const heroAnalytics = pgTable('hero_analytics', {
  id: uuid('id').primaryKey().defaultRandom(),
  configId: uuid('config_id').references(() => heroConfigurations.id),
  variantType: varchar('variant_type', { length: 20 }).notNull(),
  slideIndex: integer('slide_index').notNull(),
  slideType: varchar('slide_type', { enum: ['tool', 'award'] }).notNull(),
  eventType: varchar('event_type', { enum: ['view', 'cta_click', 'carousel_nav'] }).notNull(),
  sessionId: uuid('session_id'),
  timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow().notNull(),
});

export const heroConfigurationRelations = relations(heroConfigurations, ({ many }) => ({
  items: many(heroItems),
  variants: many(heroVariants),
}));

export const heroItemRelations = relations(heroItems, ({ one }) => ({
  configuration: one(heroConfigurations, {
    fields: [heroItems.configId],
    references: [heroConfigurations.id],
  }),
}));

export const heroVariantRelations = relations(heroVariants, ({ one }) => ({
  configuration: one(heroConfigurations, {
    fields: [heroVariants.configId],
    references: [heroConfigurations.id],
  }),
}));
```

- [ ] **Step 2: Import schemas in main schema file**

```typescript
// Add to src/lib/db/schema.ts
export * from './schema/hero';
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/db/schema/hero.ts src/lib/db/schema.ts
git commit -m "feat: add hero database schema definitions"
```

### Task 2: Generate and Run Migration

**Files:**
- Create: `drizzle/xxx_create_hero_tables.sql` (generated)
- Modify: `drizzle.config.ts` (if needed)

- [ ] **Step 1: Generate migration**

```bash
npx drizzle-kit generate
```

Expected: Creates new migration file in `drizzle/` directory

- [ ] **Step 2: Review generated migration SQL**

Look for file in `drizzle/` directory, verify it creates all 4 tables with correct columns and indexes

- [ ] **Step 3: Run migration**

```bash
npx drizzle-kit push
```

Expected: "Migration completed successfully" and tables exist in database

- [ ] **Step 4: Verify tables exist**

```bash
psql $DATABASE_URL -c "\dt hero_*"
```

Expected output: Lists hero_analytics, hero_configurations, hero_items, hero_variants

- [ ] **Step 5: Commit**

```bash
git add drizzle/
git commit -m "feat: create hero database tables"
```

### Task 3: Create Server Actions - Configuration CRUD

**Files:**
- Create: `src/app/admin/hero/actions.ts`

- [ ] **Step 1: Write action stubs with imports**

```typescript
// src/app/admin/hero/actions.ts
'use server';

import { db } from '@/lib/db';
import { heroConfigurations, heroItems, heroVariants } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getHeroConfigurations(filters?: {
  status?: 'draft' | 'published' | 'scheduled' | 'archived';
  limit?: number;
}) {
  // Implementation in next step
}

export async function getHeroConfiguration(id: string) {
  // Implementation in next step
}

export async function createHeroConfiguration() {
  // Implementation in next step
}

export async function updateHeroConfiguration(id: string, data: { name?: string }) {
  // Implementation in next step
}

export async function deleteHeroConfiguration(id: string) {
  // Implementation in next step
}

export async function publishHeroConfiguration(id: string) {
  // Implementation in next step
}

export async function getLiveHeroConfig() {
  // Implementation in next step
}
```

- [ ] **Step 2: Implement getHeroConfigurations**

```typescript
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
```

- [ ] **Step 3: Implement getHeroConfiguration with items**

```typescript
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
```

- [ ] **Step 4: Implement createHeroConfiguration**

```typescript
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
```

- [ ] **Step 5: Implement updateHeroConfiguration**

```typescript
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
```

- [ ] **Step 6: Implement deleteHeroConfiguration**

```typescript
export async function deleteHeroConfiguration(id: string) {
  await db.delete(heroConfigurations).where(eq(heroConfigurations.id, id));
  revalidatePath('/admin/hero');
}
```

- [ ] **Step 7: Implement publishHeroConfiguration**

```typescript
export async function publishHeroConfiguration(id: string) {
  // Archive current published config
  await db
    .update(heroConfigurations)
    .set({ status: 'archived' })
    .where(eq(heroConfigurations.status, 'published'));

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
```

- [ ] **Step 8: Implement getLiveHeroConfig**

```typescript
export async function getLiveHeroConfig() {
  const config = await db.query.heroConfigurations.findFirst({
    where: eq(heroConfigurations.status, 'published'),
    with: {
      items: {
        orderBy: heroItems.position,
      },
      variants: true,
    },
    orderBy: [desc(heroConfigurations.publishedAt)],
  });

  return config;
}
```

- [ ] **Step 9: Commit**

```bash
git add src/app/admin/hero/actions.ts
git commit -m "feat: implement hero configuration CRUD actions"
```

### Task 4: Create Server Actions - Item Management

**Files:**
- Modify: `src/app/admin/hero/actions.ts`

- [ ] **Step 1: Add item management action stubs**

```typescript
// Add to src/app/admin/hero/actions.ts

export async function addHeroItem(
  configId: string,
  item: {
    type: 'tool' | 'award';
    slug: string;
    pool: 'tools' | 'awards';
  }
) {
  // Implementation in next step
}

export async function removeHeroItem(configId: string, itemId: string) {
  // Implementation in next step
}

export async function reorderHeroItems(
  configId: string,
  items: Array<{ id: string; position: number }>
) {
  // Implementation in next step
}

export async function searchTools(query: string) {
  // Implementation in next step
}

export async function searchAwards(query: string) {
  // Implementation in next step
}
```

- [ ] **Step 2: Implement addHeroItem with validation**

```typescript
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
```

- [ ] **Step 3: Implement removeHeroItem**

```typescript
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
```

- [ ] **Step 4: Implement reorderHeroItems**

```typescript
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
```

- [ ] **Step 5: Implement searchTools**

```typescript
import { tools } from '@/lib/db/schema';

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
```

- [ ] **Step 6: Implement searchAwards**

```typescript
import { shippyAwards } from '@/lib/db/schema';

export async function searchAwards(query: string) {
  if (!query || query.length < 2) {
    return [];
  }

  const results = await db
    .select({
      id: shippyAwards.id,
      slug: shippyAwards.slug,
      name: shippyAwards.name,
      tagline: shippyAwards.tagline,
      weekStart: shippyAwards.weekStart,
      year: shippyAwards.year,
    })
    .from(shippyAwards)
    .where(
      sql`${shippyAwards.name} ILIKE ${'%' + query + '%'} OR ${
        shippyAwards.tagline
      } ILIKE ${'%' + query + '%'}`
    )
    .limit(20);

  return results;
}
```

- [ ] **Step 7: Add sql import**

```typescript
// At top of src/app/admin/hero/actions.ts
import { sql } from 'drizzle-orm';
import { tools, shippyAwards } from '@/lib/db/schema';
```

- [ ] **Step 8: Commit**

```bash
git add src/app/admin/hero/actions.ts
git commit -m "feat: implement hero item management actions"
```

### Task 5: Create Server Actions - Variant Management

**Files:**
- Modify: `src/app/admin/hero/actions.ts`

- [ ] **Step 1: Add variant action stubs**

```typescript
// Add to src/app/admin/hero/actions.ts

export async function updateVariantDistribution(
  configId: string,
  variants: Array<{ type: string; percentage: number }>
) {
  // Implementation in next step
}

export async function forceVariant(configId: string, variant: string) {
  // Implementation in next step
}
```

- [ ] **Step 2: Implement updateVariantDistribution**

```typescript
export async function updateVariantDistribution(
  configId: string,
  variants: Array<{ type: string; percentage: number }>
) {
  // Validate percentages sum to 100
  const total = variants.reduce((sum, v) => sum + v.percentage, 0);
  if (total !== 100 && total !== 0) {
    throw new Error('Variant percentages must sum to 100%');
  }

  // Delete existing variants
  await db.delete(heroVariants).where(eq(heroVariants.configId, configId));

  // Insert new variants
  for (const variant of variants) {
    await db.insert(heroVariants).values({
      configId,
      variantType: variant.type,
      trafficPercentage: variant.percentage,
    });
  }

  revalidatePath('/admin/hero');
}
```

- [ ] **Step 3: Implement forceVariant**

```typescript
export async function forceVariant(configId: string, variant: string) {
  // Delete existing variants
  await db.delete(heroVariants).where(eq(heroVariants.configId, configId));

  // Set forced variant
  await db.insert(heroVariants).values({
    configId,
    variantType: variant,
    trafficPercentage: 100,
  });

  revalidatePath('/admin/hero');
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/actions.ts
git commit -m "feat: implement variant management actions"
```

### Task 6: Create Admin Page Layout

**Files:**
- Create: `src/app/admin/hero/page.tsx`
- Modify: `src/app/admin/page.tsx` (add link)

- [ ] **Step 1: Create basic admin page with tabs**

```typescript
// src/app/admin/hero/page.tsx
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';

export default function HeroAdminPage() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="size-4" />
            Back to Admin
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            Hero Banner Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage featured tools, awards, and hero variants
          </p>
        </div>
        <Button>
          <Plus className="size-4 mr-2" />
          New Draft
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tools">Tools Pool</TabsTrigger>
          <TabsTrigger value="awards">Awards Pool</TabsTrigger>
          <TabsTrigger value="variants">Variants</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Overview content coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tools">
          <Card>
            <CardHeader>
              <CardTitle>Tools Pool</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Tools pool coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="awards">
          <Card>
            <CardHeader>
              <CardTitle>Awards Pool</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Awards pool coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="variants">
          <Card>
            <CardHeader>
              <CardTitle>Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Variants coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

- [ ] **Step 2: Add link to hero admin from main admin page**

```typescript
// Add to src/app/admin/page.tsx header section
<Link
  href="/admin/hero"
  className="flex items-center gap-2 text-sm bg-foreground text-background px-4 py-2 rounded-md hover:bg-foreground/90 transition-colors"
>
  <Trophy className="size-4" />
  Hero Admin
</Link>
```

- [ ] **Step 3: Test navigation**

Run dev server: `npm run dev`
Visit: `http://localhost:3000/admin/hero`
Expected: Page loads with tabs visible

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/page.tsx src/app/admin/page.tsx
git commit -m "feat: create hero admin page layout with tabs"
```

### Task 7: Implement Overview Tab

**Files:**
- Create: `src/app/admin/hero/components/overview-tab.tsx`

- [ ] **Step 1: Create overview tab component**

```typescript
// src/app/admin/hero/components/overview-tab.tsx
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getHeroConfigurations,
  getLiveHeroConfig,
} from '../actions';
import { ExternalLink, Clock, CheckCircle } from 'lucide-react';

export function OverviewTab() {
  const [liveConfig, setLiveConfig] = useState<any>(null);
  const [draftConfigs, setDraftConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [live, drafts] = await Promise.all([
          getLiveHeroConfig(),
          getHeroConfigurations({ status: 'draft', limit: 5 }),
        ]);
        setLiveConfig(live);
        setDraftConfigs(drafts);
      } catch (error) {
        console.error('Failed to load hero data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Live Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="size-5 text-green-500" />
            Currently Live
          </CardTitle>
        </CardHeader>
        <CardContent>
          {liveConfig ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{liveConfig.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Published {new Date(liveConfig.publishedAt).toLocaleString()}
                  </p>
                </div>
                <Badge variant="default">Live</Badge>
              </div>

              <div className="flex gap-4 text-sm">
                <span>
                  <strong>{liveConfig.items?.filter((i: any) => i.pool === 'tools').length}</strong> tools
                </span>
                <span>
                  <strong>{liveConfig.items?.filter((i: any) => i.pool === 'awards').length}</strong> awards
                </span>
              </div>

              <Button variant="outline" size="sm" asChild>
                <a href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4 mr-2" />
                  View Live Site
                </a>
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground">No live configuration found.</p>
          )}
        </CardContent>
      </Card>

      {/* Drafts */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Drafts</CardTitle>
        </CardHeader>
        <CardContent>
          {draftConfigs.length > 0 ? (
            <div className="space-y-3">
              {draftConfigs.map((config) => (
                <div
                  key={config.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="size-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{config.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Created {new Date(config.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">Draft</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No drafts yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Update admin page to use OverviewTab**

```typescript
// Update src/app/admin/hero/page.tsx
import { OverviewTab } from './components/overview-tab';

// Replace tabs content for overview:
<TabsContent value="overview">
  <OverviewTab />
</TabsContent>
```

- [ ] **Step 3: Test overview tab**

Visit: `http://localhost:3000/admin/hero`
Expected: Shows live config status and drafts

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/components/overview-tab.tsx src/app/admin/hero/page.tsx
git commit -m "feat: implement overview tab with live status"
```

### Task 8: Create Reusable Hero Item Card Component

**Files:**
- Create: `src/components/admin/hero-item-card.tsx`

- [ ] **Step 1: Create item card component**

```typescript
// src/components/admin/hero-item-card.tsx
'use client';

import { ToolIcon } from '@/components/tool-icon';
import { Trophy, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface HeroItemCardProps {
  item: {
    id: string;
    itemType: 'tool' | 'award';
    itemSlug: string;
    position: number;
    pool: 'tools' | 'awards';
    name?: string;
    tagline?: string;
    category?: string;
    weekStart?: string;
    year?: number;
    shipCount?: number;
    totalReviews?: number;
  };
  onRemove: (itemId: string) => void;
}

export function HeroItemCard({ item, onRemove }: HeroItemCardProps) {
  return (
    <div className="flex items-start gap-3 p-3 border rounded-lg bg-card">
      {/* Icon */}
      {item.itemType === 'tool' ? (
        <div className="size-12 rounded-lg bg-muted shrink-0 flex items-center justify-center overflow-hidden">
          <ToolIcon
            url={item.name ? `https://${item.name.toLowerCase()}.com` : ''}
            name={item.name || ''}
            size={64}
            className="size-8 object-contain"
          />
        </div>
      ) : (
        <div className="size-12 rounded-lg bg-amber-500/10 border border-amber-500/30 shrink-0 flex items-center justify-center">
          <Trophy className="size-6 text-amber-500" />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{item.name || item.itemSlug}</p>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {item.tagline || item.weekStart || 'No description'}
        </p>
        {item.category && (
          <Badge variant="outline" className="text-[10px] mt-1">
            {item.category}
          </Badge>
        )}
        {item.shipCount !== undefined && (
          <div className="text-[10px] text-muted-foreground mt-1">
            🚀 {item.shipCount}/{item.totalReviews || 0}
          </div>
        )}
      </div>

      {/* Remove button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onRemove(item.id)}
        className="shrink-0 h-8 w-8 p-0"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/admin/hero-item-card.tsx
git commit -m "feat: add reusable hero item card component"
```

### Task 9: Implement Tools Pool Tab

**Files:**
- Create: `src/app/admin/hero/components/tools-pool.tsx`

- [ ] **Step 1: Create tools pool component**

```typescript
// src/app/admin/hero/components/tools-pool.tsx
'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { HeroItemCard } from '@/components/admin/hero-item-card';
import {
  getHeroConfiguration,
  addHeroItem,
  removeHeroItem,
  reorderHeroItems,
  searchTools,
  createHeroConfiguration,
  publishHeroConfiguration,
} from '../actions';
import { Search, Plus, Save, Eye, Rocket } from 'lucide-react';

export function ToolsPool() {
  const [configId, setConfigId] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Load or create draft config
  useEffect(() => {
    async function loadConfig() {
      setLoading(true);
      try {
        // Try to get existing draft
        const configs = await getHeroConfigurations({
          status: 'draft',
          limit: 1,
        });

        let config;
        if (configs.length > 0) {
          config = configs[0];
        } else {
          // Create new draft
          config = await createHeroConfiguration();
        }

        setConfigId(config.id);
        setItems(config.items?.filter((i: any) => i.pool === 'tools') || []);
      } catch (error) {
        console.error('Failed to load config:', error);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Search tools
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        const results = await searchTools(searchQuery);
        setSearchResults(results);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleAddTool = async (slug: string) => {
    if (!configId) return;

    try {
      const item = await addHeroItem(configId, {
        type: 'tool',
        slug,
        pool: 'tools',
      });

      // Refresh config
      const config = await getHeroConfiguration(configId);
      setItems(config.items?.filter((i: any) => i.pool === 'tools') || []);

      // Clear search
      setSearchQuery('');
      setSearchResults([]);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!configId) return;

    try {
      await removeHeroItem(configId, itemId);

      // Refresh config
      const config = await getHeroConfiguration(configId);
      setItems(config.items?.filter((i: any) => i.pool === 'tools') || []);
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  const handlePublish = async () => {
    if (!configId) return;

    if (!confirm('Publish this hero configuration? This will replace the current live hero.')) {
      return;
    }

    try {
      await publishHeroConfiguration(configId);
      alert('Hero published successfully!');
      window.location.reload();
    } catch (error) {
      console.error('Failed to publish:', error);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const poolFull = items.length >= 5;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Search and Browse */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold mb-2">Search Tools</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, tagline, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {searchResults.length > 0 && (
          <ScrollArea className="h-[500px] border rounded-lg">
            <div className="p-4 space-y-2">
              {searchResults.map((tool) => {
                const isAdded = items.some((i) => i.itemSlug === tool.slug);
                return (
                  <div
                    key={tool.slug}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="size-10 rounded-lg bg-muted shrink-0 flex items-center justify-center overflow-hidden">
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${new URL(tool.url).hostname}&sz=32`}
                          alt=""
                          className="size-6"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{tool.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {tool.tagline}
                        </p>
                        <Badge variant="outline" className="text-[10px] mt-1">
                          {tool.category}
                        </Badge>
                      </div>
                    </div>
                    {isAdded ? (
                      <Badge variant="secondary">✓ Added</Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleAddTool(tool.slug)}
                        disabled={poolFull}
                      >
                        <Plus className="size-4 mr-1" />
                        Add
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Right: Featured Pool */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            Featured Tools ({items.length}/5)
          </h3>
          {!poolFull && <Badge variant="secondary">{5 - items.length} slots left</Badge>}
          {poolFull && <Badge variant="destructive">Pool full</Badge>}
        </div>

        <div className="border rounded-lg p-4 space-y-3 min-h-[500px]">
          {items.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <Rocket className="size-8 mx-auto mb-2 opacity-50" />
              <p>No tools featured yet</p>
              <p className="text-xs">Search and add tools to get started</p>
            </div>
          ) : (
            items.map((item) => (
              <HeroItemCard
                key={item.id}
                item={item}
                onRemove={handleRemoveItem}
              />
            ))
          )}
        </div>

        {items.length > 0 && (
          <Button onClick={handlePublish} className="w-full">
            Publish Hero
          </Button>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Update admin page to use ToolsPool**

```typescript
// Update src/app/admin/hero/page.tsx
import { ToolsPool } from './components/tools-pool';

// Replace tabs content for tools:
<TabsContent value="tools">
  <ToolsPool />
</TabsContent>
```

- [ ] **Step 3: Test tools pool**

Visit: `http://localhost:3000/admin/hero`
Click "Tools Pool" tab
Expected: Can search for tools, add to pool, remove from pool

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/components/tools-pool.tsx src/app/admin/hero/page.tsx
git commit -m "feat: implement tools pool with search and management"
```

### Task 10: Implement Awards Pool Tab

**Files:**
- Create: `src/app/admin/hero/components/awards-pool.tsx`

- [ ] **Step 1: Create awards pool component**

```typescript
// src/app/admin/hero/components/awards-pool.tsx
'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { HeroItemCard } from '@/components/admin/hero-item-card';
import {
  getHeroConfiguration,
  addHeroItem,
  removeHeroItem,
  searchAwards,
  createHeroConfiguration,
} from '../actions';
import { Search, Plus, Trophy } from 'lucide-react';

export function AwardsPool() {
  const [configId, setConfigId] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadConfig() {
      setLoading(true);
      try {
        const configs = await getHeroConfiguration({
          status: 'draft',
          limit: 1,
        });

        let config;
        if (configs.length > 0) {
          config = configs[0];
        } else {
          config = await createHeroConfiguration();
        }

        setConfigId(config.id);
        setItems(config.items?.filter((i: any) => i.pool === 'awards') || []);
      } catch (error) {
        console.error('Failed to load config:', error);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        const results = await searchAwards(searchQuery);
        setSearchResults(results);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleAddAward = async (slug: string) => {
    if (!configId) return;

    try {
      await addHeroItem(configId, {
        type: 'award',
        slug,
        pool: 'awards',
      });

      const config = await getHeroConfiguration(configId);
      setItems(config.items?.filter((i: any) => i.pool === 'awards') || []);

      setSearchQuery('');
      setSearchResults([]);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!configId) return;

    try {
      await removeHeroItem(configId, itemId);

      const config = await getHeroConfiguration(configId);
      setItems(config.items?.filter((i: any) => i.pool === 'awards') || []);
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const poolFull = items.length >= 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <h3 className="text-sm font-semibold">Search Awards</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search awards by name or tagline..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {searchResults.length > 0 && (
          <ScrollArea className="h-[500px] border rounded-lg">
            <div className="p-4 space-y-2">
              {searchResults.map((award) => {
                const isAdded = items.some((i) => i.itemSlug === award.slug);
                return (
                  <div
                    key={award.slug}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="size-10 rounded-lg bg-amber-500/10 border border-amber-500/30 shrink-0 flex items-center justify-center">
                        <Trophy className="size-5 text-amber-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{award.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Week of {award.weekStart}, {award.year}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {award.tagline}
                        </p>
                      </div>
                    </div>
                    {isAdded ? (
                      <Button variant="outline" size="sm" disabled>
                        ✓ Added
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleAddAward(award.slug)}
                        disabled={poolFull}
                      >
                        <Plus className="size-4 mr-1" />
                        Add
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            Featured Awards ({items.length}/1)
          </h3>
          {poolFull && (
            <span className="text-xs text-muted-foreground">Pool full</span>
          )}
        </div>

        <div className="border rounded-lg p-4 space-y-3 min-h-[500px]">
          {items.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <Trophy className="size-8 mx-auto mb-2 opacity-50" />
              <p>No awards featured yet</p>
              <p className="text-xs">Search and add an award to get started</p>
            </div>
          ) : (
            items.map((item) => (
              <HeroItemCard
                key={item.id}
                item={item}
                onRemove={handleRemoveItem}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Update admin page**

```typescript
// Update src/app/admin/hero/page.tsx
import { AwardsPool } from './components/awards-pool';

<TabsContent value="awards">
  <AwardsPool />
</TabsContent>
```

- [ ] **Step 3: Test awards pool**

Visit: `http://localhost:3000/admin/hero`
Click "Awards Pool" tab
Expected: Can search and add awards (max 1)

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/components/awards-pool.tsx src/app/admin/hero/page.tsx
git commit -m "feat: implement awards pool with search and management"
```

### Task 11: Implement Variants Tab

**Files:**
- Create: `src/app/admin/hero/components/variants-tab.tsx`

- [ ] **Step 1: Create variants tab component**

```typescript
// src/app/admin/hero/components/variants-tab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getHeroConfiguration,
  updateVariantDistribution,
  forceVariant,
  createHeroConfiguration,
} from '../actions';
import { HERO_VARIANTS } from '@/lib/hero-variant';

export function VariantsTab() {
  const [configId, setConfigId] = useState<string | null>(null);
  const [variants, setVariants] = useState<Array<{ type: string; percentage: number }>>([]);
  const [isAuto, setIsAuto] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadConfig() {
      setLoading(true);
      try {
        const configs = await getHeroConfiguration({
          status: 'draft',
          limit: 1,
        });

        let config;
        if (configs.length > 0) {
          config = configs[0];
        } else {
          config = await createHeroConfiguration();
        }

        setConfigId(config.id);

        const variantSettings = config.variants || [];
        if (variantSettings.some((v: any) => v.variantType === 'auto')) {
          setIsAuto(true);
        } else {
          setVariants(
            variantSettings.map((v: any) => ({
              type: v.variantType,
              percentage: v.trafficPercentage,
            }))
          );
        }
      } catch (error) {
        console.error('Failed to load config:', error);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  const handlePercentageChange = (type: string, value: string) => {
    const newVariants = variants.map((v) =>
      v.type === type ? { ...v, percentage: parseInt(value) || 0 } : v
    );
    setVariants(newVariants);
  };

  const handleSave = async () => {
    if (!configId) return;

    if (!isAuto) {
      const total = variants.reduce((sum, v) => sum + v.percentage, 0);
      if (total !== 100) {
        alert(`Percentages must sum to 100%. Currently: ${total}%`);
        return;
      }
    }

    try {
      if (isAuto) {
        await updateVariantDistribution(configId, [
          { type: 'auto', percentage: 100 },
        ]);
      } else {
        await updateVariantDistribution(configId, variants);
      }
      alert('Variant distribution saved!');
    } catch (error) {
      console.error('Failed to save variants:', error);
    }
  };

  const handleForceVariant = async (variant: string) => {
    if (!configId) return;

    if (!confirm(`Force all users to see the "${variant}" variant?`)) {
      return;
    }

    try {
      await forceVariant(configId, variant);
      alert(`Variant set to "${variant}"`);
      // Reload to see changes
      window.location.reload();
    } catch (error) {
      console.error('Failed to force variant:', error);
    }
  };

  const handleSetAuto = () => {
    setIsAuto(true);
    setVariants([]);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Auto vs Manual */}
      <Card>
        <CardHeader>
          <CardTitle>Distribution Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Automatic (A/B Testing)</p>
                <p className="text-sm text-muted-foreground">
                  Randomly assign variants to users for testing
                </p>
              </div>
              <Button
                variant={isAuto ? 'default' : 'outline'}
                onClick={handleSetAuto}
              >
                {isAuto ? 'Active' : 'Enable'}
              </Button>
            </div>

            {!isAuto && (
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Current distribution:
                </p>
                <div className="space-y-3">
                  {HERO_VARIANTS.map((variant) => {
                    const current = variants.find((v) => v.type === variant);
                    return (
                      <div key={variant} className="flex items-center gap-4">
                        <Label className="w-32 capitalize">{variant}</Label>
                        <div className="flex items-center gap-2 flex-1">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={current?.percentage || 0}
                            onChange={(e) =>
                              handlePercentageChange(variant, e.target.value)
                            }
                            className="w-24"
                            disabled={isAuto}
                          />
                          <span className="text-sm text-muted-foreground">%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 text-sm">
                  <span className="font-medium">Total:</span>{' '}
                  {variants.reduce((sum, v) => sum + v.percentage, 0)}%
                  {variants.reduce((sum, v) => sum + v.percentage, 0) !== 100 && (
                    <Badge variant="destructive" className="ml-2">
                      Must be 100%
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Force Variant */}
      <Card>
        <CardHeader>
          <CardTitle>Force Single Variant</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Override distribution and show the same variant to all users. Use for
            emergencies or testing.
          </p>
          <div className="flex flex-wrap gap-2">
            {HERO_VARIANTS.map((variant) => (
              <Button
                key={variant}
                variant="outline"
                size="sm"
                onClick={() => handleForceVariant(variant)}
              >
                Force {variant}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg">
          Save Variant Settings
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Update admin page**

```typescript
// Update src/app/admin/hero/page.tsx
import { VariantsTab } from './components/variants-tab';

<TabsContent value="variants">
  <VariantsTab />
</TabsContent>
```

- [ ] **Step 3: Test variants tab**

Visit: `http://localhost:3000/admin/hero`
Click "Variants" tab
Expected: Can set auto mode or manual distribution, force variants

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/components/variants-tab.tsx src/app/admin/hero/page.tsx
git commit -m "feat: implement variants tab with distribution control"
```

### Task 12: Update Homepage to Use Live Hero Config

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/components/hero/hero-variants.tsx`

- [ ] **Step 1: Add getLiveHeroConfig query to queries.ts**

```typescript
// Add to src/lib/db/queries.ts
import { heroConfigurations, heroItems, heroVariants } from './schema';
import { getLiveHeroConfig as getLiveHeroConfigAction } from '@/app/admin/hero/actions';

export async function getLiveHeroSlides() {
  const config = await getLiveHeroConfigAction();

  if (!config) {
    // Fallback to automatic selection
    const [tools, featuredAward] = await Promise.all([
      getLatestTools(),
      getFeaturedShippyAward(),
    ]);

    const heroTools = tools.slice(0, 5).map((t) => {
      const shipCount = t.reviews.filter((r) => r.verdict === 'ship').length;
      const topReview = t.reviews[0];
      return {
        type: 'tool' as const,
        slug: t.slug,
        name: t.name,
        tagline: t.tagline,
        summary: t.summary,
        url: t.url,
        category: t.category,
        pricing: t.pricing,
        verdict: shipCount > t.reviews.length / 2 ? ('ship' as const) : ('skip' as const),
        shipCount,
        totalReviews: t.reviews.length,
        iconUrl: getToolIcon(t.url, 128),
        topQuote: topReview?.take ?? null,
        topReviewer: topReview?.reviewer.name ?? null,
      };
    });

    return featuredAward
      ? [
          {
            type: 'award' as const,
            slug: featuredAward.slug,
            name: featuredAward.name,
            tagline: featuredAward.tagline,
            url: featuredAward.url,
            weekStart: featuredAward.weekStart,
            year: featuredAward.year,
            displayTitle: featuredAward.displayTitle,
            panelistQuotes: featuredAward.panelistQuotes,
          },
          ...heroTools,
        ]
      : heroTools;
  }

  // Build slides from config
  const toolSlugs = config.items
    .filter((i: any) => i.itemType === 'tool' && i.pool === 'tools')
    .map((i: any) => i.itemSlug);

  const awardSlugs = config.items
    .filter((i: any) => i.itemType === 'award' && i.pool === 'awards')
    .map((i: any) => i.itemSlug);

  // Fetch full tool/award data
  const [toolsData, awardsData] = await Promise.all([
    getToolsBySlugs(toolSlugs),
    getAwardsBySlugs(awardSlugs),
  ]);

  // Combine into slide format
  const slides: any[] = [];

  // Add awards first
  for (const award of awardsData) {
    slides.push({
      type: 'award',
      slug: award.slug,
      name: award.name,
      tagline: award.tagline,
      url: award.url,
      weekStart: award.weekStart,
      year: award.year,
      displayTitle: award.displayTitle,
      panelistQuotes: award.panelistQuotes,
    });
  }

  // Add tools
  for (const tool of toolsData) {
    const shipCount = tool.reviews.filter((r: any) => r.verdict === 'ship').length;
    const topReview = tool.reviews[0];
    slides.push({
      type: 'tool',
      slug: tool.slug,
      name: tool.name,
      tagline: tool.tagline,
      summary: tool.summary,
      url: tool.url,
      category: tool.category,
      pricing: tool.pricing,
      verdict: shipCount > tool.reviews.length / 2 ? 'ship' : 'skip',
      shipCount,
      totalReviews: tool.reviews.length,
      iconUrl: getToolIcon(tool.url, 128),
      topQuote: topReview?.take ?? null,
      topReviewer: topReview?.reviewer.name ?? null,
    });
  }

  return slides;
}
```

- [ ] **Step 2: Add helper queries**

```typescript
// Add to src/lib/db/queries.ts

export async function getToolsBySlugs(slugs: string[]) {
  if (slugs.length === 0) return [];

  const tools = await db.query.tools.findMany({
    where: (tools, { inArray }) => inArray(tools.slug, slugs),
    with: {
      reviews: {
        with: {
          reviewer: true,
        },
      },
    },
  });

  // Return in the same order as slugs
  const slugMap = new Map(tools.map((t) => [t.slug, t]));
  return slugs.map((slug) => slugMap.get(slug)).filter(Boolean);
}

export async function getAwardsBySlugs(slugs: string[]) {
  if (slugs.length === 0) return [];

  const awards = await db.query.shippyAwards.findMany({
    where: (awards, { inArray }) => inArray(awards.slug, slugs),
  });

  const slugMap = new Map(awards.map((a) => [a.slug, a]));
  return slugs.map((slug) => slugMap.get(slug)).filter(Boolean);
}
```

- [ ] **Step 3: Update homepage to use new query**

```typescript
// Update src/app/page.tsx
import { getLiveHeroSlides } from '@/lib/db/queries';

export default async function Home() {
  const [heroSlides, newsArticles] = await Promise.all([
    getLiveHeroSlides(),
    getNewsArticles(),
  ]);

  // ... rest of component
}
```

- [ ] **Step 4: Update HeroVariants to respect variant config**

```typescript
// Update src/components/hero/hero-variants.tsx
import { getLiveHeroConfig } from '@/app/admin/hero/actions';

export function HeroVariants({ slides }: { slides: HeroSlide[] }) {
  const [variant, setVariant] = useState<HeroVariant | null>(null);

  useEffect(() => {
    async function loadVariant() {
      const config = await getLiveHeroConfig();

      if (config && config.variants && config.variants.length > 0) {
        const variantConfig = config.variants[0];

        if (variantConfig.variantType === 'auto') {
          // Use localStorage-based assignment
          setVariant(getHeroVariant());
        } else {
          // Use forced variant
          setVariant(variantConfig.variantType as HeroVariant);
        }
      } else {
        // Fallback to localStorage
        setVariant(getHeroVariant());
      }
    }
    loadVariant();
  }, []);

  // ... rest of component
}
```

- [ ] **Step 5: Test end-to-end**

1. Visit `http://localhost:3000/admin/hero`
2. Add tools to pool
3. Publish hero
4. Visit homepage
5. Expected: Hero shows published tools

- [ ] **Step 6: Commit**

```bash
git add src/lib/db/queries.ts src/app/page.tsx src/components/hero/hero-variants.tsx
git commit -m "feat: integrate hero config with homepage"
```

---

## Phase 2: Scheduling & Analytics

### Task 13: Implement Scheduling System

**Files:**
- Modify: `src/app/admin/hero/actions.ts`
- Create: `src/app/admin/hero/components/schedule-tab.tsx`

- [ ] **Step 1: Add scheduling Server Actions**

```typescript
// Add to src/app/admin/hero/actions.ts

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
```

- [ ] **Step 2: Create schedule tab component**

```typescript
// src/app/admin/hero/components/schedule-tab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getScheduledConfigurations,
  scheduleHeroConfiguration,
  getHeroConfigurations,
} from '../actions';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';

export function ScheduleTab() {
  const [scheduled, setScheduled] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const configs = await getScheduledConfigurations();
        setScheduled(configs);
      } catch (error) {
        console.error('Failed to load scheduled configs:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Configurations</CardTitle>
        </CardHeader>
        <CardContent>
          {scheduled.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No scheduled configurations
            </p>
          ) : (
            <div className="space-y-3">
              {scheduled.map((config) => (
                <div
                  key={config.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <Calendar className="size-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{config.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(config.scheduledFor).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">Scheduled</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Note about cron job */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Setup Required</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            Scheduled configurations require a cron job to auto-publish. Add this to
            your Vercel cron configuration:
          </p>
          <pre className="mt-2 p-2 bg-muted rounded text-xs">
            {`- cron: "* * * * *"\n  path: "/api/cron/hero-publish"`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Create cron API endpoint**

```typescript
// Create: src/app/api/cron/hero-publish/route.ts
import { publishHeroConfiguration } from '@/app/admin/hero/actions';
import { db } from '@/lib/db';
import { heroConfigurations } from '@/lib/db/schema';
import { eq, and, lte } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Find configs scheduled for now or earlier
    const configsToPublish = await db
      .select()
      .from(heroConfigurations)
      .where(
        and(
          eq(heroConfigurations.status, 'scheduled'),
          lte(heroConfigurations.scheduledFor, new Date())
        )
      );

    // Publish each
    for (const config of configsToPublish) {
      await publishHeroConfiguration(config.id);
    }

    return NextResponse.json({
      published: configsToPublish.length,
      message: `Published ${configsToPublish.length} configuration(s)`,
    });
  } catch (error) {
    console.error('Hero publish cron failed:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 4: Update admin page with schedule tab**

```typescript
// Update src/app/admin/hero/page.tsx
import { ScheduleTab } from './components/schedule-tab';

<TabsContent value="schedule">
  <ScheduleTab />
</TabsContent>
```

- [ ] **Step 5: Add schedule tab to tabs list**

```typescript
// Update src/app/admin/hero/page.tsx tabs list
<TabsList>
  <TabsTrigger value="overview">Overview</TabsTrigger>
  <TabsTrigger value="tools">Tools Pool</TabsTrigger>
  <TabsTrigger value="awards">Awards Pool</TabsTrigger>
  <TabsTrigger value="variants">Variants</TabsTrigger>
  <TabsTrigger value="schedule">Schedule</TabsTrigger>
</TabsList>
```

- [ ] **Step 6: Commit**

```bash
git add src/app/admin/hero/actions.ts src/app/admin/hero/components/schedule-tab.tsx src/app/admin/hero/page.tsx src/app/api/cron/hero-publish/
git commit -m "feat: implement scheduling system with cron endpoint"
```

### Task 14: Implement Analytics Tracking

**Files:**
- Create: `src/lib/analytics/hero.ts`
- Modify: `src/components/hero/hero-variants.tsx`

- [ ] **Step 1: Create analytics tracking library**

```typescript
// src/lib/analytics/hero.ts
import { db } from '@/lib/db';
import { heroAnalytics } from '@/lib/db/schema';
import { getLiveHeroConfig } from '@/app/admin/hero/actions';

export async function trackHeroEvent(params: {
  variantType: string;
  slideIndex: number;
  slideType: 'tool' | 'award';
  eventType: 'view' | 'cta_click' | 'carousel_nav';
}) {
  try {
    const config = await getLiveHeroConfig();

    if (!config) {
      console.warn('No hero config found for analytics tracking');
      return;
    }

    // Generate session ID if not exists
    let sessionId = sessionStorage.getItem('hero_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem('hero_session_id', sessionId);
    }

    await db.insert(heroAnalytics).values({
      configId: config.id,
      variantType: params.variantType,
      slideIndex: params.slideIndex,
      slideType: params.slideType,
      eventType: params.eventType,
      sessionId,
    });
  } catch (error) {
    console.error('Failed to track hero event:', error);
    // Don't throw - analytics shouldn't break the UI
  }
}

export async function getHeroAnalytics(configId: string, timeRange: { start: Date; end: Date }) {
  const stats = await db
    .select()
    .from(heroAnalytics)
    .where(
      and(
        eq(heroAnalytics.configId, configId),
        gte(heroAnalytics.timestamp, timeRange.start),
        lte(heroAnalytics.timestamp, timeRange.end)
      )
    );

  return stats;
}

import { and, gte, lte } from 'drizzle-orm';
```

- [ ] **Step 2: Add tracking to HeroVariants component**

```typescript
// Update src/components/hero/hero-variants.tsx
import { trackHeroEvent } from '@/lib/analytics/hero';

export function HeroVariants({ slides }: { slides: HeroSlide[] }) {
  const [variant, setVariant] = useState<HeroVariant | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    async function loadVariant() {
      const config = await getLiveHeroConfig();

      let assignedVariant: HeroVariant;
      if (config && config.variants && config.variants.length > 0) {
        const variantConfig = config.variants[0];
        assignedVariant =
          variantConfig.variantType === 'auto'
            ? getHeroVariant()
            : (variantConfig.variantType as HeroVariant);
      } else {
        assignedVariant = getHeroVariant();
      }

      setVariant(assignedVariant);

      // Track view event
      if (slides.length > 0) {
        await trackHeroEvent({
          variantType: assignedVariant,
          slideIndex: 0,
          slideType: slides[0].type,
          eventType: 'view',
        });
      }
    }
    loadVariant();
  }, [slides]);

  // Track slide changes
  useEffect(() => {
    if (variant && slides.length > 0) {
      trackHeroEvent({
        variantType: variant,
        slideIndex: activeIndex,
        slideType: slides[activeIndex].type,
        eventType: 'carousel_nav',
      });
    }
  }, [activeIndex, variant, slides]);

  // Pass tracking to CTA buttons
  const handleCTAClick = () => {
    if (variant && slides.length > 0) {
      trackHeroEvent({
        variantType: variant,
        slideIndex: activeIndex,
        slideType: slides[activeIndex].type,
        eventType: 'cta_click',
      });
    }
  };

  // ... rest of component
}
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/analytics/hero.ts src/components/hero/hero-variants.tsx
git commit -m "feat: add hero analytics tracking"
```

### Task 15: Implement Analytics Dashboard Tab

**Files:**
- Create: `src/app/admin/hero/components/analytics-tab.tsx`

- [ ] **Step 1: Create analytics tab component**

```typescript
// src/app/admin/hero/components/analytics-tab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getLiveHeroConfig } from '@/app/admin/hero/actions';
import { getHeroAnalytics } from '@/lib/analytics/hero';
import { BarChart } from '@/components/ui/charts'; // Assume chart component exists
import { Eye, MousePointerClick, TrendingUp } from 'lucide-react';

export function AnalyticsTab() {
  const [timeRange, setTimeRange] = useState('7d');
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [configId, setConfigId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const config = await getLiveHeroConfig();
        if (config) {
          setConfigId(config.id);

          const end = new Date();
          const start = new Date();
          if (timeRange === '7d') start.setDate(end.getDate() - 7);
          else if (timeRange === '30d') start.setDate(end.getDate() - 30);
          else start.setMonth(end.getMonth() - 3);

          const data = await getHeroAnalytics(config.id, { start, end });
          setAnalytics(data);
        }
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [timeRange]);

  // Calculate metrics
  const views = analytics.filter((a) => a.eventType === 'view').length;
  const clicks = analytics.filter((a) => a.eventType === 'cta_click').length;
  const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : '0.0';

  // Group by variant
  const variantStats = analytics.reduce((acc: any, a) => {
    if (!acc[a.variantType]) {
      acc[a.variantType] = { views: 0, clicks: 0 };
    }
    if (a.eventType === 'view') acc[a.variantType].views++;
    if (a.eventType === 'cta_click') acc[a.variantType].clicks++;
    return acc;
  }, {});

  const variantData = Object.entries(variantStats).map(([variant, stats]: any) => ({
    variant,
    ctr: stats.views > 0 ? ((stats.clicks / stats.views) * 100).toFixed(1) : '0.0',
    views: stats.views,
    clicks: stats.clicks,
  }));

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Time range selector */}
      <div className="flex justify-end">
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Metrics cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Eye className="size-4" />
              Total Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{views.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MousePointerClick className="size-4" />
              CTA Clicks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{clicks.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="size-4" />
              Avg CTR
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{ctr}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Variant performance */}
      <Card>
        <CardHeader>
          <CardTitle>Performance by Variant</CardTitle>
        </CardHeader>
        <CardContent>
          {variantData.length > 0 ? (
            <div className="space-y-3">
              {variantData
                .sort((a: any, b: any) => parseFloat(b.ctr) - parseFloat(a.ctr))
                .map((data: any) => (
                  <div
                    key={data.variant}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium capitalize">{data.variant}</p>
                      <p className="text-xs text-muted-foreground">
                        {data.views.toLocaleString()} views
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{data.ctr}% CTR</p>
                      <p className="text-xs text-muted-foreground">
                        {data.clicks} clicks
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No analytics data for this time range
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Update admin page with analytics tab**

```typescript
// Update src/app/admin/hero/page.tsx
import { AnalyticsTab } from './components/analytics-tab';

<TabsContent value="analytics">
  <AnalyticsTab />
</TabsContent>

// Add to tabs list
<TabsTrigger value="analytics">Analytics</TabsTrigger>
```

- [ ] **Step 3: Test analytics**

1. Visit homepage (triggers view event)
2. Click hero CTA (triggers click event)
3. Visit admin analytics tab
4. Expected: See metrics populated

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/hero/components/analytics-tab.tsx src/app/admin/hero/page.tsx
git commit -m "feat: implement analytics dashboard"
```

### Task 16: Add Admin Link to Avatar Dropdown

**Files:**
- Find and modify avatar dropdown component

- [ ] **Step 1: Find avatar dropdown component**

```bash
grep -r "avatar\|Avatar" src/components --include="*.tsx" -l
```

- [ ] **Step 2: Add admin link to dropdown**

Find the component that shows user menu/avatar dropdown and add:

```typescript
{isAdmin && (
  <>
    <DropdownMenuSeparator />
    <DropdownMenuItem asChild>
      <Link href="/admin/hero">Hero Admin</Link>
    </DropdownMenuItem>
  </>
)}
```

- [ ] **Step 3: Test**

1. Log in as admin
2. Click avatar
3. Expected: See "Hero Admin" link

- [ ] **Step 4: Commit**

```bash
git add src/components/[avatar-component].tsx
git commit -m "feat: add hero admin link to avatar dropdown"
```

### Task 17: Final Integration & Testing

**Files:**
- Multiple

- [ ] **Step 1: Test complete workflow**

1. Visit `/admin/hero`
2. Create new draft
3. Add 3 tools to pool
4. Add 1 award to pool
5. Set variant to "classic"
6. Publish hero
7. Visit homepage
8. Expected: Hero shows published content in classic variant

- [ ] **Step 2: Test variant override**

1. Visit `/admin/hero`
2. Go to Variants tab
3. Force "editorial" variant
4. Visit homepage
5. Expected: Hero shows editorial variant

- [ ] **Step 3: Test analytics tracking**

1. Clear analytics table in DB
2. Visit homepage 5 times
3. Click hero CTA 2 times
4. Check analytics tab
5. Expected: 5 views, 2 clicks

- [ ] **Step 4: Test rollback**

1. Note current hero config
2. Create and publish new hero
3. Visit homepage - see new hero
4. Visit admin, click "Restore previous"
5. Visit homepage - see old hero

- [ ] **Step 5: Check accessibility**

Run Lighthouse on `/admin/hero`
Expected: Score 90+ on accessibility

- [ ] **Step 6: Final commit**

```bash
git add .
git commit -m "feat: complete hero banner admin interface"
```

---

## Post-Implementation

### Deployment Checklist

- [ ] Run database migrations in production
- [ ] Set `CRON_SECRET` environment variable
- [ ] Add cron job to Vercel config (`vercel.ts`)
- [ ] Test in staging environment
- [ ] Monitor analytics for first 24 hours
- [ ] Train admins on new interface

### Documentation Updates

- [ ] Update CLAUDE.md with hero admin usage
- [ ] Add screenshots to documentation
- [ ] Document API endpoints
- [ ] Create troubleshooting guide

### Future Enhancements (Out of Scope for Now)

- Preview mode for drafts
- Drag-and-drop reordering UI
- Advanced scheduling (recurring configs)
- Analytics alerts and notifications
- Multi-variant testing with user segments
- Hero templates and presets
