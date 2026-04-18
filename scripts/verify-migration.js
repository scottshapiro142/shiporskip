const { neon } = require('@neondatabase/serverless');

require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function verifyTables() {
  try {
    console.log('Checking for hero tables...\n');
    
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name LIKE 'hero_%'
      ORDER BY table_name
    `;
    
    if (tables.length === 0) {
      console.log('❌ No hero tables found');
      process.exit(1);
    }
    
    console.log(`✅ Found ${tables.length} hero tables:`);
    tables.forEach(table => {
      console.log(`   - ${table.table_name}`);
    });
    
    // Check columns for each table
    const expectedTables = {
      hero_configurations: ['id', 'status', 'scheduled_for', 'created_at', 'updated_at', 'published_at', 'created_by', 'name'],
      hero_items: ['id', 'config_id', 'item_type', 'item_slug', 'position', 'pool'],
      hero_variants: ['id', 'config_id', 'variant_type', 'traffic_percentage'],
      hero_analytics: ['id', 'config_id', 'variant_type', 'slide_index', 'slide_type', 'event_type', 'session_id', 'timestamp']
    };
    
    for (const [tableName, expectedColumns] of Object.entries(expectedTables)) {
      const columns = await sql`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = ${tableName}
        ORDER BY ordinal_position
      `;
      
      const columnNames = columns.map(c => c.column_name);
      const missingColumns = expectedColumns.filter(col => !columnNames.includes(col));
      
      if (missingColumns.length > 0) {
        console.log(`\n⚠️  ${tableName} missing columns: ${missingColumns.join(', ')}`);
      } else {
        console.log(`\n✅ ${tableName} has all expected columns (${columnNames.length})`);
      }
    }
    
    // Check foreign keys
    const fks = await sql`
      SELECT
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_name LIKE 'hero_%'
    `;
    
    if (fks.length > 0) {
      console.log(`\n✅ Found ${fks.length} foreign key constraints:`);
      fks.forEach(fk => {
        console.log(`   - ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyTables();
