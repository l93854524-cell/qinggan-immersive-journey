# Canyon Gateway Scroll Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the button-gated homepage opening with a scroll-driven canyon gateway that reveals the supplied Danxia panorama and then continues into the existing sticky-grid journey.

**Architecture:** Keep `JourneyIntro`, `IntroHero`, `StickyGridScene`, and `DayOneScene`. Convert `IntroHero` into a 240svh sticky gateway with independent backdrop, transparent canyon, and editorial copy layers; extend the existing GSAP hook to animate those refs before its current sticky-grid timeline. Render the existing downstream journey from initial load instead of gating it behind React state.

**Tech Stack:** Next.js 16, React, CSS Modules, GSAP ScrollTrigger, Node test runner, Playwright.

## Global Constraints

- Modify the existing intro implementation; do not rebuild the site or replace the existing sticky-grid and journey framework.
- Foreground asset: `public/media/intro/canyon-gateway-alpha.png`.
- Background asset: project-local copy of `/Users/apple/Desktop/成图/D2/D2-H 电影纪录片版.png`.
- Chinese display text: “山河” and “深处”, `clamp(80px, 12vw, 220px)`, `#F3EEE4`, high-contrast serif, line-height about `0.85`.
- English copy: `INTO THE VAST NORTHWEST`, uppercase sans serif with wide tracking.
- Foreground transform origin: `55% 55%`; initial desktop target scale: `4`; tune only within `3.5–4.5`.
- No “开始旅程” button and no click requirement.
- Preserve all unrelated dirty-worktree changes.

---

### Task 1: Lock the entrance contract with failing tests

**Files:**
- Modify: `tests/journey-intro-structure.test.mjs`
- Modify: `tests/browser/journey-intro.spec.ts`
- Test: `tests/journey-intro-structure.test.mjs`
- Test: `tests/browser/journey-intro.spec.ts`

**Interfaces:**
- Consumes: current homepage rendered at `/`.
- Produces: selectors `data-canyon-gateway`, `data-gateway-backdrop`, `data-gateway-foreground`, and `data-gateway-copy` as the stable browser contract.

- [ ] **Step 1: Replace the old button contract with a structural behavior test**

Add a Node test that reads the existing components and asserts the new public contract:

```js
test("homepage opens on the scroll-driven canyon gateway without a start button", async () => {
  assert.doesNotMatch(intro, /开始旅程|onStart|useState/);
  assert.match(hero, /data-canyon-gateway/);
  assert.match(hero, /山河/);
  assert.match(hero, /深处/);
  assert.match(hero, /INTO THE VAST NORTHWEST/);
  assert.match(hook, /55% 55%/);
  assert.match(hook, /scale: 4/);
  assert.match(intro, /<DayOneScene/);
});
```

- [ ] **Step 2: Add a real browser test for first-load behavior**

```ts
test("first load exposes the canyon window and scrolling reveals the panorama", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "开始旅程" })).toHaveCount(0);
  await expect(page.locator("[data-canyon-gateway]")).toBeVisible();
  await expect(page.locator("[data-gateway-foreground]")).toBeVisible();
  await expect(page.getByText("山河", { exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.35));
  await expect(page.getByTestId("sticky-grid-hero")).toBeVisible();
});
```

- [ ] **Step 3: Run the focused structure test and verify RED**

Run: `node --test tests/journey-intro-structure.test.mjs`

Expected: FAIL because the old button exists and canyon gateway selectors do not.

- [ ] **Step 4: Run the focused browser test and verify RED**

Run: `npx playwright test tests/browser/journey-intro.spec.ts --grep "first load exposes"`

Expected: FAIL because `[data-canyon-gateway]` does not exist.

---

### Task 2: Implement the gateway in the existing intro components

**Files:**
- Copy: `/Users/apple/Desktop/成图/D2/D2-H 电影纪录片版.png` → `public/media/intro/danxia-panorama.png`
- Modify: `components/journey-intro/JourneyIntro.tsx`
- Modify: `components/journey-intro/IntroHero.tsx`
- Modify: `components/journey-intro/useIntroTimeline.ts`
- Modify: `components/journey-intro/journeyIntro.module.css`
- Modify: `components/journey-intro/types.ts` only if the state alias is no longer used
- Test: `tests/journey-intro-structure.test.mjs`

**Interfaces:**
- Consumes: refs for gateway root, foreground, backdrop, and copy; existing sticky-grid refs.
- Produces: `IntroHero` with `gatewayRef`, `foregroundRef`, `backdropRef`, and `copyRef`; `useIntroTimeline` receives the same refs.

