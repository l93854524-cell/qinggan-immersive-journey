# Five-Window Journey Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the empty/home Earth-era entry with a production-ready five-window scenic intro that hands off to a minimal Day 1 scene in one click.

**Architecture:** Keep the homepage as a server entry that renders one client-side `JourneyIntro` state machine. Scenic content lives in a typed configuration, animation timing and capability decisions live in a pure JavaScript module covered by Node tests, and GSAP only animates DOM refs inside a focused hook. Day 1 is a separate component and becomes the active, focusable scene after the intro emits `day-1-ready`.

**Tech Stack:** Next.js App Router, React, TypeScript, CSS Modules, GSAP 3 with `@gsap/react`, Node test runner, Playwright.

## Global Constraints

- Base the transition on Codrops `FullscreenClipEffect` demo 4 and preserve its MIT attribution.
- Desktop uses five scenic windows; mobile uses three.
- One click must reach Day 1 with no second confirmation and no page reload.
- Target duration is 2.8–3.4 seconds and must never exceed 4 seconds.
- Sound remains muted; clicking “开始旅程” never enables audio.
- Do not introduce WebGL, Three.js, shaders, 3D models, a loading percentage, or a traditional navigation bar.
- The primary hero must be usable before all preview media load.
- Failed preview media reuse the hero visual; failed animation jumps directly to Day 1.
- `prefers-reduced-motion` skips the split animation.
- Temporary scenic visuals must be replaceable through configuration without changing component structure.
- Do not delete the existing `/experiments/earth` prototype in this feature; only remove Earth language and behavior from `/`.

---

## File Map

- Create `components/journey-intro/types.ts`: shared intro scene and state types.
- Create `components/journey-intro/scenes.ts`: temporary five-scene configuration and future media replacement boundary.
- Create `components/journey-intro/introDynamics.js`: pure viewport, duration, and reduced-motion decisions.
- Create `components/journey-intro/introDynamics.d.ts`: TypeScript declarations for the pure module.
- Create `components/journey-intro/useIntroTimeline.ts`: GSAP timeline lifecycle and failure fallback.
- Create `components/journey-intro/JourneyIntro.tsx`: intro state machine and accessibility handoff.
- Create `components/journey-intro/IntroHero.tsx`: title, CTA, muted control, and hero media.
- Create `components/journey-intro/ScenicWindows.tsx`: five/three-window DOM structure.
- Create `components/journey-intro/DayOneScene.tsx`: minimal Day 1 landing contract for the later journey player.
- Create `components/journey-intro/journeyIntro.module.css`: homepage, window, responsive, and reduced-motion styles.
- Create `public/vendor/codrops-fullscreen-clip-effect-LICENSE.txt`: MIT license text and source record.
- Create `tests/journey-intro-dynamics.test.mjs`: pure timing/capability tests.
- Create `tests/journey-intro-structure.test.mjs`: source-level contract tests for copy, separation, and attribution.
- Create `tests/browser/journey-intro.spec.ts`: one-click, focus, responsive, and reduced-motion browser checks.
- Modify `app/page.tsx`: render the journey intro instead of an empty main.
- Modify `app/layout.tsx`: remove Earth-era metadata.
- Modify `app/globals.css`: switch the global base from dark Earth styling to neutral light styling.
- Modify `package.json` and lockfile: add `gsap` and `@gsap/react`.
- Modify `playwright.config.ts`: make `/` the server readiness URL while retaining the Earth experiment tests.

---

### Task 1: Lock the intro decisions in pure tested code

**Files:**
- Create: `components/journey-intro/introDynamics.js`
- Create: `components/journey-intro/introDynamics.d.ts`
- Create: `tests/journey-intro-dynamics.test.mjs`

**Interfaces:**
- Produces: `selectWindowCount(viewportWidth: number): 3 | 5`
- Produces: `selectIntroDuration(options: { reducedMotion: boolean; viewportWidth: number }): number`
- Produces: `shouldAnimateIntro(options: { reducedMotion: boolean; animationReady: boolean }): boolean`

- [ ] **Step 1: Write failing behavior tests**

