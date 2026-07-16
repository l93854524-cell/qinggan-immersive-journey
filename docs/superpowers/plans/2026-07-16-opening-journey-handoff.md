# Opening Journey Handoff Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the finished Earth prototype into the production homepage opening flow: start → sound preference → optional departure city → Earth experience → automatic Day 1 handoff.

**Architecture:** Keep the existing Earth renderer isolated and unchanged except for a small readiness callback. Add a pure opening state machine, a client-side orchestration component, and a minimal Day 1 arrival boundary. The homepage composes those units; timers and CSS own the handoff, while WebGL/fallback behavior remains inside `EarthExperience`.

**Tech Stack:** Next.js App Router, React, TypeScript, Three.js / React Three Fiber, CSS Modules, Node test runner, Playwright.

## Global Constraints

- First-time users must be able to start within 10 seconds.
- Sound is off by default and only enabled after an explicit user action.
- Departure city is optional; do not request browser geolocation.
- Earth completion must enter Day 1 automatically; do not add a second “进入” button.
- WebGL, audio preference, city matching, and enhanced motion must never block the main journey.
- `prefers-reduced-motion` must replace long camera motion with a short fade.
- Keep `/experiments/earth` as the isolated visual-tuning route.
- Do not add audio files, a city API, route maps, Day 1 imagery, analytics, or new dependencies in this phase.
- Preserve all existing Earth tests and visual behavior.

---

## File Structure

- `features/opening/openingMachine.js`: pure state transitions and storage keys.
- `features/opening/openingMachine.d.ts`: TypeScript contract for the JavaScript state machine.
- `features/opening/OpeningJourney.tsx`: opening UI, preference persistence, timers, and Earth-to-Day-1 orchestration.
- `features/opening/openingJourney.module.css`: opening layout and handoff transitions.
- `features/opening/DayOneArrival.tsx`: stable boundary for the next implementation phase.
- `components/earth/EarthExperience.tsx`: add optional production callbacks without changing rendering.
- `app/page.tsx`: mount the production opening journey.
- `tests/opening-flow.test.mjs`: state-machine coverage.
- `tests/browser/opening.spec.ts`: complete production opening and fallback coverage.

---

### Task 1: Pure opening state machine

**Files:**
- Create: `features/opening/openingMachine.js`
- Create: `features/opening/openingMachine.d.ts`
- Test: `tests/opening-flow.test.mjs`

**Interfaces:**
- Consumes: no application state.
- Produces: `initialOpeningState`, `transitionOpening(state, event)`, `SOUND_PREFERENCE_KEY`, and the `OpeningState` / `OpeningEvent` types.

- [ ] **Step 1: Write the failing state-machine tests**

```js
// tests/opening-flow.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  initialOpeningState,
  transitionOpening,
} from "../features/opening/openingMachine.js";

test("opening follows the required automatic path", () => {
  let state = initialOpeningState;
  state = transitionOpening(state, { type: "START" });
  assert.equal(state.step, "sound");
  state = transitionOpening(state, { type: "SELECT_SOUND", enabled: false });
  assert.equal(state.step, "origin");
  state = transitionOpening(state, { type: "SKIP_ORIGIN" });
  assert.equal(state.step, "earth");
  state = transitionOpening(state, { type: "EARTH_READY" });
  assert.equal(state.earthReady, true);
  state = transitionOpening(state, { type: "EARTH_COMPLETE" });
  assert.equal(state.step, "handoff");
  state = transitionOpening(state, { type: "HANDOFF_COMPLETE" });
  assert.equal(state.step, "day1");
});

test("city input is trimmed and remains optional", () => {
  const origin = transitionOpening(
    { ...initialOpeningState, step: "origin", soundEnabled: true },
    { type: "SUBMIT_ORIGIN", city: "  上海  " },
  );
  assert.equal(origin.step, "earth");
  assert.equal(origin.originCity, "上海");

  const skipped = transitionOpening(
    { ...initialOpeningState, step: "origin", soundEnabled: false },
    { type: "SUBMIT_ORIGIN", city: "   " },
  );
  assert.equal(skipped.step, "earth");
  assert.equal(skipped.originCity, null);
});

test("invalid events do not skip required steps", () => {
  assert.deepEqual(
    transitionOpening(initialOpeningState, { type: "EARTH_COMPLETE" }),
    initialOpeningState,
  );
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `node --test tests/opening-flow.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `features/opening/openingMachine.js`.

