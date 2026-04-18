const { neon } = require('@neondatabase/serverless');

require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function applyMigration() {
  try {
    // Create hero_configurations
    await sql`
      CREATE TABLE IF NOT EXISTS "hero_configurations" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "status" varchar NOT NULL,
        "scheduled_for" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
        "published_at" timestamp with time zone,
        "created_by" integer,
        "name" varchar(255)
      )
    `;
    console.log('✓ Created hero_configurations table');

    // Create hero_items
    await sql`
      CREATE TABLE IF NOT EXISTS "hero_items" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "config_id" uuid NOT NULL,
        "item_type" varchar NOT NULL,
        "item_slug" varchar(255) NOT NULL,
        "position" integer NOT NULL,
        "pool" varchar NOT NULL
      )
    `;
    console.log('✓ Created hero_items table');

    // Create hero_variants
    await sql`
      CREATE TABLE IF NOT EXISTS "hero_variants" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "config_id" uuid NOT NULL,
        "variant_type" varchar(20) NOT NULL,
        "traffic_percentage" integer DEFAULT 0 NOT NULL
      )
    `;
    console.log('✓ Created hero_variants table');

    // Create hero_analytics
    await sql`
      CREATE TABLE IF NOT EXISTS "hero_analytics" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "config_id" uuid,
        "variant_type" varchar(20) NOT NULL,
        "slide_index" integer NOT NULL,
        "slide_type" varchar NOT NULL,
        "event_type" varchar NOT NULL,
        "session_id" uuid,
        "timestamp" timestamp with time zone DEFAULT now() NOT NULL
      )
    `;
    console.log('✓ Created hero_analytics table');

    // Add foreign key constraints (without IF NOT EXISTS, wrap in try-catch)
    try {
      await sql`
        ALTER TABLE "hero_analytics" 
        ADD CONSTRAINT "hero_analytics_config_id_hero_configurations_id_fk" 
        FOREIGN KEY ("config_id") REFERENCES "public"."hero_configurations"("id") 
        ON DELETE no action ON UPDATE no action
      `;
      console.log('✓ Added hero_analytics foreign key');
    } catch (e) {
      if (e.message.includes('already exists')) {
        console.log('✓ hero_analytics foreign key already exists');
      } else {
        throw e;
      }
    }

    try {
      await sql`
        ALTER TABLE "hero_configurations" 
        ADD CONSTRAINT "hero_configurations_created_by_users_id_fk" 
        FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") 
        ON DELETE no action ON UPDATE no action
      `;
      console.log('✓ Added hero_configurations foreign key');
    } catch (e) {
      if (e.message.includes('already exists')) {
        console.log('✓ hero_configurations foreign key already exists');
      } else {
        throw e;
      }
    }

    try {
      await sql`
        ALTER TABLE "hero_items" 
        ADD CONSTRAINT "hero_items_config_id_hero_configurations_id_fk" 
        FOREIGN KEY ("config_id") REFERENCES "public"."hero_configurations"("id") 
        ON DELETE cascade ON UPDATE no action
      `;
      console.log('✓ Added hero_items foreign key');
    } catch (e) {
      if (e.message.includes('already exists')) {
        console.log('✓ hero_items foreign key already exists');
      } else {
        throw e;
      }
    }

    try {
      await sql`
        ALTER TABLE "hero_variants" 
        ADD CONSTRAINT "hero_variants_config_id_hero_configurations_id_fk" 
        FOREIGN KEY ("config_id") REFERENCES "public"."hero_configurations"("id") 
        ON DELETE cascade ON UPDATE no action
      `;
      console.log('✓ Added hero_variants foreign key');
    } catch (e) {
      if (e.message.includes('already exists')) {
        console.log('✓ hero_variants foreign key already exists');
      } else {
        throw e;
      }
    }

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

applyMigration();