```js
import assert from "node:assert/strict";
import test from "node:test";
import {
  selectIntroDuration,
  selectWindowCount,
  shouldAnimateIntro,
} from "../components/journey-intro/introDynamics.js";

test("desktop uses five windows and mobile uses three", () => {
  assert.equal(selectWindowCount(1440), 5);
  assert.equal(selectWindowCount(767), 3);
});

test("the full desktop intro remains below four seconds", () => {
  const duration = selectIntroDuration({ reducedMotion: false, viewportWidth: 1440 });
  assert.ok(duration >= 2.8);
  assert.ok(duration <= 3.4);
});

test("mobile and reduced motion shorten the handoff", () => {
  assert.equal(selectIntroDuration({ reducedMotion: false, viewportWidth: 390 }), 2.4);
  assert.equal(selectIntroDuration({ reducedMotion: true, viewportWidth: 1440 }), 0.2);
});

test("missing animation support bypasses the transition", () => {
  assert.equal(shouldAnimateIntro({ reducedMotion: false, animationReady: false }), false);
  assert.equal(shouldAnimateIntro({ reducedMotion: true, animationReady: true }), false);
  assert.equal(shouldAnimateIntro({ reducedMotion: false, animationReady: true }), true);
});
```

- [ ] **Step 2: Run the test and confirm the missing-module failure**

Run: `node --test tests/journey-intro-dynamics.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `introDynamics.js`.

- [ ] **Step 3: Add the minimal decision module and declarations**

```js
export function selectWindowCount(viewportWidth) {
  return viewportWidth < 768 ? 3 : 5;
}

export function selectIntroDuration({ reducedMotion, viewportWidth }) {
  if (reducedMotion) return 0.2;
  return viewportWidth < 768 ? 2.4 : 3.2;
}

export function shouldAnimateIntro({ reducedMotion, animationReady }) {
  return animationReady && !reducedMotion;
}
```

```ts
export function selectWindowCount(viewportWidth: number): 3 | 5;
export function selectIntroDuration(options: {
  reducedMotion: boolean;
  viewportWidth: number;
}): number;
export function shouldAnimateIntro(options: {
  reducedMotion: boolean;
  animationReady: boolean;
}): boolean;
```

- [ ] **Step 4: Run the focused and complete Node suites**

Run: `node --test tests/journey-intro-dynamics.test.mjs && npm test`

Expected: the focused file reports 4 passing tests; the full existing Node suite reports zero failures.

- [ ] **Step 5: Commit the decision boundary**

```bash
git add components/journey-intro/introDynamics.js components/journey-intro/introDynamics.d.ts tests/journey-intro-dynamics.test.mjs
git commit -m "test: define journey intro motion rules"
```

---

### Task 2: Build the accessible static intro and Day 1 handoff

**Files:**
- Create: `components/journey-intro/types.ts`
- Create: `components/journey-intro/scenes.ts`
- Create: `components/journey-intro/IntroHero.tsx`
- Create: `components/journey-intro/ScenicWindows.tsx`
- Create: `components/journey-intro/DayOneScene.tsx`
- Create: `components/journey-intro/JourneyIntro.tsx`
- Create: `components/journey-intro/journeyIntro.module.css`
- Create: `tests/journey-intro-structure.test.mjs`
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `selectWindowCount()` from Task 1.
- Produces: `JourneyIntro(): JSX.Element` with states `idle | transitioning | day-1-ready`.
- Produces: `ScenicScene { id, role, label, fallbackClass, media? }` configuration.
- Produces: Day 1 heading target with `tabIndex={-1}` and `data-testid="day-one-heading"`.

- [ ] **Step 1: Write the source contract test**

```js
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("homepage exposes the approved intro copy and a separate Day 1 scene", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const intro = await readFile(
    new URL("../components/journey-intro/JourneyIntro.tsx", import.meta.url),
    "utf8",
  );
  const dayOne = await readFile(
    new URL("../components/journey-intro/DayOneScene.tsx", import.meta.url),
    "utf8",
  );

  assert.match(page, /JourneyIntro/);
  assert.match(intro, /开始旅程/);
  assert.match(intro, /八天，走进真正的西北/);
  assert.match(dayOne, /DAY 01/);
  assert.match(dayOne, /兰州/);
});