- [ ] **Step 3: Implement the minimal state machine**

```js
// features/opening/openingMachine.js
export const SOUND_PREFERENCE_KEY = "qinggan:sound-enabled";

export const initialOpeningState = Object.freeze({
  step: "idle",
  soundEnabled: false,
  originCity: null,
  earthReady: false,
});

export function transitionOpening(state, event) {
  switch (state.step) {
    case "idle":
      return event.type === "START" ? { ...state, step: "sound" } : state;
    case "sound":
      return event.type === "SELECT_SOUND"
        ? { ...state, step: "origin", soundEnabled: event.enabled }
        : state;
    case "origin":
      if (event.type === "SKIP_ORIGIN") return { ...state, step: "earth" };
      if (event.type === "SUBMIT_ORIGIN") {
        return { ...state, step: "earth", originCity: event.city.trim() || null };
      }
      return state;
    case "earth":
      if (event.type === "EARTH_READY") return { ...state, earthReady: true };
      if (event.type === "EARTH_COMPLETE" && state.earthReady) {
        return { ...state, step: "handoff" };
      }
      return state;
    case "handoff":
      return event.type === "HANDOFF_COMPLETE" ? { ...state, step: "day1" } : state;
    default:
      return state;
  }
}
```

```ts
// features/opening/openingMachine.d.ts
export type OpeningStep = "idle" | "sound" | "origin" | "earth" | "handoff" | "day1";

export interface OpeningState {
  step: OpeningStep;
  soundEnabled: boolean;
  originCity: string | null;
  earthReady: boolean;
}

export type OpeningEvent =
  | { type: "START" }
  | { type: "SELECT_SOUND"; enabled: boolean }
  | { type: "SKIP_ORIGIN" }
  | { type: "SUBMIT_ORIGIN"; city: string }
  | { type: "EARTH_READY" }
  | { type: "EARTH_COMPLETE" }
  | { type: "HANDOFF_COMPLETE" };

export const SOUND_PREFERENCE_KEY: "qinggan:sound-enabled";
export const initialOpeningState: Readonly<OpeningState>;
export function transitionOpening(state: OpeningState, event: OpeningEvent): OpeningState;
```

- [ ] **Step 4: Run the state-machine tests**

Run: `node --test tests/opening-flow.test.mjs`

Expected: 3 tests pass, 0 fail.

- [ ] **Step 5: Commit the state machine**

```bash
git add features/opening/openingMachine.js features/opening/openingMachine.d.ts tests/opening-flow.test.mjs
git commit -m "feat: add opening journey state machine"
```

---

### Task 2: Expose Earth readiness without changing the renderer

**Files:**
- Modify: `components/earth/EarthExperience.tsx`
- Test: `tests/browser/earth.spec.ts`

**Interfaces:**
- Consumes: optional `onReady?: () => void` from the production opening.
- Produces: exactly one readiness callback after all R3F assets are loaded; fallback reports ready immediately after mount.

- [ ] **Step 1: Add browser assertions for a readiness marker**

Add to the existing interactive-Earth test after the loading label becomes hidden:

```ts
await expect(page.locator('[data-earth-ready="true"]')).toBeVisible();
```

Add to the forced-fallback test:

```ts
await expect(page.locator('[data-earth-ready="true"]')).toBeVisible();
```

- [ ] **Step 2: Run the focused browser tests and verify failure**

Run: `npx playwright test tests/browser/earth.spec.ts`

Expected: FAIL because no element has `data-earth-ready="true"`.

- [ ] **Step 3: Add the readiness callback and marker**

Change the loading helper contract:

```tsx
function SceneLoading({ onReady }: { onReady?: () => void }) {
  const { active, progress } = useProgress();
  const ready = !active && progress >= 100;

  useEffect(() => {
    if (ready) onReady?.();
  }, [onReady, ready]);

  return (
    <div
      className={styles.loading}
      data-earth-ready={ready}
      data-ready={ready}
      role="status"
      aria-live="polite"
    >
      加载地球场景
    </div>
  );
}
```

Add the public props and a once-only wrapper:

