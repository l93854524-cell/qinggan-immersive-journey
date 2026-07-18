# Unified Journey Cinema Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic post-intro journey framework with one coherent, Codrops-informed cinematic scroll language.

**Architecture:** Keep the existing `JourneyExperience` route and conversion state. Add a focused GSAP ScrollTrigger hook for journey-frame entrance and route-line drawing; transform the chapter DOM and CSS into cinematic frames with a memory rail. Preserve configuration-driven media and all existing dialog flows.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules, GSAP ScrollTrigger, Playwright.

## Global Constraints

- Preserve the confirmed five-window opening and its MIT source record.
- Keep real media, company, contact and price values configurable and empty.
- Use only transform and opacity for cinematic animation.
- Preserve reduced-motion, keyboard, modal focus and mobile fallbacks.

---

### Task 1: Add provenance and cinematic motion tests

**Files:**
- Create: `components/journey/useJourneyCinema.ts`
- Create: `public/vendor/codrops-journey-motion-LICENSE.txt`
- Modify: `tests/journey-framework.test.mjs`

- [ ] Add tests requiring a ScrollTrigger-based hook, cinematic frame classes, media rail, reduced-motion guard and both Codrops source URLs.
- [ ] Run `npm test` and confirm the new source-contract test fails.
- [ ] Implement the hook and provenance record with exact MIT source URLs.
- [ ] Run `npm test` and confirm all tests pass.

### Task 2: Rebuild the daily journey frames

**Files:**
- Modify: `components/journey/JourneyExperience.tsx`
- Modify: `components/journey/journeyExperience.module.css`
- Modify: `tests/browser/journey-framework.spec.ts`

- [ ] Add a browser assertion that a journey frame becomes active after entering it and that the media rail is present.
- [ ] Run the focused Playwright test and confirm it fails before implementation.
- [ ] Replace repeating chapter copy with cinematic frame markup, text lines, media rail and a shared movie-control layer.
- [ ] Add GSAP-driven frame reveal and a pure CSS mobile layout.
- [ ] Run focused Playwright tests and confirm they pass.

### Task 3: Restyle route, finale and conversion as supporting layers

**Files:**
- Modify: `components/journey/JourneyExperience.tsx`
- Modify: `components/journey/journeyExperience.module.css`
- Modify: `tests/browser/journey-framework.spec.ts`

- [ ] Add a browser assertion for the drawn route and non-card memory rail.
- [ ] Run the test and confirm it fails before implementation.
- [ ] Restyle route overview, final memory rail and conversion panel into the same paper-and-film system without changing the existing user flows.
- [ ] Run all browser journey tests and confirm they pass.

### Task 4: Verify the redesign

**Files:**
- Modify: `tests/journey-framework.test.mjs`

- [ ] Check source contracts for all selected references and reduced-motion behavior.
- [ ] Run `npm test && npm run typecheck && npm run lint && npm run build && npx playwright test`.
- [ ] Inspect desktop and mobile browser renders and correct visual regressions.
