# Landing Page & Auth-Gated Routing — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a dedicated marketing landing page for logged-out users at `/`, move the current dashboard to `/home`, and add middleware to route between them based on auth state.

**Architecture:** The existing `src/proxy.ts` is extended with auth-aware redirects for `/` and `/home`. Current `page.tsx` content moves to `src/app/home/page.tsx`. A new `page.tsx` becomes the landing page with 6 sections: hero, participation pitch, how-it-works teaser, panel strip, stats, and newsletter band.

**Tech Stack:** Next.js 16 App Router, NextAuth v5 (`auth()`), Tailwind CSS v4, existing components (`NewsletterSignup`, reviewer data)

---

## File Structure

| File | Action | Responsibility |
|------|--------|---------------|
| `src/proxy.ts` | Modify | Add auth-aware redirects for `/` and `/home` |
| `src/app/home/page.tsx` | Create | Dashboard (current homepage content, logged-in users) |
| `src/app/page.tsx` | Rewrite | Landing page (logged-out marketing) |
| `src/app/how-it-works/page.tsx` | Create | Stub page (links from landing, full content is future work) |

---

### Task 1: Add auth-aware routing to proxy.ts

**Files:**
- Modify: `src/proxy.ts`

- [ ] **Step 1: Read current proxy.ts**

Current content:
```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.set('x-pathname', request.nextUrl.pathname)
  return response
}
```

- [ ] **Step 2: Update proxy.ts with auth-aware redirects**

Replace the full content of `src/proxy.ts` with:

```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'

export async function proxy(request: NextRequest) {
  const session = await auth()
  const { pathname } = request.nextUrl

  // Logged-in users hitting "/" → redirect to "/home"
  if (pathname === '/' && session?.user) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  // Logged-out users hitting "/home" → redirect to "/"
  if (pathname === '/home' && !session?.user) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  const response = NextResponse.next()
  response.headers.set('x-pathname', pathname)
  return response
}
```

- [ ] **Step 3: Verify the dev server starts without errors**

Run: `npm run dev`

Open `http://localhost:3000` in a browser while logged out — should see the current homepage (landing page not built yet, but no redirect loop). Open in an incognito window to confirm no errors.

- [ ] **Step 4: Commit**

```bash
git add src/proxy.ts
git commit -m "feat: add auth-aware routing for / and /home"
```

---

### Task 2: Move current homepage to /home dashboard

**Files:**
- Create: `src/app/home/page.tsx`
- Modify: `src/app/page.tsx` (temporary — will be fully rewritten in Task 3)

- [ ] **Step 1: Create src/app/home directory**

```bash
mkdir -p src/app/home
```

- [ ] **Step 2: Copy current page.tsx to home/page.tsx**

Copy the entire contents of `src/app/page.tsx` to `src/app/home/page.tsx`. No changes to the code — it's a straight copy.

- [ ] **Step 3: Remove marketing sections from the dashboard**

In `src/app/home/page.tsx`, remove sections 7 (Newsletter Conversion Band) and 8 (Submit a Tool) — everything from the `{/* 7. NEWSLETTER CONVERSION BAND */}` comment through the end of section 8's closing `</section>`. These are marketing sections that logged-in users don't need.

The dashboard should end after the "Browse by Category" section (section 6).

- [ ] **Step 4: Replace page.tsx with a temporary placeholder**

Replace the full content of `src/app/page.tsx` with a minimal placeholder so the landing page route works while we build the real one in Task 3:

```tsx
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="text-center py-20">
      <h1 className="text-3xl font-bold">Ship or Skip</h1>
      <p className="mt-4 text-gray-500">Landing page coming soon.</p>
      <Link href="/sign-up" className="mt-6 inline-block bg-[#6c5ce7] text-white px-6 py-3 rounded-lg font-medium">
        Create Account
      </Link>
    </div>
  );
}
```

- [ ] **Step 5: Test routing**

Run: `npm run dev`

- Visit `http://localhost:3000` logged out → should see placeholder landing page
- Visit `http://localhost:3000/home` logged out → should redirect to `/`
- Log in → visiting `/` should redirect to `/home` which shows the full dashboard
- Verify `/home` shows the current dashboard content (minus newsletter/submit sections)

- [ ] **Step 6: Commit**

```bash
git add src/app/home/page.tsx src/app/page.tsx
git commit -m "feat: move dashboard to /home, add placeholder landing page"
```

---

### Task 3: Build the landing page

**Files:**
- Rewrite: `src/app/page.tsx`

This is the main task. The landing page has 6 sections and uses server-side data fetching for stats and the "most contested" tool example.

- [ ] **Step 1: Write the landing page**

Replace the full content of `src/app/page.tsx` with:

```tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getVerdictStats, getMostContested, reviewers, getReviewerAvatar } from "@/lib/db/queries";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { getLatestTools } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [verdictStats, mostContested, tools] = await Promise.all([
    getVerdictStats(),
    getMostContested(),
    getLatestTools(),
  ]);

  // Find the most contested tool for the "Your Vote Changes the Verdict" example
  const contested = mostContested[0];
  const contestedTool = contested
    ? tools.find((t) => t.slug === contested.slug)
    : null;
  const contestedShipCount = contested?.shipCount ?? 3;
  const contestedSkipCount = contested?.skipCount ?? 4;
  const contestedTotal = contestedShipCount + contestedSkipCount;
  const contestedVerdict = contestedShipCount > contestedSkipCount ? "Ship" : "Skip";

  return (
    <div className="space-y-0 -mx-4 sm:-mx-6 -mt-24 pt-0">

      {/* ═══════════════════════════════════════════
          1. HERO
          ═══════════════════════════════════════════ */}
      <section className="bg-gradient-to-br from-[#6c5ce7] to-[#5a4bd1] text-white px-6 sm:px-10 py-20 sm:py-28 text-center">
        <p className="text-[12px] font-bold tracking-[3px] uppercase opacity-80 mb-4">
          Ship or Skip
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] max-w-2xl mx-auto">
          Should you use that AI tool? Seven critics weigh in daily.
        </h1>
        <p className="mt-5 text-[16px] sm:text-lg opacity-85 max-w-xl mx-auto leading-relaxed">
          We test AI tools so you don&apos;t have to. Sign up to vote, challenge our panel, and help shape the verdict.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/sign-up"
            className="inline-flex items-center justify-center gap-2 bg-white text-[#6c5ce7] font-bold text-[15px] px-8 py-3.5 rounded-xl hover:bg-gray-100 transition-colors"
          >
            Create Account
          </Link>
          <Link
            href="#newsletter"
            className="inline-flex items-center justify-center gap-2 border-[1.5px] border-white/50 text-white font-semibold text-[15px] px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
          >
            Subscribe to Newsletter
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          2. YOUR VOTE CHANGES THE VERDICT
          ═══════════════════════════════════════════ */}
      <section className="bg-[#fafaff] px-6 sm:px-10 py-16 sm:py-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold text-[#6c5ce7] uppercase tracking-[2px] mb-3">
              Your Vote Changes the Verdict
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Our panelists listen. Your voice shapes the outcome.
            </h2>
            <p className="mt-3 text-[15px] text-gray-500 leading-relaxed max-w-lg mx-auto">
              When the community disagrees with the panel, our reviewers revisit their verdict. Enough votes can flip a Ship to a Skip — or rescue a tool the panel dismissed.
            </p>
          </div>

          {/* Example card */}
          <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-[11px] text-gray-400 font-semibold">EXAMPLE</p>
                  <p className="text-xl font-extrabold text-gray-900 mt-0.5">
                    {contested?.name ?? "Notion AI"}
                  </p>
                </div>
                <span className={`text-[12px] font-bold px-3 py-1 rounded-full ${
                  contestedVerdict === "Skip"
                    ? "bg-red-50 text-red-500"
                    : "bg-[#eeeefe] text-[#5558e3]"
                }`}>
                  Panel: {contestedVerdict} ({contestedShipCount}–{contestedSkipCount})
                </span>
              </div>
            </div>
            <div className="p-5 bg-green-50/50">
              <div className="flex h-2 rounded-full overflow-hidden mb-3">
                <div className="bg-[#6c5ce7]" style={{ width: "73%" }} />
                <div className="bg-gray-200 flex-1" />
              </div>
              <div className="flex justify-between items-center">
                <p className="text-[13px] text-gray-700">
                  <strong className="text-[#6c5ce7]">73%</strong> of users voted <strong>Ship</strong>
                </p>
                <p className="text-[11px] text-gray-400">842 votes</p>
              </div>
            </div>
            <div className="px-5 py-3.5 bg-[#eeeefe] flex items-center gap-3">
              <span className="text-lg">&#x1F504;</span>
              <div>
                <p className="text-[13px] font-bold text-[#5558e3]">Verdict Overturned</p>
                <p className="text-[11px] text-gray-500">2 panelists changed their vote after community feedback</p>
              </div>
            </div>
          </div>

          {/* 3 participation cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 max-w-lg sm:max-w-none mx-auto">
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl mb-2">&#x1F5F3;</p>
              <p className="text-[14px] font-bold text-gray-900">Vote</p>
              <p className="text-[12px] text-gray-500 mt-1">Cast Ship or Skip on every tool</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl mb-2">&#x1F4AC;</p>
              <p className="text-[14px] font-bold text-gray-900">Comment</p>
              <p className="text-[12px] text-gray-500 mt-1">Share your real-world experience</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl mb-2">&#x26A1;</p>
              <p className="text-[14px] font-bold text-gray-900">Challenge</p>
              <p className="text-[12px] text-gray-500 mt-1">Disagree? Make the panel reconsider</p>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white font-bold text-[15px] px-8 py-3.5 rounded-xl transition-colors"
            >
              Sign Up to Vote <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          3. HOW IT WORKS TEASER
          ═══════════════════════════════════════════ */}
      <section className="bg-white px-6 sm:px-10 py-16 sm:py-20 border-y border-gray-100">
        <div className="max-w-2xl mx-auto">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[2px] text-center mb-8">
            How It Works
          </p>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-4 justify-center">
            {[
              { step: "1", title: "Submit a tool", desc: "Suggest any AI tool for review" },
              { step: "2", title: "7 critics review it", desc: "Each scores independently" },
              { step: "3", title: "Community weighs in", desc: "Vote, comment, challenge" },
            ].map((item, i) => (
              <div key={item.step} className="flex sm:flex-col items-center sm:items-center gap-4 sm:gap-0 sm:text-center flex-1">
                <div className="size-10 rounded-xl bg-[#eeeefe] text-[#6c5ce7] font-bold flex items-center justify-center shrink-0 sm:mb-3">
                  {item.step}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-gray-900">{item.title}</p>
                  <p className="text-[12px] text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                {i < 2 && (
                  <ArrowRight className="hidden sm:block size-4 text-gray-300 absolute" style={{ display: "none" }} />
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/how-it-works"
              className="text-[13px] text-[#6c5ce7] font-semibold hover:text-[#5a4bd1] transition-colors"
            >
              Learn more about how it works <ArrowRight className="size-3.5 inline ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          4. MEET THE PANEL
          ═══════════════════════════════════════════ */}
      <section className="bg-[#fafaff] px-6 sm:px-10 py-16 sm:py-20">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[2px] text-center mb-8">
          Meet the Panel
        </p>
        <div className="flex flex-wrap gap-4 justify-center max-w-2xl mx-auto">
          {reviewers.map((r) => (
            <div key={r.id} className="text-center w-[80px]">
              <img
                src={getReviewerAvatar(r.avatar, 64)}
                alt={r.name}
                className="size-14 rounded-full bg-gray-100 mx-auto mb-2"
              />
              <p className="text-[11px] font-bold text-gray-900 leading-tight">
                {r.name.replace("The ", "")}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-snug">
                {r.style}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          5. STATS / SOCIAL PROOF
          ═══════════════════════════════════════════ */}
      <section className="bg-white px-6 sm:px-10 py-12 border-y border-gray-100">
        <div className="flex flex-wrap gap-8 sm:gap-12 justify-center text-center">
          {[
            { value: `${tools.length}+`, label: "Tools Reviewed" },
            { value: `${(tools.length * 7).toLocaleString()}+`, label: "Expert Reviews" },
            { value: `${verdictStats.shipRate}%`, label: "Ship Rate" },
          ].map((stat, i, arr) => (
            <div key={stat.label} className="flex items-center gap-8 sm:gap-12">
              <div>
                <p className="text-3xl sm:text-4xl font-extrabold text-gray-900">{stat.value}</p>
                <p className="text-[11px] text-gray-400 mt-1">{stat.label}</p>
              </div>
              {i < arr.length - 1 && (
                <div className="hidden sm:block w-px h-10 bg-gray-200" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          6. NEWSLETTER BAND
          ═══════════════════════════════════════════ */}
      <section id="newsletter" className="bg-gray-900 text-white px-6 sm:px-10 py-16 sm:py-20">
        <div className="max-w-md mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Get the verdict before everyone else.
          </h2>
          <p className="mt-3 text-gray-400 text-[15px] leading-relaxed">
            One tool. One verdict. Every morning. Not ready to sign up? Subscribe to our newsletter instead.
          </p>
          <div className="mt-6">
            <NewsletterSignup dark />
          </div>
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 2: Test the landing page visually**

Run: `npm run dev`

Visit `http://localhost:3000` in an incognito/logged-out window. Verify:
- Hero section renders with purple gradient, headline, and both CTA buttons
- "Your Vote Changes the Verdict" section shows with example card
- How It Works shows 3 steps
- Panel avatars render correctly
- Stats show real numbers from the database
- Newsletter band renders at the bottom with dark background
- "Create Account" links to `/sign-up`
- "Subscribe to Newsletter" scrolls to the newsletter section

