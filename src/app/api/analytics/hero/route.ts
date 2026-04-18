import { NextRequest, NextResponse } from 'next/server';
import { heroAnalytics, heroConfigurations } from '@/lib/db/schema';
import { db } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const event = await request.json();

    // Validate required fields
    if (!event.variantType || !event.eventType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate enum values
    const validEventTypes = ['view', 'cta_click', 'carousel_nav'];
    const validSlideTypes = ['tool', 'award'];

    if (!validEventTypes.includes(event.eventType)) {
      return NextResponse.json(
        { success: false, error: 'Invalid event type' },
        { status: 400 }
      );
    }

    if (event.slideType && !validSlideTypes.includes(event.slideType)) {
      return NextResponse.json(
        { success: false, error: 'Invalid slide type' },
        { status: 400 }
      );
    }

    // If configId is not provided, use the current published config
    let configId = event.configId;
    if (!configId) {
      const publishedConfigs = await db
        .select({ id: heroConfigurations.id })
        .from(heroConfigurations)
        .where(eq(heroConfigurations.status, 'published'))
        .orderBy(desc(heroConfigurations.publishedAt))
        .limit(1);

      if (publishedConfigs.length > 0) {
        configId = publishedConfigs[0].id;
      } else {
        // No published config, skip analytics
        return NextResponse.json({ success: true, warning: 'No published config' });
      }
    }

    // Validate timestamp
    let timestamp: Date;
    if (event.timestamp) {
      timestamp = new Date(event.timestamp);
      if (isNaN(timestamp.getTime())) {
        return NextResponse.json(
          { success: false, error: 'Invalid timestamp format' },
          { status: 400 }
        );
      }
    } else {
      timestamp = new Date();
    }

    await db.insert(heroAnalytics).values({
      configId: configId,
      variantType: event.variantType,
      slideIndex: event.slideIndex || 0,
      slideType: event.slideType || 'tool',
      eventType: event.eventType,
      sessionId: event.sessionId,
      timestamp: timestamp,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Analytics insert failed:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to track analytics event' },
      { status: 500 }
    );
  }
}