```tsx
interface EarthExperienceProps {
  onReady?: () => void;
}

export function EarthExperience({ onReady }: EarthExperienceProps = {}) {
  // existing state and capability code remains unchanged
```

Use a ref so callback identity changes cannot fire twice:

```tsx
const didReportReady = useRef(false);
const reportReady = useCallback(() => {
  if (didReportReady.current) return;
  didReportReady.current = true;
  onReady?.();
}, [onReady]);
```

Pass `reportReady` to `SceneLoading`. Wrap `EarthFallback` in a region with `data-earth-ready="true"` and call `reportReady` from an effect when `webglSupported === false`; do not change the fallback copy or image.

- [ ] **Step 4: Verify Earth behavior**

Run: `npm test && npx playwright test tests/browser/earth.spec.ts`

Expected: all Node tests pass; both Earth browser tests pass with no console or asset errors.

- [ ] **Step 5: Commit the readiness contract**

```bash
git add components/earth/EarthExperience.tsx tests/browser/earth.spec.ts
git commit -m "feat: expose earth scene readiness"
```

---

### Task 3: Build the accessible opening UI and automatic handoff

**Files:**
- Create: `features/opening/OpeningJourney.tsx`
- Create: `features/opening/DayOneArrival.tsx`
- Create: `features/opening/openingJourney.module.css`
- Test: `tests/browser/opening.spec.ts`

**Interfaces:**
- Consumes: `EarthExperience.onReady`, `transitionOpening`, and `SOUND_PREFERENCE_KEY`.
- Produces: `<OpeningJourney />` for `app/page.tsx` and `<DayOneArrival originCity={string | null} />` as the next-phase boundary.

- [ ] **Step 1: Write the production opening browser test**

```ts
// tests/browser/opening.spec.ts
import { expect, test } from "@playwright/test";

test("completes the opening without requiring a city", async ({ page }) => {
  await page.goto("/?forceFallback=1");
  await expect(page.getByRole("main", { name: "青甘沉浸式旅程首页" })).toBeVisible();
  await page.getByRole("button", { name: "开始旅程" }).click();
  await page.getByRole("button", { name: "保持静音" }).click();
  await page.getByRole("button", { name: "直接出发" }).click();
  await expect(page.getByRole("region", { name: "静态地球备用画面" })).toBeVisible();
  await expect(page.getByRole("region", { name: "第一天：抵达兰州" })).toBeVisible({
    timeout: 8_000,
  });
  await expect(page.getByRole("button", { name: "进入" })).toHaveCount(0);
});

test("persists explicit sound preference and accepts a city", async ({ page }) => {
  await page.goto("/?forceFallback=1");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await page.getByRole("button", { name: "开启声音" }).click();
  await page.getByLabel("出发城市").fill("上海");
  await page.getByRole("button", { name: "生成我的启程" }).click();
  await expect(page.getByText("从上海出发")).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("qinggan:sound-enabled")))
    .toBe("true");
});
```

- [ ] **Step 2: Run the browser test and verify failure**

Run: `npx playwright test tests/browser/opening.spec.ts`

Expected: FAIL because the homepage has no opening controls.

- [ ] **Step 3: Add the Day 1 arrival boundary**

```tsx
// features/opening/DayOneArrival.tsx
interface DayOneArrivalProps {
  originCity: string | null;
}

export function DayOneArrival({ originCity }: DayOneArrivalProps) {
  return (
    <section aria-label="第一天：抵达兰州">
      <p>DAY 1 · 兰州</p>
      <h1>离开城市，旅行开始了</h1>
      <p>
        {originCity ? `从${originCity}出发，` : "从熟悉的城市出发，"}
        穿过云层抵达兰州。接下来的八天，从这里真正开始。
      </p>
    </section>
  );
}
```

- [ ] **Step 4: Implement the opening orchestrator**

