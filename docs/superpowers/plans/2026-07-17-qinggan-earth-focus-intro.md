# Qinggan Earth Focus Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reuse the existing earth scene on `/` and play a smooth click-triggered camera journey to Qinggan before revealing the supplied glowing loop route.

**Architecture:** The production page owns the intro lifecycle, while the existing React Three Fiber scene receives an explicit animation phase. Pure route and timeline helpers remain framework-independent and unit-testable. A scene director coordinates the current camera, earth content group, OrbitControls lock, and route reveal without replacing the globe, material, lighting, background, or postprocessing stack.

**Tech Stack:** Next.js, React, TypeScript, React Three Fiber, Drei, Three.js, Node test runner, Playwright.

## Global Constraints

- Reuse the existing earth model, camera, scene structure, interaction logic, atmosphere, backdrop, and Bloom pipeline.
- Do not add another earth library or GSAP dependency.
- Use `centerLat = 37.6`, `centerLng = 98.5` and the supplied 11-point closed route.
- Default phase durations are 3.6 s rotation, 3.6 s China push, 2.6 s Qinggan push, 1.3 s route reveal, and 1.0 s hold.
- Disable earth dragging while the intro is active and expose a completion callback for later page flow.
- Keep route styling thin, warm-white/gold, softly glowing, and free of labels or navigation-map UI.

---

### Task 1: Pure Route Data and Geometry

**Files:**
- Create: `components/earth/qingganRoute.ts`
- Create: `components/earth/routeGeometry.js`
- Create: `components/earth/routeGeometry.d.ts`
- Create: `tests/qinggan-route-data.test.mjs`

**Interfaces:**
- Produces: `qingganRoute`, `latLngToVector3(lat, lng, radius)`, `buildRoutePositions(points, radius, subdivisions)`.
- Consumes: no scene state; helpers remain deterministic and Three.js-independent.

- [ ] **Step 1: Write the failing route tests**

Assert the exported route contains exactly the supplied ordered names, begins and ends at Xining, uses the exact coordinates, converts the equator/prime meridian to a radius-length vector, and returns a densified closed position array.

- [ ] **Step 2: Verify the tests fail**

Run: `node --test tests/qinggan-route-data.test.mjs`

Expected: FAIL because the route modules do not exist.

- [ ] **Step 3: Add route data and geometry helpers**

Create `qingganRoute.ts` with a readonly `QingganRoutePoint` interface and all 11 supplied points. Implement spherical conversion with the same Y-up coordinate system used by Three.js sphere geometry. Interpolate each segment on the unit sphere and normalize every sample to `radius`, preventing straight chords from cutting through the globe.

- [ ] **Step 4: Verify the route tests pass**

Run: `node --test tests/qinggan-route-data.test.mjs`

Expected: all route tests PASS.

- [ ] **Step 5: Commit the route foundation**

```bash
git add components/earth/qingganRoute.ts components/earth/routeGeometry.js components/earth/routeGeometry.d.ts tests/qinggan-route-data.test.mjs
git commit -m "feat: add qinggan globe route data"
```

### Task 2: Intro Timeline and Central Configuration

**Files:**
- Modify: `components/earth/earthConfig.ts`
- Create: `components/earth/introDynamics.js`
- Create: `components/earth/introDynamics.d.ts`
- Create: `tests/earth-intro-dynamics.test.mjs`

**Interfaces:**
- Produces: `EarthIntroPhase`, `EarthIntroFrame`, `earthIntroFrameAt(elapsedSeconds, reducedMotion)`, and centralized `earthConfig.intro` values.
- Consumes: phase durations and camera/route visual values from `earthConfig.intro`.

- [ ] **Step 1: Write failing timeline tests**

Test boundary frames at 0, 3.6, 7.2, 9.8, 11.1, and 12.1 seconds. Assert monotonic eased progress, continuous camera distance, route reveal only after regional focus, `complete` only after the hold, and a shortened reduced-motion path ending at the same final composition.

- [ ] **Step 2: Verify timeline tests fail**

Run: `node --test tests/earth-intro-dynamics.test.mjs`

Expected: FAIL because `introDynamics.js` does not exist.

- [ ] **Step 3: Implement centralized values and pure easing**

