# Hero Banner Admin Interface - Design Document

**Date**: 2026-04-18
**Status**: Design Approved
**Implementation**: Two-Phase (see Timeline section)

---

## Overview

Create a comprehensive admin interface at `/admin/hero` for managing hero banner content, enabling administrators to manually select featured tools and awards, control hero variant distribution, schedule content changes, and analyze performance through an analytics dashboard.

**Key Goals**:
- Manual content selection with automatic fallback
- Draft/publish workflow with scheduling capabilities
- Variant control and A/B testing analytics
- Complete performance tracking across engagement, conversion, and statistical significance

---

## Database Schema

### 1. `hero_configurations`
Stores draft and published hero configurations.

```sql
CREATE TABLE hero_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status VARCHAR(20) NOT NULL, -- 'draft', 'published', 'scheduled', 'archived'
  scheduled_for TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  published_at TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES users(id),
  name VARCHAR(255) -- Auto-generated: "Hero [date]" or custom name
);
```

**Indexes**: `status`, `scheduled_for`, `published_at`

### 2. `hero_items`
Individual items in a configuration (tools or awards).

```sql
CREATE TABLE hero_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID NOT NULL REFERENCES hero_configurations(id) ON DELETE CASCADE,
  item_type VARCHAR(10) NOT NULL, -- 'tool' or 'award'
  item_slug VARCHAR(255) NOT NULL,
  position INTEGER NOT NULL,
  pool VARCHAR(10) NOT NULL, -- 'tools' or 'awards'
  UNIQUE(config_id, position)
);
```

**Indexes**: `config_id`, `item_type`, `item_slug`, `position`

**Constraints**:
- Pool limits: tools pool max 5 items, awards pool max 1 item
- No duplicate items within same config

### 3. `hero_variants`
Variant override and traffic distribution settings.

```sql
CREATE TABLE hero_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID NOT NULL REFERENCES hero_configurations(id) ON DELETE CASCADE,
  variant_type VARCHAR(20) NOT NULL, -- 'classic', 'verdict-first', etc., or 'auto'
  traffic_percentage INTEGER DEFAULT 0,
  CHECK (traffic_percentage >= 0 AND traffic_percentage <= 100)
);
```

**Indexes**: `config_id`, `variant_type`

**Constraints**:
- Traffic percentages per config must sum to 100% (or use 'auto' for random assignment)

### 4. `hero_analytics`
Performance tracking for hero interactions.

