# Scroll-Driven Five-Window Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the click-driven automatic intro with a reversible, native-scroll sequence that reveals five vertical photo windows one by one, expands window 3 into the Day 1 hero, and then enters the existing Day 1 page.

**Architecture:** Keep `JourneyIntro` as the state owner, give the intro a tall scroll track with a sticky visual stage, and move all scroll-to-animation mapping into `useIntroTimeline`. Use one GSAP timeline controlled by ScrollTrigger `scrub`, with stable data attributes exposing observable phases to browser tests. The existing Day 1 journey component remains the downstream destination.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules, GSAP, ScrollTrigger, Playwright, Node test runner.

## Global Constraints

- No autoplay after clicking “开始旅程”.
- Desktop uses five equal narrow vertical windows; mobile keeps three visible windows.
- Reveal order is 1 → 2 → 3 → 4 → 5 with directions top, bottom, top, bottom, top.
- No new title or subtitle appears during the five-window sequence.
- Window 3 is the only window that expands into the Day 1 full-screen image.
- Use native scrolling; do not add Lenis, scroll snapping, or wheel interception.
- Preserve reduced-motion and animation-failure fallbacks.

---

### Task 1: Encode the new user-visible scroll contract

**Files:**
- Modify: `tests/browser/journey-intro.spec.ts`
- Modify: `tests/journey-intro-dynamics.test.mjs`

**Interfaces:**
- Consumes: rendered `JourneyIntro` data attributes and `introDynamics.js` progress helpers.
- Produces: failing tests for autoplay prevention, alternating reveal direction, central-window expansion, and delayed Day 1 entry.

- [ ] **Step 1: Write a browser test that clicks Start, waits, and asserts Day 1 stays hidden until scrolling.**
- [ ] **Step 2: Write assertions that each window exposes its reveal direction and that no transition title exists.**
- [ ] **Step 3: Add pure progress-boundary tests for five reveal segments followed by the expansion segment.**
- [ ] **Step 4: Run `npm test` and the focused Playwright intro spec and verify the new expectations fail because the old intro autocompletes.**

### Task 2: Implement deterministic scroll progress mapping

**Files:**
- Modify: `components/journey-intro/introDynamics.js`
- Modify: `components/journey-intro/introDynamics.d.ts`
- Modify: `components/journey-intro/useIntroTimeline.ts`

**Interfaces:**
- Produces: `selectIntroPhase(progress)` returning a five-window reveal phase, center expansion phase, or completion phase.
- Produces: a ScrollTrigger-controlled GSAP timeline whose completion callback fires only when scroll reaches the end.

- [ ] **Step 1: Implement the minimal pure phase helper required by Task 1 tests.**
- [ ] **Step 2: Register ScrollTrigger and replace the time-based timeline with a pinned scrub timeline.**
- [ ] **Step 3: Reveal windows sequentially using alternating `clipPath` origins, then expand center window 3 and fade the other four.**
- [ ] **Step 4: Clean up the timeline and ScrollTrigger through the existing GSAP context.**
- [ ] **Step 5: Run `npm test` and verify the pure dynamics tests pass.**

### Task 3: Give the intro stable sticky layout and state semantics

**Files:**
- Modify: `components/journey-intro/JourneyIntro.tsx`
- Modify: `components/journey-intro/ScenicWindows.tsx`
- Modify: `components/journey-intro/journeyIntro.module.css`
- Modify: `components/journey-intro/types.ts`

**Interfaces:**
- Consumes: scroll lifecycle callbacks from `useIntroTimeline`.
- Produces: a 350vh scroll track, a 100dvh sticky stage, five full-height equal columns, `data-reveal-direction`, and a separate normal-flow Day 1 section.

- [ ] **Step 1: Replace the fixed one-screen intro shell with a tall scroll track and sticky stage.**
- [ ] **Step 2: Add stable reveal-direction attributes to the five windows.**
- [ ] **Step 3: Keep Day 1 hidden during window reveal and center expansion; expose it only after scroll completion.**
- [ ] **Step 4: Add the reduced-motion and mobile three-window CSS behavior.**
- [ ] **Step 5: Run the focused Playwright spec and verify the scrolling contract passes.**

### Task 4: Regression and visual verification

**Files:**
- Modify only if verification reveals a scoped intro defect.

**Interfaces:**
- Consumes: completed scroll intro.
- Produces: verified desktop and mobile behavior without regressions.

- [ ] **Step 1: Run `npm test`.**
- [ ] **Step 2: Run `npm run typecheck` with the known nested `qinggan-experience` project excluded or independently scoped, and confirm the root files type-check.**
- [ ] **Step 3: Run `npx playwright test tests/browser/journey-intro.spec.ts`.**
- [ ] **Step 4: Inspect the first scene at desktop and mobile sizes in the local browser, including forward and reverse scrolling.**
- [ ] **Step 5: Confirm no files outside the intro, its focused tests, and these design documents changed.**