test("scene media is configuration-driven", async () => {
  const scenes = await readFile(
    new URL("../components/journey-intro/scenes.ts", import.meta.url),
    "utf8",
  );
  assert.match(scenes, /export const scenicScenes/);
  assert.match(scenes, /hero/);
  assert.match(scenes, /snow|grassland/);
  assert.match(scenes, /desert/);
  assert.match(scenes, /lake/);
  assert.match(scenes, /culture/);
});
```

- [ ] **Step 2: Run the test and confirm it fails on missing intro files**

Run: `node --test tests/journey-intro-structure.test.mjs`

Expected: FAIL because `JourneyIntro.tsx` and related files do not exist.

- [ ] **Step 3: Add typed scene configuration**

```ts
export type IntroState = "idle" | "transitioning" | "day-1-ready";

export interface ScenicScene {
  id: "grassland" | "desert" | "hero" | "lake" | "culture";
  role: "preview" | "hero";
  label: string;
  fallbackClass: string;
  media?: { type: "image" | "video"; src: string; poster?: string };
}
```

```ts
import type { ScenicScene } from "./types";

export const scenicScenes: ScenicScene[] = [
  { id: "grassland", role: "preview", label: "雪山与草原", fallbackClass: "grassland" },
  { id: "desert", role: "preview", label: "沙漠与雅丹", fallbackClass: "desert" },
  { id: "hero", role: "hero", label: "通向西北的公路", fallbackClass: "hero" },
  { id: "lake", role: "preview", label: "高原湖泊与晴空", fallbackClass: "lake" },
  { id: "culture", role: "preview", label: "敦煌人文与日落", fallbackClass: "culture" },
];
```

- [ ] **Step 4: Implement the static components and state handoff**

Create `JourneyIntro` as a client component. `IntroHero` owns the real `<button>` and calls `onStart`; `ScenicWindows` renders all five configured scenes with the center scene marked `data-center-window`; `DayOneScene` renders a semantic section and receives the heading ref. For the pre-animation version, `onStart` moves directly to `day-1-ready`, then focuses the Day 1 heading in an effect.

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { DayOneScene } from "./DayOneScene";
import { IntroHero } from "./IntroHero";
import { ScenicWindows } from "./ScenicWindows";
import type { IntroState } from "./types";
import styles from "./journeyIntro.module.css";

export function JourneyIntro() {
  const [state, setState] = useState<IntroState>("idle");
  const dayOneHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === "day-1-ready") dayOneHeading.current?.focus();
  }, [state]);

  return (
    <main className={styles.journey} aria-label="青甘大环线沉浸式旅程">
      <IntroHero state={state} onStart={() => setState("day-1-ready")} />
      <ScenicWindows state={state} />
      <DayOneScene active={state === "day-1-ready"} headingRef={dayOneHeading} />
    </main>
  );
}
```

- [ ] **Step 5: Add light, responsive temporary scenic styling**

Use CSS custom properties and gradient-backed scene classes so media can be swapped later. Keep the idle hero full-viewport, hide decorative preview windows from assistive technology, set the center window above siblings, and add `@media (max-width: 767px)` rules that hide the outermost two windows. Add `@media (prefers-reduced-motion: reduce)` rules that remove transitions and transforms.

- [ ] **Step 6: Wire the homepage and remove Earth-era global language**

```tsx
import { JourneyIntro } from "@/components/journey-intro/JourneyIntro";

export default function HomePage() {
  return <JourneyIntro />;
}
```

Update metadata description to `八天，走进真正的西北。` and change the global `color-scheme` to `light`, background to `#f4f0e8`, and base text color to a warm deep blue. Do not modify the Earth experiment route.

- [ ] **Step 7: Verify structure, type safety, and lint**

Run: `node --test tests/journey-intro-structure.test.mjs && npm run typecheck && npm run lint`

Expected: all commands exit 0 with no TypeScript or ESLint errors.

- [ ] **Step 8: Commit the static product path**

```bash
git add app/page.tsx app/layout.tsx app/globals.css components/journey-intro tests/journey-intro-structure.test.mjs
git commit -m "feat: add accessible journey intro shell"
```

---

### Task 3: Port the MIT five-window GSAP transition

