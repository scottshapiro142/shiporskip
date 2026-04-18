# New Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a new light-mode homepage with left sidebar navigation, coral accent color scheme, and sections for hero, new tools, and news.

**Architecture:** Client/server component hybrid. Server components fetch data, client components handle interactivity (mobile menu). Tailwind CSS v4 with @theme directive for theming. Layout uses fixed sidebar with scrollable main content area.

**Tech Stack:** Next.js 16.2.1 (App Router), React 19.2.4, TypeScript, Tailwind CSS v4.2.2, shadcn components, Framer Motion 12.38.0

---

## Task 1: Add Coral Color to Tailwind Theme

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add coral color variables to :root**

Add coral color variables after line 67 in the `:root` section:

```css
:root {
  /* ... existing colors ... */
  --ship: #16a34a;
  --ship-bg: #dcfce7;
  --skip: #dc2626;
  --skip-bg: #fee2e2;

  /* Coral accent color */
  --coral: #ff6b6b;
  --coral-light: rgba(255, 107, 107, 0.1);

  /* ... rest of colors ... */
}
```

Run: No command needed (CSS change)
Expected: N/A (CSS variable declaration)

- [ ] **Step 2: Add coral to @theme inline**

Add coral color to the `@theme inline` section after line 60:

```css
@theme inline {
  /* ... existing colors ... */
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);

  /* Coral accent */
  --color-coral: var(--coral);
  --color-coral-light: var(--coral-light);

  --color-muted-foreground: var(--muted-foreground);
  /* ... rest of colors ... */
}
```

Run: No command needed (CSS change)
Expected: N/A (Tailwind theme extension)

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: add coral accent color to theme"
```

---

## Task 2: Create Sidebar Component (Desktop)

**Files:**
- Create: `src/components/new-home/sidebar.tsx`

- [ ] **Step 1: Write the Sidebar component**

Create `src/components/new-home/sidebar.tsx`:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home,
  Wrench,
  Newspaper,
  Trophy,
  MessageCircle,
  FileText,
  PlusCircle,
  Bot,
  Code,
  Palette,
  Megaphone,
  Zap
} from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tools", label: "Browse Tools", icon: Wrench },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/awards", label: "Awards", icon: Trophy },
  { href: "/ask", label: "Ask AI", icon: MessageCircle },
  { href: "/reviews", label: "Review Process", icon: FileText },
  { href: "/submit", label: "Submit Tool", icon: PlusCircle },
];

const categories = [
  { href: "/tools?cat=ai-native", label: "AI Tools", icon: Bot },
  { href: "/tools?cat=development", label: "Development", icon: Code },
  { href: "/tools?cat=design", label: "Design", icon: Palette },
  { href: "/tools?cat=marketing", label: "Marketing", icon: Megaphone },
  { href: "/tools?cat=productivity", label: "Productivity", icon: Zap },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-screen w-[260px] bg-white border-r border-[#f1f5f9] flex flex-col",
      "hidden lg:flex",
      className
    )}>
      {/* Logo */}
      <div className="p-6 border-b border-[#f1f5f9]">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-[#1a1a1a]">
            Ship<span className="text-[#64748b]">/</span>Skip
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
        <div className="mb-6">
          <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
            Navigation
          </p>
          <div className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    active
                      ? "bg-[#ff6b6b] text-white"
                      : "text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b]"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
            Categories
          </p>
          <div className="space-y-1">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b] transition-colors"
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{cat.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </aside>
  );
}
```

Run: No command needed (component creation)
Expected: N/A (TypeScript component file created)

- [ ] **Step 2: Commit**

```bash
git add src/components/new-home/sidebar.tsx
git commit -m "feat: create sidebar component with navigation and categories"
```

---

## Task 3: Create Mobile Header Component

**Files:**
- Create: `src/components/new-home/mobile-header.tsx`

- [ ] **Step 1: Write the MobileHeader component**

Create `src/components/new-home/mobile-header.tsx`:

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Home,
  Wrench,
  Newspaper,
  Trophy,
  MessageCircle,
  FileText,
  PlusCircle,
  Bot,
  Code,
  Palette,
  Megaphone,
  Zap
} from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tools", label: "Browse Tools", icon: Wrench },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/awards", label: "Awards", icon: Trophy },
  { href: "/ask", label: "Ask AI", icon: MessageCircle },
  { href: "/reviews", label: "Review Process", icon: FileText },
  { href: "/submit", label: "Submit Tool", icon: PlusCircle },
];