```tsx
// features/opening/OpeningJourney.tsx
"use client";

import { EarthExperience } from "@/components/earth/EarthExperience";
import { type FormEvent, useEffect, useReducer, useState } from "react";
import {
  initialOpeningState,
  SOUND_PREFERENCE_KEY,
  transitionOpening,
} from "./openingMachine.js";
import { DayOneArrival } from "./DayOneArrival";
import styles from "./openingJourney.module.css";

export function OpeningJourney() {
  const [state, dispatch] = useReducer(transitionOpening, initialOpeningState);
  const [city, setCity] = useState("");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (state.step !== "earth" || !state.earthReady) return;
    const timer = window.setTimeout(
      () => dispatch({ type: "EARTH_COMPLETE" }),
      reducedMotion ? 600 : 4_800,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, state.earthReady, state.step]);

  useEffect(() => {
    if (state.step !== "handoff") return;
    const timer = window.setTimeout(
      () => dispatch({ type: "HANDOFF_COMPLETE" }),
      reducedMotion ? 120 : 700,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, state.step]);

  const selectSound = (enabled: boolean) => {
    try {
      localStorage.setItem(SOUND_PREFERENCE_KEY, String(enabled));
    } catch {
      // Storage is an enhancement; the current journey still uses the choice.
    }
    dispatch({ type: "SELECT_SOUND", enabled });
  };

  const submitOrigin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch({ type: "SUBMIT_ORIGIN", city });
  };

  if (state.step === "day1") {
    return <DayOneArrival originCity={state.originCity} />;
  }

  if (state.step === "earth" || state.step === "handoff") {
    return (
      <section
        className={`${styles.earthStage} ${state.step === "handoff" ? styles.isLeaving : ""}`}
        aria-label="从地球进入青甘"
      >
        <EarthExperience onReady={() => dispatch({ type: "EARTH_READY" })} />
        {state.originCity ? (
          <p className={styles.originCaption}>从{state.originCity}出发</p>
        ) : null}
      </section>
    );
  }

  return (
    <section className={styles.setup} aria-label="旅程设置">
      {state.step === "idle" ? (
        <div className={styles.panel}>
          <p className={styles.eyebrow}>青甘大环线 · 八日</p>
          <h1>从这里，进入真正的西北</h1>
          <button className={styles.primary} onClick={() => dispatch({ type: "START" })}>
            开始旅程
          </button>
        </div>
      ) : null}

      {state.step === "sound" ? (
        <div className={styles.panel}>
          <p className={styles.eyebrow}>声音</p>
          <h1>是否开启旅程声音？</h1>
          <div className={styles.actions}>
            <button className={styles.primary} onClick={() => selectSound(true)}>开启声音</button>
            <button className={styles.secondary} onClick={() => selectSound(false)}>保持静音</button>
          </div>
        </div>
      ) : null}

      {state.step === "origin" ? (
        <form className={styles.panel} onSubmit={submitOrigin}>
          <p className={styles.eyebrow}>可选</p>
          <h1>你准备从哪里出发？</h1>
          <label htmlFor="origin-city">出发城市</label>
          <input
            id="origin-city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="例如：上海"
          />
          <div className={styles.actions}>
            <button className={styles.primary} type="submit">生成我的启程</button>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => dispatch({ type: "SKIP_ORIGIN" })}
            >
              直接出发
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
```

- [ ] **Step 5: Add minimal CSS transitions**

```css
/* features/opening/openingJourney.module.css */
.setup,
.earthStage,
.dayOne {
  min-height: 100dvh;
}

.setup,
.dayOne {
  display: grid;
  place-items: center;
  padding: 2rem;
  background: #07101e;
  color: #f5f7fa;
}

.panel {
  display: grid;
  width: min(34rem, 100%);
  gap: 1rem;
}

.panel h1,
.panel p {
  margin: 0;
}

.eyebrow,
.originCaption {
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.primary,
.secondary,
.panel input {
  min-height: 2.75rem;
  border: 1px solid rgb(255 255 255 / 0.32);
  border-radius: 999px;
  padding: 0.75rem 1.1rem;
  font: inherit;
}

.primary {
  background: #f5f7fa;
  color: #07101e;
}

.secondary,
.panel input {
  background: transparent;
  color: inherit;
}

.primary:focus-visible,
.secondary:focus-visible,
.panel input:focus-visible {
  outline: 3px solid #8ed8ff;
  outline-offset: 3px;
}

.earthStage {
  position: relative;
  overflow: hidden;
  opacity: 1;
  transition: opacity 700ms ease;
}

.isLeaving {
  opacity: 0;
}

.originCaption {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  z-index: 2;
  margin: 0;
  transform: translateX(-50%);
  color: rgb(255 255 255 / 0.82);
}

.dayOne > div {
  width: min(42rem, 100%);
}

@media (prefers-reduced-motion: reduce) {
  .earthStage {
    transition-duration: 120ms;
  }

  .originCaption {
    transform: translateX(-50%);
  }
}
```

