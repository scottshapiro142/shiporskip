# New Homepage Design Spec

**Date:** 2026-04-18
**Status:** Design Approved
**Color Scheme:** Coral Accent (#ff6b6b)

## Overview

Create a new light-mode homepage as an alternative design that may replace the existing homepage. The design features a left sidebar navigation, white backgrounds with strategic grey content areas, and bold coral accent pops inspired by modern startup aesthetics like orynth.dev.

## Color Palette

### Primary Accent
- **Coral:** `#ff6b6b` — Primary CTAs, "Ship" verdicts, active nav states, attention items, "NEW" badges

### Backgrounds
- **White:** `#ffffff` — Main content areas, card backgrounds
- **Slate-50:** `#f8fafc` — Section backgrounds
- **Slate-100:** `#f1f5f9` — Card containers, subtle differentiation

### Typography
- **Headings:** `#1a1a1a` — Primary text, titles
- **Body:** `#64748b` — Supporting text, descriptions
- **Muted:** `#94a3b8` — Metadata, timestamps

### Usage Guidelines
- Use coral **sparingly** — only for CTAs, active states, and attention-grabbing elements
- Avoid gradients — solid colors only
- Maintain ample white space to let coral accents pop

## Layout Architecture

### Overall Structure
- **Sidebar (Desktop):** Fixed position, 260px wide, full height
- **Main Content:** Scrollable area on the right
- **Mobile Header:** Sticky at top with hamburger menu (breakpoint: <1024px)

### Component Hierarchy
```
NewHomepage
├── Sidebar (desktop) / MobileHeader (mobile)
│   ├── Logo area
│   ├── Navigation links
│   └── Category sections
└── MainContent
    ├── Hero section
    ├── New Tools section
    └── News section
```

### Responsive Breakpoints
- **Desktop:** >1024px — Full sidebar visible
- **Tablet:** 768-1024px — Sidebar collapses to icons + labels on hover
- **Mobile:** <768px — Hamburger menu with slide-out drawer

## Components

### Sidebar (Desktop)

**Purpose:** Primary navigation and content discovery

**Elements:**
- Logo at top (clickable → home)
- Navigation links: Browse, Categories, About (mirrored from current nav)
- Category sections: "AI Tools", "Development", "Design", "Marketing", etc.
- Active state: Coral background `#ff6b6b` with white text
- Hover state: Light coral tint `rgba(255, 107, 107, 0.1)`

**Styling:**
- Background: White `#ffffff`
- Border: Right border with slate-100 `#f1f5f9`
- Padding: Spacious (24px) for touch-friendly targets
- Typography: Medium weight for links, bold for active state

### Mobile Header

**Purpose:** Navigation access on small screens

**Elements:**
- Sticky header at top
- Logo (left aligned)
- Hamburger menu icon (right aligned)
- Slide-out drawer with full navigation structure

**Behavior:**
- Drawer slides in from right
- Overlay with backdrop blur
- Close button in drawer
- Click outside to close

### Hero Section

**Purpose:** Introduce the site and value proposition

**Elements:**
- Large headline: 48-60px, color `#1a1a1a`, tight leading
- Subheadline: 18-20px, color `#64748b`, 1.6 leading
- Primary CTA: Coral background `#ff6b6b`, white text, rounded corners
- Secondary CTA: Text link with coral color
- Subtle coral accent: Bottom border or decorative element

**Layout:**
- Centered content
- Maximum width: 800px
- Vertical padding: 80-100px
- Background: White `#ffffff`

### New Tools Section

**Purpose:** Showcase recently added tools

**Elements:**
- Section heading with coral underline (2px bottom border)
- Grid layout: 3 columns desktop, 2 tablet, 1 mobile
- Tool cards with:
  - White background
  - Subtle shadow: `box-shadow: 0 1px 3px rgba(0,0,0,0.1)`
  - Tool name (bold, `#1a1a1a`)
  - Description (regular, `#64748b`)
  - "Ship/Skip" verdict badge (pill shape)
  - Optional: Category tag

**Verdict Badges:**
- "Ship": Coral background `#ff6b6b`, white text
- "Skip": Grey background `#e2e8f0`, dark text

**Card Interactions:**
- Hover: Subtle lift (transform translateY -2px)
- Click: Navigate to tool detail page

### News Section

**Purpose:** Display latest news and updates

**Elements:**
- Section heading with coral underline
- Grid layout: 3 columns desktop, 2 tablet, 1 mobile
- News cards with:
  - White background
  - Subtle shadow
  - Date stamp (`#94a3b8`, small text)
  - Headline (bold, `#1a1a1a`)
  - Brief description (`#64748b`)
  - "NEW" badge on recent items (coral, pill shape)

**Badges:**
- "NEW": Coral background `#ff6b6b`, white text, 12px font

## Data Flow

### Content Sources
- Hero: Static content (headline, subheadline, CTAs)
- New Tools: Fetch from existing tools API/database
- News: Fetch from existing news API/database
- Categories: Derive from existing tool categorization

### State Management
- Minimal state required for static page
- Mobile menu open/close state (boolean)
- Optional: Category filter state for filterable views

### Routing
- New route: `/app/new-home/page.tsx` (or `/app/new/page.tsx`)
- Existing homepage remains at `/`
- Decision on swapping routes after user testing/approval

### Data Fetching
- Server-side rendering for initial load
- Reuse existing data fetching patterns from current homepage
- Error boundaries with graceful fallbacks

## Technical Implementation

### Framework & Libraries
- Next.js 16.2.1 with App Router
- React 19.2.4
- TypeScript
- Tailwind CSS v4.2.2
- shadcn components (v4.1.1)
- Framer Motion for animations (optional, for mobile menu)

### Tailwind Configuration
Add coral color to tailwind config:

```javascript
colors: {
  coral: {
    DEFAULT: '#ff6b6b',
    light: 'rgba(255, 107, 107, 0.1)',
    dark: '#e55a5a'
  }
}
```

### Component Reuse
- Leverage existing shadcn components: Button, Card, Badge
- Extend with custom styling for coral accent
- Create reusable layout components: Sidebar, MobileHeader

### Accessibility
- Keyboard navigation for all interactive elements
- Screen reader compatible labels and roles
- Focus states with visible indicators
- Color contrast: Verify coral on white meets WCAG AA (4.5:1 for text)
- Aria labels for icon-only buttons (hamburger menu)

## Performance Considerations

### Loading States
- Skeleton loaders for tool and news cards while data fetches
- Progressive loading with priority for above-fold content
- Lazy loading for below-fold sections

### Optimization
- Optimize images in tool cards
- Minimize layout shift with reserved space for cards
- Consider static generation (SSG) if content doesn't change frequently

## Testing Checklist

### Visual Regression
- Compare appearance across all breakpoints
- Verify coral accent usage is consistent
- Check spacing and alignment in all sections

### Responsive Testing
- Mobile: 375px, 414px
- Tablet: 768px, 1024px
- Desktop: 1280px, 1920px
- Verify sidebar behavior at each breakpoint

### Accessibility Testing
- Keyboard navigation through entire page
- Screen reader testing (VoiceOver, NVDA)
- Color contrast verification (coral on white, grey text on white)
- Touch target sizes (minimum 44x44px)

### Cross-Browser Testing
- Chrome, Firefox, Safari, Edge
- iOS Safari, Chrome Android
- Verify sidebar and mobile menu functionality

### Performance Testing
- Lighthouse score targets: 90+ Performance, 100 Accessibility
- Core Web Vitals: LCP < 2.5s, FID < 100ms, CLS < 0.1
- Verify no layout shift from sidebar

## Success Criteria

1. **Visual Impact:** Clean, modern aesthetic with strategic coral pops
2. **Navigation:** Easy access to all sections via sidebar/mobile menu
3. **Content Discovery:** Categories help users find relevant tools
4. **Responsive:** Seamless experience across all device sizes
5. **Accessible:** WCAG AA compliant, keyboard and screen reader friendly
6. **Performance:** Fast load times, smooth animations

## Next Steps

1. Implement core layout with sidebar
2. Build hero, tools, and news sections
3. Add responsive behavior (mobile menu)
4. Apply coral accent color throughout
5. Test accessibility and performance
6. User testing and feedback collection
7. Iterate based on feedback
8. Decision on replacing existing homepage

## Appendix: Design Inspiration

### Reference Sites
- **orynth.dev:** Clean white backgrounds, single accent color, strategic color usage
- **Higgsfield:** Modern startup aesthetic, bold accent colors
- **Linear:** Dark mode sophistication (for contrast reference)

### Key Principles
- Less is more: One accent color used strategically
- White space: Generous spacing for premium feel
- Typography: Bold headlines, readable body text
- Interaction: Subtle hover states, smooth transitions