- [ ] **Step 1: Copy the supplied panorama into the project**

Copy it non-destructively to `public/media/intro/danxia-panorama.png`, keeping the supplied source unchanged.

- [ ] **Step 2: Convert `IntroHero` into the three-layer gateway**

Render this shape inside the existing component:

```tsx
<section ref={gatewayRef} className={styles.gatewayTrack} data-canyon-gateway>
  <div className={styles.gatewaySticky}>
    <img ref={backdropRef} className={styles.gatewayBackdrop} data-gateway-backdrop src="/media/intro/danxia-panorama.png" alt="夕阳下的张掖七彩丹霞全景" />
    <img ref={foregroundRef} className={styles.gatewayForeground} data-gateway-foreground src="/media/intro/canyon-gateway-alpha.png" alt="" aria-hidden="true" />
    <div ref={copyRef} className={styles.gatewayCopy} data-gateway-copy>
      <h1><span>山河</span><span>深处</span></h1>
      <p>INTO THE VAST NORTHWEST</p>
    </div>
  </div>
</section>
```

- [ ] **Step 3: Remove the click gate from `JourneyIntro`**

Remove `useState`, `startLabel`, and `onStart`. Keep the existing sticky-grid refs and render `DayOneScene` unconditionally after the intro track. Pass gateway refs to `IntroHero` and `useIntroTimeline`.

- [ ] **Step 4: Add the sticky visual system to the existing CSS module**

Use a `240svh` gateway track, a `100svh` sticky viewport, absolute `object-fit: cover` imagery, copy at `z-index: 3`, foreground at `z-index: 2`, and backdrop at `z-index: 1`. Apply the specified type scale, color, serif chain, tightened tracking, and responsive placements without obscuring the central opening.

- [ ] **Step 5: Extend the existing GSAP hook**

Create a scrubbed gateway timeline:

```ts
gsap.timeline({
  scrollTrigger: {
    trigger: gateway,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    invalidateOnRefresh: true,
  },
})
  .to(copy, { autoAlpha: 0, yPercent: -8, duration: 0.22 }, 0)
  .to(backdrop, { scale: 1.06, duration: 1, ease: "none" }, 0)
  .to(foreground, { scale: 4, transformOrigin: "55% 55%", duration: 1, ease: "none" }, 0)
  .to(foreground, { autoAlpha: 0, duration: 0.12 }, 0.88);
```

Retain the existing sticky-grid timelines after this new block. Under reduced motion, set the foreground and copy hidden without disabling downstream layout.

- [ ] **Step 6: Run the focused structure test and verify GREEN**

Run: `node --test tests/journey-intro-structure.test.mjs`

Expected: PASS.

---

### Task 3: Update browser flows and tune the transition

**Files:**
- Modify: `tests/browser/journey-intro.spec.ts`
- Modify: `tests/browser/journey-framework.spec.ts`
- Modify: `components/journey-intro/useIntroTimeline.ts` only if visual tuning changes the scale within `3.5–4.5`
- Modify: `components/journey-intro/journeyIntro.module.css` for responsive tuning

**Interfaces:**
- Consumes: the gateway selectors and click-free document flow from Task 2.
- Produces: browser tests that navigate by scrolling without clicking a start button.

- [ ] **Step 1: Replace every old start-button click in browser tests**

Delete `getByRole("button", { name: "开始旅程" }).click()` setup steps. Navigate directly to the gateway or scroll to the selector required by each test.

- [ ] **Step 2: Run the focused browser test and verify GREEN**

Run: `npx playwright test tests/browser/journey-intro.spec.ts --grep "first load exposes"`

Expected: PASS.

- [ ] **Step 3: Inspect desktop behavior at the normal browser viewport**

Verify the initial frame keeps the opening center clear; scroll through the gateway and confirm no rock edge remains at the handoff. Adjust only the foreground scale within `3.5–4.5`, `transformOrigin` around the required `55% 55%`, and responsive object positioning.

- [ ] **Step 4: Inspect a 390×844 mobile viewport**

Verify “山河” and “深处” remain readable without blocking the opening, the transparent portal stays on screen, and the foreground fully exits before the sticky-grid hero.

- [ ] **Step 5: Run full verification**

Run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
npx playwright test tests/browser/journey-intro.spec.ts tests/browser/journey-framework.spec.ts
```

Expected: every command exits `0`; report any unrelated pre-existing failure separately with its exact output.

- [ ] **Step 6: Review the final diff**

Run `git diff --check` and inspect only the files named in this plan. Confirm no unrelated dirty-worktree changes were overwritten or staged.
