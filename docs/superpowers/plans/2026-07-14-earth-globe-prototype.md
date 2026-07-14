# Earth Globe Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-buildable artistic Earth prototype at `/experiments/earth` with layered materials, restrained glow, weighted drag controls, performance adaptation, debug controls, and a static fallback.

**Architecture:** A client-only Three.js scene is isolated behind a dynamically imported experiment route. Focused scene components share typed runtime tuning values, while pure capability helpers remain independently testable.

**Tech Stack:** Next.js, TypeScript, React, Three.js, React Three Fiber, Drei, postprocessing, Leva, Vitest, Playwright

## Global Constraints

- Preserve the future homepage and add only `/experiments/earth`.
- No city selection, camera flight, airplane, cloud transition, borders, labels, routes, or data visualization.
- Asia faces the camera and the globe occupies 55%-70% of viewport height.
- Mouse zoom and pan are disabled.
- Debug controls are hidden in production.
- WebGL failure and reduced-motion paths remain usable.
- Textures are web-sized and documented in `public/textures/earth/SOURCES.md`.
- Work belongs on `prototype/earth-globe` when Git metadata writes become available.

---

### Task 1: Frontend foundation and experiment route

**Files:** Create project configuration, `app/layout.tsx`, `app/page.tsx`, `app/experiments/earth/page.tsx`, and route styles.

- [ ] Write a route smoke test that expects the experiment title and fallback region.
- [ ] Run the test and confirm it fails because the route does not exist.
- [ ] Scaffold the minimal Next.js application and experiment shell.
- [ ] Install dependencies and confirm the route test passes.

### Task 2: Capability and performance model

**Files:** Create `components/earth/performance.ts`, `components/earth/earthConfig.ts`, and unit tests.

- [ ] Write failing tests for low, balanced, and high capability profiles.
- [ ] Implement typed profile selection, DPR caps, segment counts, and Bloom policy.
- [ ] Run unit tests and refactor only after green.

### Task 3: Texture assets and Earth material

**Files:** Create `public/textures/earth/*`, `SOURCES.md`, `EarthGlobe.tsx`, and shader modules.

- [ ] Add a failing asset manifest test for required texture files and source entries.
- [ ] Prepare compressed public textures and attribution.
- [ ] Implement day/night blending, normal detail, and restrained Asia highlight.
- [ ] Verify the manifest test and texture HTTP responses.

### Task 4: Clouds, atmosphere, lights, and postprocessing

**Files:** Create `CloudLayer.tsx`, `Atmosphere.tsx`, `EarthScene.tsx`, and tuning types.

- [ ] Add component-level smoke assertions for layer composition.
- [ ] Implement independent cloud shell and Fresnel atmosphere.
- [ ] Add restrained lighting and capability-gated Bloom.
- [ ] Verify reduced-motion and low-profile branches.

### Task 5: Weighted controls and development tuning

**Files:** Create `EarthControls.tsx`, `EarthExperience.tsx`, and control state tests.

- [ ] Write failing tests for pause, idle delay, and gradual auto-rotation recovery.
- [ ] Implement damping, inertia, idle recovery, rotation limits, and disabled zoom/pan.
- [ ] Add Leva controls for every required parameter, gated to development.
- [ ] Run tests and verify no frame-driven React state updates.

### Task 6: Fallback, loading, and browser verification

**Files:** Create fallback component, static image, Playwright specs, and final route polish.

- [ ] Write failing browser checks for route visibility, WebGL fallback, errors, and asset loading.
- [ ] Implement WebGL detection, static fallback, loading fade, and reduced-motion behavior.
- [ ] Run typecheck, lint, unit tests, browser tests, and production build.
- [ ] Capture the final screenshot and compare it with the approved visual reference.

### Task 7: Git history

- [ ] Create or switch to `prototype/earth-globe` once `.git` approval is available.
- [ ] Commit foundation, materials, atmosphere, controls, fallback, and final tuning as focused commits.
- [ ] Confirm the final worktree contains no unrelated staged files.