- [ ] **Step 3: Test mobile responsiveness**

Resize browser to ~375px width. Verify:
- Hero stacks CTAs vertically
- Participation cards stack vertically
- How It Works steps stack vertically
- Panel avatars wrap properly
- Stats wrap properly

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: build landing page with hero, participation pitch, and social proof"
```

---

### Task 4: Create /how-it-works stub page

**Files:**
- Create: `src/app/how-it-works/page.tsx`

This is a stub that the landing page links to. Full content is future work.

- [ ] **Step 1: Create the directory and page**

```bash
mkdir -p src/app/how-it-works
```

Write `src/app/how-it-works/page.tsx`:

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { reviewers, getReviewerAvatar } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "How It Works — Ship or Skip",
  description: "Learn how Ship or Skip reviews AI tools with a panel of seven critics and community voting.",
};

export default function HowItWorks() {
  return (
    <div className="max-w-3xl mx-auto space-y-12 py-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          How Ship or Skip Works
        </h1>
        <p className="mt-3 text-[15px] text-gray-500 leading-relaxed max-w-xl">
          Every day, our panel of seven critics independently reviews an AI tool and delivers a verdict: Ship or Skip. Then the community weighs in.
        </p>
      </div>

      {/* The Process */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-4">The Review Process</h2>
        <div className="space-y-4">
          {[
            { step: "1", title: "A tool is submitted", desc: "Anyone can suggest an AI tool for review. The most requested tools get reviewed first." },
            { step: "2", title: "Seven critics review independently", desc: "Each reviewer evaluates the tool from their unique perspective — builder, skeptic, futurist, creator, founder, PM, and designer. They don't see each other's reviews until all are submitted." },
            { step: "3", title: "The verdict is revealed", desc: "Majority rules: if 4 or more critics say Ship, it's a Ship. Otherwise, it's a Skip. Split verdicts are flagged as contested." },
            { step: "4", title: "The community weighs in", desc: "Signed-up users vote Ship or Skip, leave comments, and challenge specific reviewer takes. When the community strongly disagrees, panelists revisit their verdict." },
          ].map((item) => (
            <div key={item.step} className="flex gap-4 items-start">
              <div className="size-8 rounded-lg bg-[#eeeefe] text-[#6c5ce7] font-bold text-sm flex items-center justify-center shrink-0">
                {item.step}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{item.title}</p>
                <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The Panel */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-4">The Panel</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {reviewers.map((r) => (
            <div key={r.id} className="flex gap-4 items-start rounded-xl border border-gray-200 bg-white p-4">
              <img
                src={getReviewerAvatar(r.avatar, 64)}
                alt={r.name}
                className="size-12 rounded-full bg-gray-100 shrink-0"
              />
              <div>
                <p className="font-semibold text-gray-900">{r.name}</p>
                <p className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">{r.style}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl bg-[#fafaff] border border-gray-200 p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900">Ready to have your say?</h2>
        <p className="mt-2 text-sm text-gray-500">Sign up to vote, comment, and challenge the panel.</p>
        <Link
          href="/sign-up"
          className="inline-flex items-center gap-2 mt-4 bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white font-bold px-6 py-3 rounded-xl transition-colors"
        >
          Create Account <ArrowRight className="size-4" />
        </Link>
      </section>
    </div>
  );
}
```

