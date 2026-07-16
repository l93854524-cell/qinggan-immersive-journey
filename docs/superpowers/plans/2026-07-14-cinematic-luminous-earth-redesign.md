# Cinematic Luminous Earth Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform `/experiments/earth` from a satellite-map globe into a luminous blue-green cinematic opening scene while preserving its weighted interaction and adaptive fallback.

**Architecture:** Keep the existing R3F component boundaries. Add a procedural `CosmicBackdrop` inside the Canvas, extend the surface and atmosphere shaders with directional art direction, and add a small entrance-state controller that drives a single non-looping reveal without React frame-by-frame state.

**Tech Stack:** Next.js 16, TypeScript, React Three Fiber, Drei, Three.js, postprocessing, Leva, Node test runner, Playwright.

## Global Constraints

- The Earth remains the only focal object; no copy, controls, labels, borders, flight paths, cards, or HUD.
- Globe height is 60–66% of the viewport with Asia, China, Southeast Asia, and Australia emphasized.
- Ocean remains cobalt in shadow; polar white and desert ochre are suppressed; city lights are sparse warm gold.
- Atmosphere is directional and feathered, never a uniform electric-blue outline.
- Entrance runs once for about 2.8 seconds and is disabled by `prefers-reduced-motion`.
- Low-performance mode disables bloom, cloud shadows, and dynamic star dust.

---

### Task 1: Lock the visual contract in tests

**Files:**
- Modify: `tests/earth-layers.test.mjs`
- Modify: `tests/earth-route.test.mjs`
- Create: `tests/earth-cinematic.test.mjs`

**Interfaces:**
- Consumes: existing component source files.
- Produces: source-contract tests for `CosmicBackdrop`, directional atmosphere, entrance, and cinematic config limits.

- [ ] Add assertions for `CosmicBackdrop`, non-uniform atmosphere uniforms, cinematic entrance duration, reduced-motion behavior, and 60–66% globe framing.
- [ ] Run `npm test` and confirm failures identify missing cinematic features.
- [ ] Commit only after the corresponding implementation passes.

### Task 2: Build the luminous cosmic environment

**Files:**
- Create: `components/earth/CosmicBackdrop.tsx`
- Modify: `components/earth/EarthScene.tsx`
- Modify: `components/earth/earthConfig.ts`
- Modify: `components/earth/earthExperience.module.css`

**Interfaces:**
- Consumes: `EarthPerformanceProfile`, `EarthTuning`.
- Produces: `<CosmicBackdrop performance={performance} reducedMotion={reducedMotion} />`.

- [ ] Implement a shader-backed background plane/large sphere with broad upper-left cyan light, cobalt depth, restrained grain, and sparse procedural stars.
- [ ] Remove visible CSS gradient banding and set Canvas color management for the luminous palette.
- [ ] Run `npm test`, typecheck, and lint; confirm the new environment contract passes.

### Task 3: Re-grade the surface and restore the night side

**Files:**
- Modify: `components/earth/shaders.ts`
- Modify: `components/earth/EarthGlobe.tsx`
- Modify: `components/earth/types.ts`
- Modify: `components/earth/EarthExperience.tsx`

**Interfaces:**
- Consumes: day/night/normal textures and tuning values.
- Produces: shader uniforms for ocean cobalt lift, polar suppression, desert suppression, dawn softness, and warm city lights.

- [ ] Extend tests to require the new uniforms and selective light treatment, then observe RED.
- [ ] Implement cinematic color grading in the fragment shader while preserving geographic texture detail.
- [ ] Add Leva controls for ocean lift and twilight softness in development only.
- [ ] Run unit tests, typecheck, and lint until GREEN.

### Task 4: Replace the outline with directional atmosphere and cloud depth

**Files:**
- Modify: `components/earth/Atmosphere.tsx`
- Modify: `components/earth/CloudLayer.tsx`
- Modify: `components/earth/shaders.ts`
- Modify: `components/earth/earthConfig.ts`

**Interfaces:**
- Atmosphere consumes key-light direction and outputs inner transmission plus directional outer scattering.
- Cloud layer consumes performance tier and disables shadow detail on low tier.

- [ ] Add failing assertions for directional rim weighting and cloud shadow uniforms.
- [ ] Implement thin inner cyan transmission, feathered blue-violet scattering, and upper-left backlight bias.
- [ ] Add restrained cloud shadowing and reduce cloud cover over the focal hemisphere through material balance rather than geographic editing.
- [ ] Run tests, typecheck, and lint until GREEN.

### Task 5: Add a one-shot cinematic entrance and correct framing

**Files:**
- Create: `components/earth/CinematicEntrance.tsx`
- Modify: `components/earth/EarthScene.tsx`
- Modify: `components/earth/EarthControls.tsx`
- Modify: `components/earth/earthConfig.ts`

**Interfaces:**
- `CinematicEntrance` owns a root group ref and animates scale/opacity-like shader progress for 2.8 seconds.
- `EarthControls` stays disabled during entrance and resumes its existing idle/recovery dynamics afterward.

- [ ] Add a failing pure timing test for entrance easing and reduced-motion completion.
- [ ] Implement a pure `cinematicEntranceProgress(elapsed, reducedMotion)` helper.
- [ ] Apply the progress in `useFrame` without React frame-state and lower the camera/tilt to emphasize China and Australia.
- [ ] Run all unit tests, typecheck, and lint until GREEN.

### Task 6: Browser tune, fallback, and final verification

**Files:**
- Modify: `components/earth/EarthFallback.tsx`
- Modify: `public/textures/earth/earth-fallback.webp`
- Modify: `tests/browser/earth.spec.ts`
- Modify: `public/textures/earth/SOURCES.md` only if the fallback asset changes source.

**Interfaces:**
- Browser test observes entrance completion, Canvas visibility, drag recovery, forced fallback, and console errors.

- [ ] Start the production build and capture 1440×900 screenshots at entrance and final state.
- [ ] Compare against the ideal reference for size, Asia framing, cobalt shadow detail, polar balance, atmosphere thickness, and background banding; tune only centralized config/shader values.
- [ ] Verify forced fallback and reduced motion.
- [ ] Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm run test:browser`.
- [ ] Commit focused implementation stages and preserve unrelated user files.