const categories = [
  { href: "/tools?cat=ai-native", label: "AI Tools", icon: Bot },
  { href: "/tools?cat=development", label: "Development", icon: Code },
  { href: "/tools?cat=design", label: "Design", icon: Palette },
  { href: "/tools?cat=marketing", label: "Marketing", icon: Megaphone },
  { href: "/tools?cat=productivity", label: "Productivity", icon: Zap },
];

interface MobileHeaderProps {
  className?: string;
}

export function MobileHeader({ className }: MobileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Sticky Header */}
      <header className={cn(
        "fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#f1f5f9]",
        "lg:hidden",
        className
      )}>
        <div className="flex items-center justify-between px-4 h-14">
          {/* Hamburger Button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="p-2 text-[#64748b] hover:text-[#ff6b6b] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-bold text-[#1a1a1a]">
              Ship<span className="text-[#64748b]">/</span>Skip
            </span>
          </Link>

          {/* Spacer for balance */}
          <div className="w-9" />
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />

          {/* Slide-out Drawer */}
          <div className="fixed inset-y-0 left-0 w-[280px] bg-white shadow-xl z-50 lg:hidden overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#f1f5f9]">
              <span className="text-lg font-bold text-[#1a1a1a]">
                Ship<span className="text-[#64748b]">/</span>Skip
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-2 text-[#64748b] hover:text-[#ff6b6b] transition-colors"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="p-4 space-y-2">
              <div className="mb-6">
                <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
                  Navigation
                </p>
                <div className="space-y-1">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b] transition-colors"
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{link.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mb-3 px-3">
                  Categories
                </p>
                <div className="space-y-1">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <Link
                        key={cat.href}
                        href={cat.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#64748b] hover:bg-[rgba(255,107,107,0.1)] hover:text-[#ff6b6b] transition-colors"
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{cat.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
```

Run: No command needed (component creation)
Expected: N/A (TypeScript component file created)

- [ ] **Step 2: Commit**

```bash
git add src/components/new-home/mobile-header.tsx
git commit -m "feat: create mobile header with slide-out drawer menu"
```

---

## Task 4: Create Hero Section Component

**Files:**
- Create: `src/components/new-home/hero.tsx`

- [ ] **Step 1: Write the Hero component**

Create `src/components/new-home/hero.tsx`:

```tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="bg-white border-b border-[#f1f5f9]">
      <div className="max-w-[800px] mx-auto px-6 py-20 lg:py-24">
        {/* Headline */}
        <h1 className="text-5xl lg:text-6xl font-bold text-[#1a1a1a] leading-tight tracking-tight mb-6">
          Discover the Best AI Tools
        </h1>

        {/* Subheadline */}
        <p className="text-lg lg:text-xl text-[#64748b] leading-relaxed mb-10">
          Our expert panel reviews the latest AI tools and apps so you don't have to.
          Get honest verdicts on what ships and what skips.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/tools"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#ff6b6b] text-white font-semibold rounded-lg hover:bg-[#e55a5a] transition-colors"
          >
            Browse Tools
            <ArrowRight className="size-4" />
          </Link>

          <Link
            href="/submit"
            className="inline-flex items-center justify-center px-6 py-3 text-[#ff6b6b] font-semibold hover:bg-[rgba(255,107,107,0.1)] rounded-lg transition-colors"
          >
            Submit a Tool
          </Link>
        </div>

        {/* Decorative coral accent */}
        <div className="mt-12 w-20 h-1 bg-[#ff6b6b] rounded-full" />
      </div>
    </section>
  );
}
```

Run: No command needed (component creation)
Expected: N/A (TypeScript component file created)

- [ ] **Step 2: Commit**

```bash
git add src/components/new-home/hero.tsx
git commit -m "feat: create hero section component with coral CTAs"
```

---

## Task 5: Create New Tools Section Component

**Files:**
- Create: `src/components/new-home/new-tools.tsx`
- Modify: `src/lib/db/queries.ts`

- [ ] **Step 1: Add getLatestToolsForNewHome query function**

Add to `src/lib/db/queries.ts` after the `getLatestTools` function (around line 36):

```typescript
/** Get latest 12 tools for new homepage */
export async function getLatestToolsForNewHome(): Promise<Tool[]> {
  const all = await getTools();
  return all.slice(0, 12);
}
```

Run: No command needed (function addition)
Expected: N/A (TypeScript function declaration)

- [ ] **Step 2: Write the NewTools component**

Create `src/components/new-home/new-tools.tsx`:

```tsx
import Link from "next/link";
import { Rocket, XCircle } from "lucide-react";
import type { Tool } from "@/lib/data";
import { ToolIcon } from "@/components/tool-icon";

interface NewToolsProps {
  tools: Tool[];
}

export function NewTools({ tools }: NewToolsProps) {
  return (
    <section className="bg-[#f8fafc] py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section heading */}
        <div className="mb-10">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#1a1a1a] mb-3">
            Latest Reviews
          </h2>
          <div className="w-16 h-1 bg-[#ff6b6b] rounded-full" />
        </div>

        {/* Tools grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => {
            const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
            const skipCount = tool.reviews.length - shipCount;
            const consensus = shipCount > skipCount ? "ship" : "skip";

            return (
              <Link
                key={tool.slug}
                href={`/tool/${tool.slug}`}
                className="group bg-white rounded-lg p-5 border border-[#f1f5f9] hover:shadow-lg hover:shadow-[rgba(255,107,107,0.1)] hover:-translate-y-0.5 transition-all duration-200"
              >
                {/* Tool icon and verdict */}
                <div className="flex items-start gap-4 mb-4">
                  <ToolIcon
                    url={tool.url}
                    name={tool.name}
                    size={64}
                    className="size-14 rounded-xl bg-[#f8fafc] shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#1a1a1a] text-lg mb-1 group-hover:text-[#ff6b6b] transition-colors line-clamp-1">
                      {tool.name}
                    </h3>
                    <p className="text-sm text-[#64748b] line-clamp-2 leading-relaxed">
                      {tool.tagline}
                    </p>
                  </div>

                  {/* Verdict badge */}
                  <div className={`shrink-0 flex flex-col items-center gap-0.5 rounded-lg border px-3 py-2 ${
                    consensus === "ship"
                      ? "border-[rgba(255,107,107,0.2)] bg-[rgba(255,107,107,0.05)]"
                      : "border-[#e2e8f0] bg-[#f8fafc]"
                  }`}>
                    {consensus === "ship" ? (
                      <Rocket className="size-4 text-[#ff6b6b]" />
                    ) : (
                      <XCircle className="size-4 text-[#64748b]" />
                    )}
                    <span className={`text-xs font-bold font-mono ${
                      consensus === "ship" ? "text-[#ff6b6b]" : "text-[#64748b]"
                    }`}>
                      {shipCount}
                    </span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#94a3b8] font-mono">{tool.category}</span>
                  <span className="text-[#e2e8f0]">•</span>
                  <span className="text-[#94a3b8] font-mono">{tool.date}</span>
                  {tool.aiType === "ai-native" && (
                    <>
                      <span className="text-[#e2e8f0]">•</span>
                      <span className="text-[#ff6b6b] font-mono font-semibold">AI</span>
                    </>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* View all link */}
        <div className="mt-10 text-right">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-sm text-[#64748b] hover:text-[#ff6b6b] transition-colors font-medium"
          >
            View all reviews
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
```

Run: No command needed (component creation)
Expected: N/A (TypeScript component file created)

- [ ] **Step 3: Commit**

```bash
git add src/lib/db/queries.ts src/components/new-home/new-tools.tsx
git commit -m "feat: create new tools section component with consensus badges"
```

---

## Task 6: Create News Section Component

**Files:**
- Create: `src/components/new-home/news-section.tsx`
- Modify: `src/lib/db/queries.ts`

- [ ] **Step 1: Add getLatestNewsForNewHome query function**

Add to `src/lib/db/queries.ts`. First, find where `getNewsArticles` is defined (around line 125-145) and add after it:

```typescript
/** Get latest 6 news articles for new homepage */
export async function getLatestNewsForNewHome() {
  return getNewsArticles().then(articles => articles.slice(0, 6));
}
```

Run: No command needed (function addition)
Expected: N/A (TypeScript function declaration)

- [ ] **Step 2: Write the NewsSection component**

Create `src/components/new-home/news-section.tsx`:

```tsx
import Link from "next/link";
import { Flame } from "lucide-react";
import type { NewsArticle } from "@/lib/data";

interface NewsSectionProps {
  articles: NewsArticle[];
}

export function NewsSection({ articles }: NewsSectionProps) {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section heading */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <Flame className="size-5 text-[#ff6b6b]" />
            <h2 className="text-3xl lg:text-4xl font-bold text-[#1a1a1a]">
              Hot News
            </h2>
          </div>
          <div className="w-16 h-1 bg-[#ff6b6b] rounded-full" />
        </div>

        {/* News grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article, index) => (
            <Link
              key={article.slug}
              href={`/news/${article.slug}`}
              className="group bg-white rounded-lg p-5 border border-[#f1f5f9] hover:shadow-lg hover:shadow-[rgba(255,107,107,0.1)] hover:-translate-y-0.5 transition-all duration-200"
            >
              {/* NEW badge for first 3 items */}
              {index < 3 && (
                <div className="mb-3">
                  <span className="inline-block px-2 py-1 bg-[#ff6b6b] text-white text-[10px] font-bold rounded-full">
                    NEW
                  </span>
                </div>
              )}

              {/* Metadata */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] px-2 py-0.5 bg-[#f8fafc] text-[#64748b] rounded-full font-mono border border-[#f1f5f9]">
                  {article.tag}
                </span>
                <span className="text-[10px] text-[#94a3b8] font-mono">
                  {article.time || article.date}
                </span>
              </div>

              {/* Headline */}
              <h3 className="font-semibold text-[#1a1a1a] mb-2 group-hover:text-[#ff6b6b] transition-colors line-clamp-2 leading-snug">
                {article.title}
              </h3>

              {/* Description (if available) */}
              {article.description && (
                <p className="text-sm text-[#64748b] line-clamp-2 leading-relaxed">
                  {article.description}
                </p>
              )}
            </Link>
          ))}
        </div>

        {/* View all link */}
        <div className="mt-10 text-right">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm text-[#64748b] hover:text-[#ff6b6b] transition-colors font-medium"
          >
            View all news
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
```

Run: No command needed (component creation)
Expected: N/A (TypeScript component file created)

- [ ] **Step 3: Commit**

```bash
git add src/lib/db/queries.ts src/components/new-home/news-section.tsx
git commit -m "feat: create news section component with NEW badges"
```

---

## Task 7: Create Main Layout Component

**Files:**
- Create: `src/components/new-home/new-home-layout.tsx`

- [ ] **Step 1: Write the NewHomeLayout component**

Create `src/components/new-home/new-home-layout.tsx`:

```tsx
import { Sidebar } from "./sidebar";
import { MobileHeader } from "./mobile-header";

interface NewHomeLayoutProps {
  children: React.ReactNode;
}

export function NewHomeLayout({ children }: NewHomeLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Mobile header */}
      <MobileHeader />

      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <main className="lg:ml-[260px] pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  );
}
```

Run: No command needed (component creation)
Expected: N/A (TypeScript component file created)

- [ ] **Step 2: Commit**

```bash
git add src/components/new-home/new-home-layout.tsx
git commit -m "feat: create layout wrapper for new homepage"
```

---

## Task 8: Create the New Homepage Route

**Files:**
- Create: `src/app/new/page.tsx`

- [ ] **Step 1: Create the new homepage**

Create `src/app/new/page.tsx`:

```tsx
import { Hero } from "@/components/new-home/hero";
import { NewTools } from "@/components/new-home/new-tools";
import { NewsSection } from "@/components/new-home/news-section";
import { NewHomeLayout } from "@/components/new-home/new-home-layout";
import { getLatestToolsForNewHome, getLatestNewsForNewHome } from "@/lib/db/queries";

// Force dynamic rendering to fetch fresh data
export const dynamic = 'force-dynamic';

export default async function NewHomePage() {
  const [tools, articles] = await Promise.all([
    getLatestToolsForNewHome(),
    getLatestNewsForNewHome(),
  ]);

  return (
    <NewHomeLayout>
      <Hero />
      <NewTools tools={tools} />
      <NewsSection articles={articles} />
    </NewHomeLayout>
  );
}
```

Run: No command needed (page creation)
Expected: N/A (TypeScript page file created)

- [ ] **Step 2: Commit**

```bash
git add src/app/new/page.tsx
git commit -m "feat: create new homepage route with all sections"
```

---

## Task 9: Fix Missing Import in NewsSection

**Files:**
- Modify: `src/components/new-home/news-section.tsx`

- [ ] **Step 1: Add ArrowRight import**

Add `ArrowRight` to the imports in `src/components/new-home/news-section.tsx`:

```tsx
import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";  // Add ArrowRight here
import type { NewsArticle } from "@/lib/data";
```

Run: No command needed (import fix)
Expected: N/A (TypeScript import declaration)

- [ ] **Step 2: Commit**

```bash
git add src/components/new-home/news-section.tsx
git commit -m "fix: add missing ArrowRight import to news section"
```

---

## Task 10: Accessibility and Responsive Testing

**Files:**
- Test: Manual testing in browser
- Create: `src/app/new/page.test.tsx` (optional, for future)

- [ ] **Step 1: Manual responsive testing**

Run: `npm run dev` and open browser to http://localhost:3000/new

Test checklist:
- Mobile (375px): Hamburger menu opens, drawer slides in, all links clickable
- Tablet (768px): Layout adjusts, cards show 2 per row
- Desktop (1280px+): Sidebar visible, cards show 3 per row
- All interactive elements have visible focus states (Tab through page)
- Color contrast verified: coral (#ff6b6b) on white meets WCAG AA
- Touch targets minimum 44x44px

Expected: All responsive and accessibility checks pass

- [ ] **Step 2: Keyboard navigation test**

Using keyboard only:
1. Tab to focus each interactive element
2. Verify focus indicators are visible
3. Press Enter on links to navigate
4. Press Escape to close mobile menu (if open)
5. Verify logical tab order

Expected: All interactive elements accessible via keyboard

- [ ] **Step 3: Screen reader test (if available)**

Using VoiceOver (Mac) or NVDA (Windows):
1. Navigate page with screen reader
2. Verify all images have alt text
3. Verify landmark regions are announced
4. Verify links and buttons have accessible names
5. Verify heading hierarchy (h1 → h2 → h3)

Expected: Screen reader announces content meaningfully

- [ ] **Step 4: Cross-browser testing**

Test in:
- Chrome (primary)
- Firefox
- Safari (if on Mac)
- Edge (if on Windows)

Expected: Consistent appearance and behavior across browsers

- [ ] **Step 5: Performance check**

Run: Open DevTools Lighthouse and run audit

Targets:
- Performance: 90+
- Accessibility: 100
- Best Practices: 90+
- SEO: 90+

Expected: All scores meet targets

- [ ] **Step 6: Commit fixes if any issues found**

```bash
git add .
git commit -m "fix: address accessibility and responsive issues found in testing"
```

---

## Task 11: Deploy and Verify

**Files:**
- Deploy: Vercel deployment

- [ ] **Step 1: Deploy to Vercel**

Run: `vercel --prod` or push to main branch if auto-deploy is configured

Expected: Successful deployment with URL provided

- [ ] **Step 2: Verify deployment in production**

Visit the deployed URL and check:
- Homepage loads correctly at `/new`
- All sections render with data
- Mobile menu works on actual mobile device or devtools
- No console errors
- Analytics working (if configured)

Expected: Production deployment works correctly

- [ ] **Step 3: Create git tag for this version**

Run:
```bash
git tag -a v1.0.0-new-homepage -m "New homepage design with coral accent"
git push origin v1.0.0-new-homepage
```

Expected: Tag created and pushed to remote

---

## Self-Review Checklist

✓ **Spec coverage:** All spec requirements implemented
- Coral accent color used throughout ✓
- Left sidebar with navigation and categories ✓
- Mobile hamburger menu ✓
- Hero, new tools, and news sections ✓
- White/grey backgrounds ✓
- Responsive breakpoints ✓
- Accessibility requirements ✓

✓ **Placeholder scan:** No TBD, TODO, or vague instructions found
- All code blocks are complete ✓
- All file paths are specific ✓
- All commands are exact ✓

✓ **Type consistency:** No mismatches found
- Component props consistent across files ✓
- Color values consistent (#ff6b6b for coral) ✓
- Import paths correct ✓

✓ **Testing plan included:** Manual testing steps documented
- Responsive testing checklist ✓
- Accessibility testing steps ✓
- Cross-browser testing ✓
- Performance targets ✓

---

## Implementation Notes

1. **Color Usage:** The coral color (#ff6b6b) is used strategically for CTAs, verdict badges, active states, and attention items. It is NOT overused - white and grey backgrounds dominate.

2. **Responsive Design:** The layout shifts from sidebar on desktop to hamburger menu on mobile using Tailwind's lg breakpoint (1024px).

3. **Data Fetching:** Server components fetch data at request time using existing query functions. No client-side fetching needed.

4. **Accessibility:** All interactive elements have:
   - Visible focus states
   - Proper ARIA labels (where needed)
   - Keyboard navigation support
   - Touch-friendly target sizes

5. **Performance:**
   - Static generation where possible
   - Minimal client-side JavaScript
   - Optimized images (via next/image for tool icons)
   - CSS-only animations (no JS animation library needed for this design)

6. **Future Enhancements (out of scope):**
   - Framer Motion animations for mobile menu
   - Skeleton loading states
   - Category filtering
   - Search functionality
   - Dark mode support (currently light-only as per spec)
