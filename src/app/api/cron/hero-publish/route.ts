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
          lte(heroConfigurations.scheduledFor!, new Date())
        )
      );

    if (configsToPublish.length === 0) {
      return NextResponse.json({
        published: 0,
        message: 'No configurations due for publishing',
      });
    }

    // Publish each configuration
    const publishedConfigs = [];
    for (const config of configsToPublish) {
      try {
        await publishHeroConfiguration(config.id);
        publishedConfigs.push({
          id: config.id,
          name: config.name,
          scheduledFor: config.scheduledFor,
        });
      } catch (error) {
        console.error(`Failed to publish config ${config.id}:`, error);
      }
    }

    return NextResponse.json({
      published: publishedConfigs.length,
      total: configsToPublish.length,
      message: `Published ${publishedConfigs.length} of ${configsToPublish.length} configuration(s)`,
      configs: publishedConfigs,
    });
  } catch (error) {
    console.error('Hero publish cron failed:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}