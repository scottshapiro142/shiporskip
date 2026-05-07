# Landing Page & Auth-Gated Routing

## Overview

Create a dedicated landing page for logged-out visitors at `/` that explains what Ship or Skip is and drives account creation. Logged-in users are redirected to a dashboard at `/home` (the current homepage content). All review content remains public — the gate is on participation features (voting, commenting, challenging panelists).

## Routing Architecture

### Routes

| Route | Auth State | Content |
|-------|-----------|---------|
| `/` | Logged out | Landing page (marketing) |
| `/` | Logged in | Redirect to `/home` |
| `/home` | Logged in | Dashboard (current homepage content) |
| `/home` | Logged out | Redirect to `/` |
| `/how-it-works` | Public | Full explanation of review process and panel |
| All other routes | Public | No auth changes — tool pages, blog, news, etc. remain open |

### Middleware

New `src/middleware.ts` that checks NextAuth session:
- Authenticated user hits `/` → 302 redirect to `/home`
- Unauthenticated user hits `/home` → 302 redirect to `/`
- All other paths pass through unchanged

### Files to Create/Move

- `src/app/page.tsx` — **Rewrite** to landing page
- `src/app/home/page.tsx` — **New file**, receives current dashboard content from `page.tsx`
- `src/middleware.ts` — **New file**, session check + redirects for `/` and `/home`
- `src/app/how-it-works/page.tsx` — **New file**, dedicated page about the review process

## Landing Page Sections (top to bottom)

### 1. Hero

- Purple gradient background
- Headline: "Should you use that AI tool? Seven critics weigh in daily."
- Subtitle: "We test AI tools so you don't have to. Sign up to vote, challenge our panel, and help shape the verdict."
- Primary CTA: "Create Account" (white button, links to `/sign-up`)
- Secondary CTA: "Subscribe to Newsletter" (outline button)

### 2. Your Vote Changes the Verdict

The core participation pitch. Communicates that user votes actually influence panelist decisions.

- Section header: "Your Vote Changes the Verdict"
- Headline: "Our panelists listen. Your voice shapes the outcome."
- Explainer text: When the community disagrees with the panel, reviewers revisit their verdict. Enough votes can flip a Ship to a Skip — or rescue a tool the panel dismissed.
- **Live example card** showing a real tool where the panel and community disagree:
  - Tool name + panel verdict (e.g., "Panel: Skip 4-3")
  - Community vote bar (e.g., "73% of users voted Ship, 842 votes")
  - "Verdict Overturned" badge showing the outcome
- **3 participation cards:**
  - Vote — Cast Ship or Skip on every tool
  - Comment — Share your real-world experience
  - Challenge — Disagree? Make the panel reconsider
- CTA: "Sign Up to Vote" button

Data: Pull from actual most-contested tool in the database. Fall back to mock data if no contested tool exists yet.

### 3. How It Works Teaser

3-step horizontal flow:
1. Submit a tool — Suggest any AI tool for review
2. 7 critics review it — Each scores independently
3. Community weighs in — Vote, comment, challenge

Link: "Learn more about how it works" → `/how-it-works`

### 4. Meet the Panel

Brief strip showing all 7 reviewer avatars with name and one-line style description. Uses existing `reviewers` data and `getReviewerAvatar()`.

No deep bios here — those go on `/how-it-works`.

### 5. Stats / Social Proof

Horizontal stat bar with dividers:
- Tools Reviewed (from `tools.length`)
- Expert Reviews (tools * 7)
- Community Votes (from DB or placeholder until voting is built)
- Ship Rate (from `verdictStats`)

### 6. Newsletter Band

Dark background section:
- Headline: "Get the verdict before everyone else."
- Subtitle: "One tool. One verdict. Every morning. Not ready to sign up? Subscribe to our newsletter instead."
- Email input + Subscribe button (uses existing `NewsletterSignup` component)

## Content Gating Strategy

**Everything remains public (logged out):**
- All verdicts, full 7-reviewer breakdowns, scores, and takes
- Blog, news, categories, tool pages
- Browse and search

**Requires account (logged in) to participate:**
- Vote Ship or Skip on any tool (community poll)
- Comment / discuss on reviews
- Challenge a reviewer's take
- Submit tools for review
- Bookmarks

Note: Voting, commenting, and challenging are future features not yet built. The landing page will market them as reasons to sign up. The actual feature implementation is out of scope for this spec.

## How It Works Page (Separate)

`/how-it-works` — a dedicated public page covering:
- Full explanation of the review process
- Detailed profiles of all 7 reviewers with their perspectives and biases
- How scoring works
- How community voting influences verdicts
- How to submit a tool

This page is out of scope for this spec but is referenced from the landing page.

## Dashboard Page (`/home`)

Receives the current `page.tsx` content as-is. No changes to the dashboard layout or functionality — just moved to a new route.

The only modification: remove any marketing-oriented content (newsletter CTA band, "Submit a Tool" section) since logged-in users have already converted. Keep:
- Today's Verdict
- The Panel strip
- This Week's Signal
- Recent Verdicts grid
- Browse by Category

## Nav Changes

The `SiteNav` component already shows different UI for logged-in vs logged-out users. No changes needed except:
- Logo/home link should point to `/` for everyone (middleware handles the redirect)
- Ensure "Sign In" button is visible on the landing page