```sql
CREATE TABLE hero_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID REFERENCES hero_configurations(id),
  variant_type VARCHAR(20) NOT NULL,
  slide_index INTEGER NOT NULL,
  slide_type VARCHAR(10) NOT NULL, -- 'tool' or 'award'
  event_type VARCHAR(20) NOT NULL, -- 'view', 'cta_click', 'carousel_nav'
  session_id UUID,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Indexes**: `config_id`, `variant_type`, `event_type`, `timestamp`

**Partitioning**: Consider monthly partitioning for performance

---

## Admin Interface Layout

**URL**: `/admin/hero`

### Page Structure

**Header**:
- Title: "Hero Banner Management"
- Actions: "New Draft" button | "View Live Site" link
- Breadcrumb: Admin → Hero

**Main Navigation Tabs**:
1. **Overview** - Current status + quick stats
2. **Tools Pool** - Manage featured tools (max 5)
3. **Awards Pool** - Manage featured awards (max 1)
4. **Variants** - Control variant distribution
5. **Analytics** - Performance dashboard
6. **Schedule** - Calendar of configurations

### Tab Details

**Overview Tab**:
- Status card: "Currently Live: [Config Name]" (with publish time)
- Quick stats: Total views today, Active variants, Pool status
- Recent activity: "Published 2 hours ago by [Admin]"
- Quick actions: "Edit live config" | "Create new draft"
- One-click rollback: "Restore previous hero" (last 10 configs)

**Tools Pool Tab**:
- **Left Panel**:
  - Search bar: "Search tools by name, tagline, or category..."
  - Browse section: All tools organized by category
  - Filters: "Only show shipped tools" | "Only show AI tools"
  - Sort: "Recently reviewed" | "Most shipped" | "Alphabetical"
- **Right Panel**:
  - Header: "Featured Tools (5/5 slots filled)"
  - Pool items: Drag-to-reorder list
  - Each item: Icon, name, tagline, ship/skip counts, "×" remove button
  - Footer: "Save Draft" | "Preview" | "Publish" | "Schedule" buttons

**Awards Pool Tab**:
- Similar to Tools but 1 slot max
- Award cards show: Trophy icon, week, winner name, panelist quotes preview

**Variants Tab**:
- List of all 6 variants with current traffic distribution
- Input fields for % per variant (must sum to 100%)
- "Force Single Variant" option for emergencies
- "Auto" option for random assignment (default A/B testing)
- Preview buttons: "See how this looks" → modal

**Analytics Tab**:
- Time range selector: 7d, 30d, 90d, custom
- Metrics cards: Total Views, Avg CTR, Top Variant, Conversions
- Charts: Performance by variant (bar), Slide ranking (table), Engagement over time (line)
- Filters: Variant, Slide type
- Export: "Download CSV" | "Share report"

**Schedule Tab**:
- Toggle: Calendar view | List view
- **Calendar**:
  - Monthly view with config cards on dates
  - Color coding: Blue (scheduled), Green (live), Gray (past)
  - Click date → "Create config for this date"
  - Drag card to reschedule
- **List View**:
  - Sections: "Upcoming" | "Currently Live" | "Past"
  - Each item: Date, config name, status, items summary
  - Actions: Edit | Cancel schedule | Duplicate

---

## Selection Workflow

### Adding Items

**Search Experience**:
- Real-time search as you type (debounced, 300ms)
- Results below search bar: Icon + name + tagline + "Add" button
- Badge if already in pool: "✓ Already featured"
- Empty state: "No tools found. Try a different search term."

**Browse Experience**:
- Category accordions: "Developer Tools", "AI", "Design", etc.
- Grid view with tool cards
- Filter chips: "Only shipped" | "AI-native" | "AI-integrated"
- Sort dropdown: Recently reviewed, Most shipped, Alphabetical

**Add to Pool**:
- Click "Add" → item animates to right panel
- If pool full: Toast notification + shake animation on pool header
- If duplicate: Button disabled, shows "Added"
- Success: Added to bottom of pool, ready to reorder

### Removing Items

- Click "×" button → Confirmation modal: "Remove [Tool Name] from featured?"
- Confirm → Removes from pool, updates positions
- Undo option: Toast notification with "Undo" link (5 second window)

### Reordering

- Drag handle (⋮⋮) on each item
- Visual feedback: Item lifts, other items shift smoothly
- Drop zones between items highlighted
- Auto-save on drop (debounced API call after 1 second)
- Keyboard: Arrow keys to reorder, Enter to confirm

### Publishing Workflow

1. Click "Publish" → Confirmation modal
2. Modal shows:
   - "Publish this hero configuration?"
   - Preview summary: "3 tools, 1 award, Classic variant"
   - Warning: "This will replace the current live hero"
3. Confirm options: "Publish now" | "Schedule for later"
4. If "Schedule": Date/time picker appears
5. Final confirm → Success message with "View live site →"

---

## API Routes

All implemented as Next.js Server Actions for type safety.

### Configuration Management

```typescript
// Get all configurations
getHeroConfigurations(filters?: {
  status?: 'draft' | 'published' | 'scheduled' | 'archived'
  limit?: number
}): Promise<HeroConfiguration[]>

// Get single configuration with items
getHeroConfiguration(id: string): Promise<HeroConfigurationWithItems>

// Create new draft
createHeroConfiguration(): Promise<HeroConfiguration>

// Update draft
updateHeroConfiguration(
  id: string,
  data: { name?: string }
): Promise<HeroConfiguration>

// Publish immediately
publishHeroConfiguration(id: string): Promise<HeroConfiguration>

// Schedule for future
scheduleHeroConfiguration(
  id: string,
  scheduledFor: Date
): Promise<HeroConfiguration>

// Archive/delete
deleteHeroConfiguration(id: string): Promise<void>

// Copy existing config
duplicateHeroConfiguration(id: string): Promise<HeroConfiguration>

// Get currently live configuration
getLiveHeroConfig(): Promise<HeroConfigurationWithItems>
```

### Item Management

```typescript
// Add item to pool
addHeroItem(
  configId: string,
  item: {
    type: 'tool' | 'award',
    slug: string,
    pool: 'tools' | 'awards'
  }
): Promise<HeroItem>

// Remove from pool
removeHeroItem(configId: string, itemId: string): Promise<void>

// Reorder items
reorderHeroItems(
  configId: string,
  items: Array<{ id: string, position: number }>
): Promise<void>

// Search for tools
searchTools(query: string, filters?: {
  category?: string,
  onlyShipped?: boolean,
  aiType?: string
}): Promise<Tool[]>

