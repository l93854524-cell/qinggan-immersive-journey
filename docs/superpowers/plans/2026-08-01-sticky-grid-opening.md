# Sticky Grid Opening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the five-strip intro with a direct React port of the MIT-licensed Codrops Sticky Grid Scroll using the user's 12 images and final Chinese copy.

**Architecture:** Keep `JourneyIntro` as the page-state owner, replace `ScenicWindows` with a focused `StickyGridScene`, and port the upstream GSAP timelines into a React-scoped hook with cleanup. Preserve the upstream 3-column grouping and motion constants; the surrounding Next.js page only supplies state transitions and Day 1 content.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS Modules, GSAP, ScrollTrigger, Playwright.

## Global Constraints

- Use exactly the 12 user-supplied images; do not repeat or generate images.
- Preserve upstream motion values: `425vh`, `scale: 2.05`, side columns `xPercent: ±40`, center items `yPercent: ±40`, and the original overlap timings.
- Final copy is exactly `青甘大环线` and `世界远比想象中辽阔，而旅程才刚刚开始。`
- No automatic playback or jump; scroll position owns progress and reverse playback.
- Preserve the upstream MIT license and attribution.
- Do not change Day 1–Day 8 content or interactions.

---

### Task 1: Asset bundle and scene contract

**Files:**
- Create: `public/media/sticky-grid/01.png` through `public/media/sticky-grid/12.png`
- Create: `components/journey-intro/stickyGridMedia.ts`
- Modify: `tests/browser/journey-intro.spec.ts`

**Interfaces:**
- Produces: `stickyGridMedia: ReadonlyArray<{ src: string; alt: string }>` with exactly 12 items.

- [ ] Add a browser test that expects 12 `[data-testid="sticky-grid-item"]` elements and the two exact text strings after clicking “开始旅程”.
- [ ] Run `npm run test:browser -- tests/browser/journey-intro.spec.ts --grep "sticky grid"`; verify it fails because the new grid does not exist.
- [ ] Copy the five cover images, five Day 8 images, D2 image, and D7 image into numbered public paths; define all 12 entries in `stickyGridMedia.ts`.
- [ ] Commit with `feat: add sticky grid travel media`.

### Task 2: Direct upstream layout port

**Files:**
- Create: `components/journey-intro/StickyGridScene.tsx`
- Modify: `components/journey-intro/JourneyIntro.tsx`
- Modify: `components/journey-intro/journeyIntro.module.css`
- Modify: `tests/browser/journey-intro.spec.ts`

**Interfaces:**
- `StickyGridScene` consumes `active`, `itemRefs`, `gridRef`, `titleRef`, and `descriptionRef`.
- Renders one sticky wrapper, centered content, gallery, 3-column grid, and 12 square items.

- [ ] Extend the failing test to assert a 3-column grid, square items, a `425vh` track, and absence of the old scenic windows.
- [ ] Run the focused browser test and verify the layout assertions fail.
- [ ] Port the upstream HTML hierarchy into `StickyGridScene.tsx`; render the exact Chinese copy and 12 configured images.
- [ ] Port upstream CSS proportions into the module: sticky wrapper, 736/1440 viewport-relative gallery width, 32/1440 column gap, 40/1440 row gap, square items, and centered content.
- [ ] Replace `ScenicWindows` usage in `JourneyIntro`; keep existing hero and Day 1 boundaries.
- [ ] Run the focused test and verify the structural assertions pass.
- [ ] Commit with `feat: port sticky grid scene layout`.

### Task 3: Direct upstream motion port

**Files:**
- Create: `components/journey-intro/useStickyGridTimeline.ts`
- Modify: `components/journey-intro/JourneyIntro.tsx`
- Delete: `components/journey-intro/useIntroTimeline.ts`
- Modify: `tests/browser/journey-intro.spec.ts`

**Interfaces:**
- `useStickyGridTimeline` consumes scene refs and `onDayOneActive(active: boolean)`.
- It groups items by `index % 3`, creates the upstream reveal timeline, zoom timeline, content reveal, and cleans all GSAP/ScrollTrigger state on unmount.

- [ ] Add a failing behavior test sampling early, middle, and late scroll positions: alternating column vertical offsets early; grid scale above 1 and side-column horizontal separation in the middle; exact title and description visible late; reverse scroll restores the early state.
- [ ] Run the focused browser test and verify it fails against the static grid.
- [ ] Port `groupItemsByColumn`, `gridRevealTimeline`, `gridZoomTimeline`, and main timeline from upstream with the original easing, stagger, overlap, and transform constants.
- [ ] Adapt content reveal to React refs and use timeline progress for Day 1 readiness; add reduced-motion direct handoff.
- [ ] Run the focused browser test and verify all sampled states pass.
- [ ] Commit with `feat: port sticky grid scroll timeline`.

### Task 4: Licensing, regression verification, and visual handoff

**Files:**
- Create: `components/journey-intro/STICKY-GRID-LICENSE.md`
- Modify: `tests/journey-intro-structure.test.mjs`
- Modify: `tests/browser/journey-intro.spec.ts`

**Interfaces:**
- License file records Theo Plawinski/Codrops copyright, MIT terms, repository URL, and adapted files.

- [ ] Add a regression assertion that the Day 1 heading appears only after the sticky grid track completes and existing Day 1 interaction remains reachable.
- [ ] Add the upstream MIT license and attribution.
- [ ] Run `npm test`, `npm run typecheck`, `npm run test:browser -- tests/browser/journey-intro.spec.ts`, and `npm run build`.
- [ ] Open `http://localhost:3001/`, verify the initial, reveal, zoom, title, reverse-scroll, and Day 1 states visually, then leave the preview open.
- [ ] Commit with `feat: complete sticky grid opening port`.