**Files:**
- Modify: `package.json`
- Modify: package lockfile
- Create: `components/journey-intro/useIntroTimeline.ts`
- Modify: `components/journey-intro/JourneyIntro.tsx`
- Modify: `components/journey-intro/IntroHero.tsx`
- Modify: `components/journey-intro/ScenicWindows.tsx`
- Modify: `components/journey-intro/journeyIntro.module.css`
- Create: `public/vendor/codrops-fullscreen-clip-effect-LICENSE.txt`
- Modify: `tests/journey-intro-structure.test.mjs`

**Interfaces:**
- Consumes: `selectIntroDuration()` and `shouldAnimateIntro()` from Task 1.
- Consumes: refs for hero copy, window container, each window, and center window.
- Produces: `useIntroTimeline({ state, rootRef, windowRefs, centerRef, onComplete, onFailure }): void`.
- Produces: exactly-once completion through `onComplete()` or `onFailure()`.

- [ ] **Step 1: Extend the contract test for attribution and animation isolation**

```js
test("the port keeps MIT attribution and isolates GSAP in one hook", async () => {
  const hook = await readFile(
    new URL("../components/journey-intro/useIntroTimeline.ts", import.meta.url),
    "utf8",
  );
  const license = await readFile(
    new URL(
      "../public/vendor/codrops-fullscreen-clip-effect-LICENSE.txt",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(hook, /useGSAP/);
  assert.match(hook, /onFailure/);
  assert.match(license, /MIT License/);
  assert.match(license, /codrops\/FullscreenClipEffect/);
});
```

- [ ] **Step 2: Run the focused test and confirm the new assertions fail**

Run: `node --test tests/journey-intro-structure.test.mjs`

Expected: FAIL because the animation hook and attribution file do not exist.

- [ ] **Step 3: Install only the animation dependencies**

Run: `npm install gsap @gsap/react`

Expected: `package.json` and lockfile include both packages; no Three.js dependency is added by this task.

- [ ] **Step 4: Add the hook with a scoped timeline and safe completion**

The hook must register `useGSAP`, use `gsap.context()` cleanup through the hook scope, and create the timeline only when state is `transitioning`. Sequence: copy fade `0–0.35s`, five-window spread through `1.45s`, hold through `2.15s`, center expansion and side exit through the selected total duration. Wrap timeline creation in `try/catch`; call `onFailure` on setup error. Guard both callbacks with one ref so the state changes once.

```ts
export interface IntroTimelineOptions {
  state: IntroState;
  rootRef: RefObject<HTMLElement | null>;
  windowRefs: RefObject<Array<HTMLElement | null>>;
  centerRef: RefObject<HTMLElement | null>;
  onComplete: () => void;
  onFailure: () => void;
}
```

Use `matchMedia("(prefers-reduced-motion: reduce)")` and `window.innerWidth` with the pure Task 1 decisions. If animation is bypassed, call `onComplete` in the next animation frame without constructing a timeline.

- [ ] **Step 5: Change the CTA from direct handoff to timeline start**

`onStart` must ignore repeated activation unless state is `idle`, set state to `transitioning`, and leave sound muted. Pass refs to the hook and set state to `day-1-ready` from both completion and failure callbacks.

- [ ] **Step 6: Port only the required demo geometry**

Adapt demo 4 into local CSS variables: idle center window covers the viewport; transitioning state exposes five columns; mobile hides windows 0 and 4; the center expands back to `inset: 0`. Remove every Codrops demo navigation, advertisement, font, cursor, and image. Prefer transforms and opacity; keep `clip-path` limited to the window masks.

- [ ] **Step 7: Add the exact upstream MIT text and source URL**

Copy the license from `https://github.com/codrops/FullscreenClipEffect/blob/main/LICENSE` into `public/vendor/codrops-fullscreen-clip-effect-LICENSE.txt` and append a plain source note naming repository URL and demo 4. Do not change the license wording.

- [ ] **Step 8: Verify the port**

Run: `node --test tests/journey-intro-dynamics.test.mjs tests/journey-intro-structure.test.mjs && npm run typecheck && npm run lint`

Expected: all focused tests pass and both static checks exit 0.

- [ ] **Step 9: Commit the transition**