- [ ] **Step 2: Test the page**

Run: `npm run dev`

Visit `http://localhost:3000/how-it-works`. Verify:
- Page renders with title, 4-step process, panel grid, and CTA
- Reviewer avatars load correctly
- "Create Account" links to `/sign-up`
- Link from landing page "Learn more about how it works" navigates here

- [ ] **Step 3: Commit**

```bash
git add src/app/how-it-works/page.tsx
git commit -m "feat: add how-it-works page with review process and panel profiles"
```

---

### Task 5: Full integration test and cleanup

**Files:**
- Verify: all files from Tasks 1–4

- [ ] **Step 1: Test the full logged-out flow**

In an incognito browser window (logged out):
1. Visit `/` → see landing page
2. Visit `/home` → redirected to `/`
3. Click "Create Account" → goes to `/sign-up`
4. Click "Subscribe to Newsletter" → scrolls to newsletter section
5. Click "Learn more about how it works" → goes to `/how-it-works`
6. Click "Browse all reviews" or any tool link → public pages still work

- [ ] **Step 2: Test the full logged-in flow**

Log in to the app:
1. Visit `/` → redirected to `/home`
2. `/home` shows the dashboard with verdicts, panel, categories
3. Dashboard does NOT show newsletter band or "Submit a Tool" marketing sections
4. All other pages (tool pages, blog, news) still work normally
5. Sign out → redirected flow works, landing page shows again

- [ ] **Step 3: Test nav behavior**

- Logged out: nav shows "Sign In" button, logo links to `/`
- Logged in: nav shows avatar menu, logo links to `/` (which redirects to `/home`)

- [ ] **Step 4: Run the build**

```bash
npm run build
```

Fix any TypeScript or build errors. Common issues:
- Import paths that changed
- Missing type exports

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "fix: resolve build errors from landing page routing changes"
```

(Skip this step if the build passes clean.)