Add target coordinates, durations, initial/China/Qinggan camera distances, route altitude, colors, opacity, node selection, and pulse amplitude under `earthConfig.intro`. Implement `power2InOut` and `power3InOut` equivalents in the pure timeline helper and return normalized rotation, China push, Qinggan push, reveal, hold, and total progress values.

- [ ] **Step 4: Verify timeline tests pass**

Run: `node --test tests/earth-intro-dynamics.test.mjs`

Expected: all intro dynamics tests PASS.

- [ ] **Step 5: Commit the timeline foundation**

```bash
git add components/earth/earthConfig.ts components/earth/introDynamics.js components/earth/introDynamics.d.ts tests/earth-intro-dynamics.test.mjs
git commit -m "feat: define qinggan intro timeline"
```

### Task 3: Share the Existing Earth Group and Lock Controls

**Files:**
- Modify: `components/earth/CinematicEntrance.tsx`
- Modify: `components/earth/EarthControls.tsx`
- Modify: `components/earth/EarthScene.tsx`
- Modify: `components/earth/types.ts`
- Modify: `tests/earth-controls.test.mjs`

**Interfaces:**
- Produces: scene props `introActive`, `introRunId`, and `onIntroComplete`; shared refs for the earth content group and controls.
- Consumes: the existing OrbitControls instance, Canvas camera, and current CinematicEntrance group.

- [ ] **Step 1: Extend control tests with intro locking expectations**

Add a pure control-state assertion that an active intro forces automatic rotation to zero immediately and prevents recovery until the intro ends.

- [ ] **Step 2: Verify the new test fails**

Run: `node --test tests/earth-controls.test.mjs`

Expected: FAIL because the control dynamics do not accept the intro lock.

- [ ] **Step 3: Thread explicit intro state through the existing scene**

Keep one `OrbitControls`; set `enabled={false}`, `enableRotate={false}`, and automatic rotation off while `introActive` is true. Forward the existing entrance group ref rather than nesting or duplicating globe layers. Preserve current experimental-route behavior when no intro is requested.

- [ ] **Step 4: Verify control and regression tests pass**

Run: `node --test tests/earth-controls.test.mjs tests/earth-layers.test.mjs tests/earth-cinematic.test.mjs`

Expected: all selected tests PASS.

- [ ] **Step 5: Commit scene control plumbing**

```bash
git add components/earth/CinematicEntrance.tsx components/earth/EarthControls.tsx components/earth/EarthScene.tsx components/earth/types.ts tests/earth-controls.test.mjs
git commit -m "feat: add controlled earth intro state"
```

### Task 4: Camera Director and Qinggan Route Layer

**Files:**
- Create: `components/earth/EarthIntroDirector.tsx`
- Create: `components/earth/QingganRoute.tsx`
- Modify: `components/earth/EarthScene.tsx`
- Modify: `tests/earth-layers.test.mjs`

**Interfaces:**
- Produces: `EarthIntroDirector` that updates the existing camera/group/controls, and `QingganRoute` with a `revealProgress` prop.
- Consumes: `earthIntroFrameAt`, `buildRoutePositions`, the existing earth group ref, existing camera, and existing Bloom.

- [ ] **Step 1: Add failing structural layer tests**

Assert `EarthScene` renders one `EarthIntroDirector` and one `QingganRoute` inside the same cinematic earth group, and assert the route uses `drawRange`, a surface altitude, transparent materials, and the centralized warm-gold colors.

- [ ] **Step 2: Verify structural tests fail**

Run: `node --test tests/earth-layers.test.mjs`

Expected: FAIL because the director and route layer are absent.

- [ ] **Step 3: Implement the director**

Use `useFrame` with a clamped delta and `earthIntroFrameAt`. Interpolate the existing group quaternion toward East Asia and then Qinggan using spherical target orientation, while interpolating the current camera position and OrbitControls target. On a new `introRunId`, restart exactly once; call `onIntroComplete` once after the hold. Keep all transforms continuous at phase boundaries.

- [ ] **Step 4: Implement the route layer**

Create a densified `BufferGeometry` on `earthConfig.globe.radius + earthConfig.intro.route.altitude`. Render a soft, low-opacity outer `line` and a thin bright inner `line`; update both geometries with `setDrawRange(0, visibleCount)`. Add only the configured key nodes and drive a subtle material opacity pulse after reveal.