```bash
git add package.json package-lock.json components/journey-intro public/vendor/codrops-fullscreen-clip-effect-LICENSE.txt tests/journey-intro-structure.test.mjs
git commit -m "feat: port five-window journey transition"
```

---

### Task 4: Prove the user journey in a real browser

**Files:**
- Create: `tests/browser/journey-intro.spec.ts`
- Modify: `playwright.config.ts`
- Modify: `components/journey-intro/JourneyIntro.tsx` only if a browser test exposes a product defect.
- Modify: `components/journey-intro/journeyIntro.module.css` only if a browser test exposes a product defect.

**Interfaces:**
- Consumes: homepage roles, `data-testid="scenic-window"`, `data-testid="day-one-heading"`, and intro state attribute.
- Produces: browser-level proof of one-click handoff, muted state, focus transfer, responsive window count, and reduced-motion bypass.

- [ ] **Step 1: Point Playwright readiness at the product homepage**

Change only `webServer.url` from `/experiments/earth` to `/`. Existing Earth tests continue navigating explicitly to their experiment route.

- [ ] **Step 2: Write the desktop one-click test**

```ts
test("one click expands five scenes and enters Day 1 muted", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "青甘大环线" })).toBeVisible();
  await expect(page.getByText("八天，走进真正的西北")).toBeVisible();
  await expect(page.getByTestId("scenic-window")).toHaveCount(5);

  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 4_000 });
  await expect(page.getByTestId("day-one-heading")).toBeFocused();
  await expect(page.getByText("静音")).toBeVisible();
});
```

- [ ] **Step 3: Write mobile and reduced-motion tests**

```ts
test("mobile presents three visible scenic windows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator('[data-testid="scenic-window"]:visible')).toHaveCount(3);
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 3_000 });
});

test("reduced motion reaches Day 1 without the split sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 1_000 });
});
```

- [ ] **Step 4: Run the browser tests and confirm any failures are product defects**

Run: `npx playwright test tests/browser/journey-intro.spec.ts`

Expected: three passing tests. If a test fails, inspect the rendered page and fix the smallest component or style defect; do not weaken the expected behavior.

- [ ] **Step 5: Run the Earth experiment browser regression**

Run: `npx playwright test tests/browser/earth.spec.ts`

Expected: the existing Earth experiment tests still pass because `/experiments/earth` remains available.

- [ ] **Step 6: Commit browser proof**

```bash
git add playwright.config.ts tests/browser/journey-intro.spec.ts components/journey-intro
git commit -m "test: verify journey intro handoff"
```

---

### Task 5: Final product verification and handoff

**Files:**
- Modify only files required to resolve failures found by the commands below.

**Interfaces:**
- Consumes: all prior task deliverables.
- Produces: a buildable homepage and a preserved Earth experiment route.

- [ ] **Step 1: Run every automated check from a clean command invocation**

Run: `npm test && npm run typecheck && npm run lint && npm run build && npx playwright test`

Expected: every command exits 0; Node and Playwright report zero failed tests; Next.js production build completes.

- [ ] **Step 2: Inspect desktop behavior at 1440 × 900**

Verify: hero content fits without scrolling, CTA works immediately, five windows become visible, transition finishes under 4 seconds, Day 1 receives focus, and no Earth copy appears on `/`.

- [ ] **Step 3: Inspect mobile behavior at 390 × 844**

Verify: title and CTA fit, only three windows are visible, no horizontal overflow occurs, transition finishes, and Day 1 remains readable and scrollable.

- [ ] **Step 4: Inspect graceful degradation**

Verify with reduced motion enabled that the split is skipped. Temporarily make one preview media URL invalid in local dev and verify the window uses the hero fallback with no broken-image icon; restore the configuration before committing.

- [ ] **Step 5: Review repository scope**

Run: `git status --short && git diff --stat HEAD~4..HEAD`

Expected: only the intro implementation, its tests, dependency lockfile, metadata/global base, Playwright readiness URL, and attribution are part of this feature. User-owned untracked images, documents, and assets remain untouched.

- [ ] **Step 6: Commit any verification-only corrections**

If Step 1–5 required changes:

```bash
git add <only-the-corrected-intro-files>
git commit -m "fix: complete journey intro verification"
```

If no corrections were required, do not create an empty commit.