Add the CSS module to `DayOneArrival.tsx` and use `className={styles.dayOne}` on the section, with its text inside one `<div>`.

- [ ] **Step 6: Run the opening browser tests**

Run: `npx playwright test tests/browser/opening.spec.ts`

Expected: both tests pass; fallback reaches Day 1 within 8 seconds; no second enter button exists.

- [ ] **Step 7: Commit the opening UI**

```bash
git add features/opening/OpeningJourney.tsx features/opening/DayOneArrival.tsx features/opening/openingJourney.module.css tests/browser/opening.spec.ts
git commit -m "feat: add production opening journey"
```

---

### Task 4: Mount the production homepage and protect the experiment route

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/browser/opening.spec.ts`
- Test: `tests/browser/earth.spec.ts`

**Interfaces:**
- Consumes: `<OpeningJourney />`.
- Produces: production homepage at `/`; experiment remains at `/experiments/earth`.

- [ ] **Step 1: Extend browser coverage for route separation**

Add this test:

```ts
test("keeps prototype controls out of the production homepage", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "开始旅程" })).toBeVisible();
  await expect(page.getByText("Earth Prototype")).toHaveCount(0);

  await page.goto("/experiments/earth");
  await expect(page.getByRole("main", { name: "艺术化动态地球实验" })).toBeVisible();
});
```

- [ ] **Step 2: Run the route-separation test and verify failure**

Run: `npx playwright test tests/browser/opening.spec.ts -g "prototype controls"`

Expected: FAIL because the homepage does not render “开始旅程”.

- [ ] **Step 3: Mount the opening on the homepage**

```tsx
// app/page.tsx
import { OpeningJourney } from "@/features/opening/OpeningJourney";

export default function HomePage() {
  return (
    <main aria-label="青甘沉浸式旅程首页">
      <OpeningJourney />
    </main>
  );
}
```

Limit `app/globals.css` changes to root sizing, body margin, inherited font, background, and button/input font inheritance. Component-specific layout stays in the CSS module.

- [ ] **Step 4: Run all browser flows**

Run: `npx playwright test tests/browser/opening.spec.ts tests/browser/earth.spec.ts`

Expected: all opening and Earth tests pass; `/` and `/experiments/earth` both work.

- [ ] **Step 5: Commit homepage integration**

```bash
git add app/page.tsx app/globals.css tests/browser/opening.spec.ts
git commit -m "feat: connect earth opening to homepage"
```

---

### Task 5: Full verification and handoff baseline

**Files:**
- Modify only if a verification failure identifies a defect in files from Tasks 1–4.

**Interfaces:**
- Consumes: complete opening flow.
- Produces: a verified baseline for the next plan, “Day 1 narrative chapter”.

- [ ] **Step 1: Run the complete Node suite**

Run: `npm test`

Expected: every test passes, including `opening-flow.test.mjs` and all existing Earth tests.

- [ ] **Step 2: Run static verification**

Run: `npm run typecheck && npm run lint`

Expected: both commands exit 0 with no TypeScript or ESLint errors.

- [ ] **Step 3: Run the production build**

Run: `npm run build`

Expected: Next.js production build exits 0 and includes `/` plus `/experiments/earth`.

- [ ] **Step 4: Run complete browser verification**

Run: `npm run test:browser`

Expected: every Playwright test passes; no console errors, missing Earth textures, or opening dead ends.

- [ ] **Step 5: Check scope and repository cleanliness**

Run: `git status --short && git diff --check`

Expected: no tracked implementation changes remain uncommitted; the pre-existing untracked PDFs, source images, `PHASE-1-PREP.md`, and `assets/` remain untouched.

- [ ] **Step 6: Record the next boundary**

The next implementation plan starts from `features/opening/DayOneArrival.tsx` and builds the Day 1 scroll-controlled narrative. It must not reopen Earth material tuning unless a verified regression exists.
