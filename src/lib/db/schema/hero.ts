import { pgTable, serial, uuid, varchar, timestamp, integer, text, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from '../schema';

export const heroConfigurations = pgTable('hero_configurations', {
  id: uuid('id').primaryKey().defaultRandom(),
  status: varchar('status', { enum: ['draft', 'published', 'scheduled', 'archived'] }).notNull(),
  scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdBy: integer('created_by').references(() => users.id),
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