// Search for awards
searchAwards(query: string): Promise<Award[]>
```

### Variant Management

```typescript
// Update traffic distribution
updateVariantDistribution(
  configId: string,
  variants: Array<{ type: string, percentage: number }>
): Promise<void>

// Force single variant
forceVariant(configId: string, variant: string): Promise<void>

// Reset to auto (random assignment)
resetVariantDistribution(configId: string): Promise<void>
```

### Analytics

```typescript
// Get performance data
getHeroAnalytics(
  configId: string,
  timeRange: { start: Date, end: Date },
  filters?: {
    variant?: string,
    slideType?: 'tool' | 'award'
  }
): Promise<HeroAnalytics>

// Track events (called from frontend)
trackHeroEvent(event: {
  configId: string,
  variantType: string,
  slideIndex: number,
  slideType: string,
  eventType: 'view' | 'cta_click' | 'carousel_nav',
  sessionId: string
}): Promise<void>
```

---

## Analytics Dashboard

### Metrics Cards (Top Row)

- **Total Hero Views**: Number of times hero was loaded
- **Average CTR**: Click-through rate across all variants
- **Top Performing Variant**: Which variant has highest CTR
- **Total Conversions**: Signups, submissions from hero traffic

### Charts

**1. Performance by Variant** (Bar Chart)
- X-axis: Variant names
- Y-axis: CTR percentage
- Color coding: Green (above avg), Gray (below avg)
- Hover tooltip: Shows exact numbers

**2. Slide Performance Ranking** (Table)
| Slide Name | Type | Variant | Views | Clicks | CTR | Trend |
|------------|------|---------|-------|--------|-----|-------|
| Vercel | Tool | Classic | 12,345 | 521 | 4.2% | ↑ 12% |

**3. Engagement Over Time** (Line Chart)
- X-axis: Date range
- Y-axis: Views and clicks (dual lines)
- Toggle: "Show by variant" overlays lines per variant

**4. Carousel Navigation** (Donut Chart)
- "Users who clicked next/prev"
- "Users who only saw first slide"
- "Average slides viewed per session"

### Filters & Export

- Time range: 7d, 30d, 90d, custom date picker
- Variant: All | Specific variant
- Slide type: All | Tools only | Awards only
- Export: "Download CSV" | "Share report" (time-limited URL)

---

## Scheduling System

### Interface

**Calendar View**:
- Monthly calendar with config cards
- Color coding: Blue (future), Green (live), Gray (past)
- Click empty date → "Create config for this date"
- Drag card to reschedule (with confirmation)

**List View**:
- Three sections: Upcoming | Currently Live | Past
- Each item shows: Date, config name, status, items summary
- Actions: Edit | Cancel schedule | Duplicate

### Scheduling Workflow

1. Create draft configuration
2. Click "Schedule" button
3. Date/time picker modal appears:
   - Date picker (calendar)
   - Time inputs (15-min increments)
   - Timezone detection (auto-detect, show conversion)
   - Preview: "Goes live on [date] at [time] [timezone]"
4. Confirm → Status changes to "scheduled"
5. At scheduled time:
   - Cron job/server action auto-publishes
   - Previous live config archived
   - Notification sent to admins

### Schedule Management

- **Edit**: Update scheduled time (shows confirmation if changed significantly)
- **Cancel**: Reverts to draft status
- **Conflict detection**: Warn if multiple configs scheduled for same time
- **Reschedule**: Drag in calendar or edit time

### Timezone Handling

- Store all times in UTC
- Display in admin's local timezone
- Show countdown: "Scheduled for X in Y hours"

### Notifications

- Email: "Hero published successfully" when scheduled config goes live
- In-app notification: Real-time update in admin panel

---

## Error Handling

### Content Conflicts

- **Pool full**: "Tools pool is full (5/5). Remove an item before adding another."
- **Duplicate items**: Prevent adding same tool/award twice (show "Already featured")
- **Deleted content**: Auto-remove from hero pools if underlying tool/award deleted
- **Invalid schedule**: "Cannot schedule in the past. Choose a future date."

### Publishing Conflicts

- **Concurrent edits**: "This config was modified by another admin. Refresh to see latest changes."
- **Schedule collision**: "Another config is already scheduled for this time. Continue anyway?"
- **Publish override**: "This will replace the currently live hero. Are you sure?"

### Data Integrity

- **Orphaned items**: Cascade delete hero_items when config deleted
- **Variant distribution**: Validate percentages sum to 100% before saving
- **Empty pools**: Prevent publishing if both pools empty (validation error)
- **Position gaps**: Auto-recalculate positions after item removal

### Analytics Edge Cases

- **No data**: Show "No analytics available for this time range" message
- **Low sample size**: Warning if fewer than 100 views (not statistically significant)
- **Bot traffic**: Filter obvious bot traffic (user agent detection)

### Performance

- **Database indexes**: On `scheduled_for`, `status`, `position` for fast lookups
- **Caching**: Cache live hero config for 60 seconds (invalidate on publish)
- **Analytics batching**: Insert events in batches every 30 seconds
- **Query optimization**: Use materialized views for analytics aggregation

### User Errors

- **Lost edits**: Auto-save drafts every 30 seconds to localStorage
- **Browser close**: Warning: "You have unsaved changes. Stay on page?"
- **Network errors**: Retry failed API calls 3x with exponential backoff
- **Validation**: Inline messages (e.g., "Schedule time must be in the future")

### Rollback Safety

- **Previous configs**: Keep last 10 published configs for easy rollback
- **One-click revert**: "Restore previous hero" button in Overview tab
- **Audit log**: Track who published what and when (created_by, timestamps)

---

## Data Flow

### Homepage Load

1. Homepage calls `getLiveHeroConfig()`
2. Config determines:
   - Which slides to show (from hero_items)
   - Which variant(s) to serve (from hero_variants)
3. HeroVariants component renders selected variant
4. On mount: Track "view" event to hero_analytics

### User Interactions

1. User clicks CTA → Track "cta_click" event
2. User navigates carousel → Track "carousel_nav" event
3. All events include: session_id, variant_type, slide_index, slide_type

### Admin Publish

1. Admin clicks "Publish"
2. `publishHeroConfiguration()` called
3. Transaction:
   - Update config status to "published"
   - Set published_at timestamp
   - Archive previous live config (status = "archived")
4. Cache invalidated
5. Analytics dashboard updates with new config

### Scheduled Publish

1. Cron job checks every minute for configs where `scheduled_for <= NOW()`
2. For each due config:
   - Call `publishHeroConfiguration()`
   - Send notification email
   - Log to audit trail

---

## Implementation Timeline

### Phase 1: Core Features (Week 1)

**Days 1-2: Database & Backend**
- Create 4 database tables with indexes
- Implement Server Actions for CRUD operations
- Add validation and error handling
- Write migration scripts

**Days 3-4: Admin Interface**
- Build `/admin/hero` page with tabs
- Implement Tools and Awards pools (search, add, remove, reorder)
- Draft/publish workflow
- Variant management interface

**Day 5: Integration & Testing**
- Connect homepage to live hero config
- Update HeroVariants component to use config
- Test end-to-end: create → publish → view live
- Basic analytics tracking

**Deliverable**: Fully functional hero admin with manual selection and variant control

### Phase 2: Scheduling & Analytics (Week 2)

**Days 1-2: Scheduling System**
- Schedule tab with calendar and list views
- Date/time picker with timezone handling
- Cron job for auto-publishing
- Notifications system

**Days 3-4: Analytics Dashboard**
- Metrics cards and charts
- Performance tracking by variant
- Export functionality
- Statistical significance calculations

**Day 5: Polish & Launch**
- Performance optimization (caching, batching)
- Error handling improvements
- Documentation and deployment
- User testing and feedback

**Deliverable**: Complete hero CMS with scheduling, analytics, and A/B testing

---

## Success Criteria

- [ ] Admin can manually select up to 5 tools and 1 award for hero
- [ ] Draft/publish workflow prevents accidental changes to live site
- [ ] Scheduling system publishes configs automatically at specified times
- [ ] Variant control allows forcing specific variants or A/B testing
- [ ] Analytics dashboard shows CTR, engagement, and conversion metrics
- [ ] Rollback functionality allows quick revert to previous hero config
- [ ] Performance: Homepage load time unchanged (< 100ms for hero config fetch)
- [ ] Error handling: Graceful degradation if database unavailable
- [ ] Mobile responsive: Admin interface works on mobile devices

---

## Future Enhancements (Out of Scope)

- Hero preview mode (see drafts before publishing)
- Multi-variant testing (serve different variants to different user segments)
- Advanced scheduling (recurring configs, bulk operations)
- Analytics alerts (notify when CTR drops below threshold)
- Hero templates (pre-built configurations for different use cases)
- A/B test significance calculator (built into dashboard)
- Hero content recommendations (AI suggests high-performing tools)