- [ ] **Step 5: Verify scene layer tests pass**

Run: `node --test tests/earth-layers.test.mjs tests/earth-performance.test.mjs`

Expected: all selected tests PASS.

- [ ] **Step 6: Commit the scene animation**

```bash
git add components/earth/EarthIntroDirector.tsx components/earth/QingganRoute.tsx components/earth/EarthScene.tsx tests/earth-layers.test.mjs
git commit -m "feat: animate earth focus and reveal route"
```

### Task 5: Production Entrance and Completion Handoff

**Files:**
- Modify: `app/page.tsx`
- Modify: `components/earth/EarthExperience.tsx`
- Modify: `components/earth/earthExperience.module.css`
- Create: `tests/earth-production-intro.test.mjs`

**Interfaces:**
- Produces: production “进入” flow, ready-state gating, active-state styling, and a stable completion hook.
- Consumes: `EarthScene` intro props and existing loading/fallback behavior.

- [ ] **Step 1: Write failing production integration tests**

Assert `/` renders `EarthExperience`, the accessible “进入” button, and state that changes from idle to playing to complete. Assert the button is disabled until the scene is ready, repeated clicks cannot increment the run id during playback, and the completion handler restores the page flow state.

- [ ] **Step 2: Verify integration tests fail**

Run: `node --test tests/earth-production-intro.test.mjs`

Expected: FAIL because `/` is currently an empty main element.

- [ ] **Step 3: Add production intro orchestration**

Make `EarthExperience` accept `introEnabled` and `onIntroComplete` props while preserving the no-prop experiment behavior. Render the existing scene full-viewport on `/`, gate the “进入” action on scene readiness, fade the control away on play, and expose a post-intro section marker without implementing later chapter content.

- [ ] **Step 4: Add restrained responsive styling**

Preserve the existing blue cosmic composition. Keep the entrance overlay minimal, ensure the button has WCAG-readable contrast, and avoid labels, panels, or route UI. Use `min-height: 100dvh` and prevent scroll only during playback.

- [ ] **Step 5: Verify production tests pass**

Run: `node --test tests/earth-production-intro.test.mjs tests/earth-route.test.mjs tests/earth-assets.test.mjs`

Expected: all selected tests PASS.

- [ ] **Step 6: Commit the production flow**

```bash
git add app/page.tsx components/earth/EarthExperience.tsx components/earth/earthExperience.module.css tests/earth-production-intro.test.mjs
git commit -m "feat: launch qinggan intro from homepage"
```

### Task 6: Full Verification and Visual Tuning

**Files:**
- Modify if required by evidence: `components/earth/earthConfig.ts`
- Modify if required by evidence: `components/earth/earthExperience.module.css`
- Modify if required by evidence: `tests/browser/earth.spec.ts`

**Interfaces:**
- Produces: verified desktop and narrow-screen animation with no regressions.
- Consumes: the complete production intro.

- [ ] **Step 1: Run the full static and unit suite**

Run: `npm run test && npm run typecheck && npm run lint && npm run build`

Expected: every command exits 0.

- [ ] **Step 2: Add browser assertions for the production sequence**

Verify the homepage button appears, starts the intro once, becomes unavailable during playback, and the completion marker appears after the timeline. Add a reduced-motion browser case that reaches the same final state within its shortened duration.

- [ ] **Step 3: Run browser tests**

Run: `npm run test:browser`

Expected: all Playwright tests PASS.

- [ ] **Step 4: Inspect screenshots at 1440×900 and 390×844**

Confirm a complete initial globe, continuous East Asia and Qinggan framing, a thin readable warm-gold route, no route clipping, no UI clutter, and no entrance overlay collision. Adjust only centralized camera, duration, glow, and responsive composition values when the evidence requires it.

- [ ] **Step 5: Re-run affected verification after tuning**

Run: `npm run test && npm run typecheck && npm run lint && npm run build && npm run test:browser`

Expected: every command exits 0 after final tuning.

- [ ] **Step 6: Commit verification changes**

```bash
git add components/earth/earthConfig.ts components/earth/earthExperience.module.css tests/browser/earth.spec.ts
git commit -m "test: verify qinggan earth intro"
```
