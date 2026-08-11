# Qinggan Depth Photo Gallery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Append a native, data-driven Three.js depth photo gallery after the current redesigned page content without replacing or restructuring existing sections.

**Architecture:** A React section owns a sticky canvas and derives gallery progress from native document scrolling. Focused TypeScript modules adapt the upstream Codrops plane layout, inertial velocity, visibility blending, pointer response, background shader, and renderer lifecycle; semantic DOM supplies copy and a complete non-WebGL/reduced-motion fallback.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules, Three.js, Node test runner, Playwright.

## Global Constraints

- Preserve every existing section and all unrelated user changes.
- Append after the current `JourneyIntro` content; do not restore or depend on the former Day 1–Day 8 structure.
- Adapt core logic from `https://github.com/houmahani/codrops-depth-gallery`; do not reproduce the effect from visual memory.
- Preserve the upstream MIT license and document the exact source/adaptation mapping.
- Use only optimized derivatives of `/Users/apple/Desktop/精选/`; never overwrite the source PNG files.
- Keep native page scrolling; do not add a second global scrolling system or continuously prevent window wheel/touch events.
- Optional copy fields render no empty placeholders.
- Support arbitrary photo counts and mixed landscape, portrait, and square ratios.
- Pause when invisible and dispose renderer, textures, geometries, materials, observers, listeners, and animation frames on teardown.
- Provide WebGL failure, low-performance, context-loss, and `prefers-reduced-motion` fallbacks that never block later content.
- Do not include the upstream debug UI, color specification card, trails, or particles.

---

### Task 1: Data contract, adapted gallery math, and provenance

**Files:**
- Create: `components/depth-gallery/types.ts`
- Create: `components/depth-gallery/depthGalleryData.ts`
- Create: `components/depth-gallery/galleryMath.ts`
- Create: `components/depth-gallery/DEPTH-GALLERY-LICENSE.md`
- Create: `tests/depth-gallery-math.test.mjs`

**Interfaces:**
- Produces: `DepthGalleryItem`, `DepthGalleryPosition`, `DepthGalleryTheme`, `depthGalleryItems`.
- Produces: `clamp01(value)`, `getDepthBlend(progress, count)`, `getPlaneOpacity(index, blend)`, `calculateDisplayScale(width, height, viewport)`, `calculateScrollSample(previous, target, state, config)`.

- [ ] **Step 1: Write failing contract and math tests**

Test seven configured items, unique ids, required dimensions/alt/theme, ascending order, optional copy semantics, mixed-ratio scale calculations, continuous adjacent blend weights, bounded progress, velocity damping, and zero-count safety.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `node --test tests/depth-gallery-math.test.mjs`
Expected: FAIL because the gallery modules do not exist.

- [ ] **Step 3: Implement types, data, and pure math**

Use explicit return types and no browser globals in `galleryMath.ts`. Map the seven approved photos in route order and use `positionVariant` values `left`, `right`, `soft-left`, `right`, `left`, `soft-right`, `left`.

- [ ] **Step 4: Add provenance documentation**

Include the complete upstream MIT text, repository/demo URLs, and a table mapping upstream `Gallery.js`, `Scroll.js`, `Engine.js`, `Background/*`, and `Experience/index.js` to their adapted local modules. State that upstream sample imagery is excluded.

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/depth-gallery-math.test.mjs && npm run typecheck`
Expected: PASS.

Commit only Task 1 files with `feat: define depth gallery data and motion math`.

### Task 2: Generate non-destructive web textures

**Files:**
- Create: `public/media/depth-gallery/01-lanzhou-bridge.webp`
- Create: `public/media/depth-gallery/02-zhangye-sunset.webp`
- Create: `public/media/depth-gallery/03-dunhuang-crescent-lake.webp`
- Create: `public/media/depth-gallery/04-dachaidan-emerald-lake.webp`
- Create: `public/media/depth-gallery/05-chaka-train.webp`
- Create: `public/media/depth-gallery/06-chaka-reflection.webp`
- Create: `public/media/depth-gallery/07-qinghai-lake-pasture.webp`
- Modify: `components/depth-gallery/depthGalleryData.ts`
- Create: `tests/depth-gallery-assets.test.mjs`

**Interfaces:**
- Consumes: `depthGalleryItems` from Task 1.
- Produces: seven public sRGB WebP texture URLs, each retaining the source aspect ratio.

- [ ] **Step 1: Write failing asset verification**

Assert that each configured public path exists, is WebP, is at most 1,000,000 bytes, has positive dimensions, and matches the declared aspect ratio within 0.01.

- [ ] **Step 2: Run the asset test and verify failure**

Run: `node --test tests/depth-gallery-assets.test.mjs`
Expected: FAIL because optimized assets do not exist.

- [ ] **Step 3: Generate optimized copies**

Use the available image conversion tool to create WebP derivatives at quality 78–84 without upscaling. Keep `/Users/apple/Desktop/精选/*.png` untouched. Tune quality downward only where a file exceeds 1 MB.

- [ ] **Step 4: Connect final paths and dimensions**

Update `depthGalleryData.ts` with the public WebP paths and verified width/height values.

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/depth-gallery-assets.test.mjs tests/depth-gallery-math.test.mjs`
Expected: PASS.

Commit only Task 2 files with `feat: add optimized depth gallery textures`.

### Task 3: Three.js planes, background, texture window, and engine lifecycle

**Files:**
- Create: `components/depth-gallery/DepthGalleryPlanes.ts`
- Create: `components/depth-gallery/DepthGalleryBackground.ts`
- Create: `components/depth-gallery/DepthGalleryTexturePool.ts`
- Create: `components/depth-gallery/DepthGalleryEngine.ts`
- Create: `components/depth-gallery/depthGalleryShaders.ts`
- Create: `tests/depth-gallery-engine.test.mjs`

**Interfaces:**
- Consumes: `DepthGalleryItem[]` and pure functions from Task 1.
- Produces: `new DepthGalleryEngine({ canvas, items, onStateChange, quality })` with `setSectionProgress(progress)`, `setPointer(x, y)`, `setActive(active)`, `resize()`, `dispose()`.
- Produces callback state `{ activeIndex, blend, progress, theme }` for the DOM overlay.

- [ ] **Step 1: Write failing lifecycle/source-contract tests**

Assert scoped canvas construction, sRGB renderer setup, intersection pause hooks, neighboring texture window defaults, context loss handling, geometry/material/texture disposal, event removal, animation cancellation, and absence of debug/trail/particle imports.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `node --test tests/depth-gallery-engine.test.mjs`
Expected: FAIL because engine modules do not exist.

- [ ] **Step 3: Implement planes and texture pool**

Adapt upstream Z spacing, aspect-ratio scale, opacity weights, pointer lerp, velocity-normalized drift, tilt, and scale pulse. Load active index ±2; retain active index ±3; dispose textures outside the retain window. Share one geometry and dispose it exactly once.

- [ ] **Step 4: Implement the background shader**

Adapt upstream three-color interpolation and film grain. Reduce luminance lift and noise strength for the site palette. Use a fullscreen orthographic plane rendered before gallery planes.

- [ ] **Step 5: Implement the engine**

Map native section progress to the inertial target, compute bounded velocity, update camera Z, planes, theme callback, and background each frame. Cap DPR by quality tier, react to resize/context loss, and make `dispose()` idempotent.

- [ ] **Step 6: Run tests and commit**

Run: `node --test tests/depth-gallery-engine.test.mjs tests/depth-gallery-math.test.mjs && npm run typecheck`
Expected: PASS.

Commit only Task 3 files with `feat: implement adapted depth gallery engine`.

### Task 4: React section, overlay, fallback, and current-page integration

**Files:**
- Create: `components/depth-gallery/DepthGallerySection.tsx`
- Create: `components/depth-gallery/DepthGalleryCanvas.tsx`
- Create: `components/depth-gallery/DepthGalleryOverlay.tsx`
- Create: `components/depth-gallery/DepthGalleryFallback.tsx`
- Create: `components/depth-gallery/depthGallery.module.css`
- Modify: `components/journey-intro/JourneyIntro.tsx`
- Create: `tests/depth-gallery-structure.test.mjs`

**Interfaces:**
- Consumes: `depthGalleryItems` and `DepthGalleryEngine`.
- Produces: `<DepthGallerySection items={depthGalleryItems} />`, appended after the existing `introTrack` inside `JourneyIntro`.

- [ ] **Step 1: Write failing structure and integration tests**

Assert the section is appended after existing intro content, existing components remain present, the section owns a semantic fallback list, optional fields are conditional, the canvas is decorative, reduced motion is detected, and no global wheel/touch prevention is introduced.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `node --test tests/depth-gallery-structure.test.mjs`
Expected: FAIL because React gallery components do not exist.

- [ ] **Step 3: Implement capability and quality selection**

Select fallback for reduced motion, WebGL construction failure, explicit context loss, or conservative low-performance signals. Use desktop and mobile quality tiers without requesting device orientation permission.

- [ ] **Step 4: Implement native scroll progress and lifecycle**

Use a root ref, `requestAnimationFrame`-throttled scroll/resize reads, and `IntersectionObserver`. Convert the section rectangle to normalized sticky progress and call the engine without preventing browser scrolling. Pause the engine outside the observer range and dispose on unmount.

- [ ] **Step 5: Implement overlay, fallback, and styling**

Render optional metadata only when present. Keep the sticky canvas at 100svh, supply enough document height for all items plus entrance/exit rests, preserve original image ratios, and transition the final theme back to the site's paper color.

- [ ] **Step 6: Append after current content**

Import and render `DepthGallerySection` immediately after the existing `introTrack` in `JourneyIntro.tsx`. Do not change `IntroHero`, `StickyGridScene`, or their animation code.

- [ ] **Step 7: Run tests and commit**

Run: `node --test tests/depth-gallery-structure.test.mjs tests/depth-gallery-math.test.mjs tests/depth-gallery-assets.test.mjs tests/depth-gallery-engine.test.mjs && npm run typecheck`
Expected: PASS.

Commit only Task 4 files with `feat: append depth gallery to redesigned page`.

### Task 5: Regression, browser behavior, and resource verification

**Files:**
- Create: `tests/browser/depth-gallery.spec.ts`
- Modify only if a defect is demonstrated: files created in Tasks 1–4.

**Interfaces:**
- Consumes: the integrated production page.
- Produces: automated desktop/mobile/reduced-motion/fallback evidence and final visual QA screenshots under `output/playwright/` during verification only.

- [ ] **Step 1: Add failing browser acceptance tests**

Cover current content preservation, gallery placement, desktop slow/fast/reverse wheel progress, restrained pointer response, continuous background transition, final exit, mobile viewport scrolling, reduced-motion fallback, forced WebGL failure, and canvas teardown after unmount/navigation.

- [ ] **Step 2: Run browser tests and verify any genuine failures**

Run: `npm run test:browser -- tests/browser/depth-gallery.spec.ts`
Expected: tests expose any unfinished acceptance behavior rather than timing-only failures.

- [ ] **Step 3: Fix only demonstrated defects**

Adjust constants, lifecycle handling, layout, or fallback selection in the focused gallery files. Do not modify unrelated existing sections.

- [ ] **Step 4: Run the complete verification suite**

Run: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:browser -- tests/browser/depth-gallery.spec.ts tests/browser/journey-intro.spec.ts`
Expected: all commands exit 0.

- [ ] **Step 5: Perform real-browser visual QA**

Inspect desktop and mobile at gallery entry, each photo center, adjacent blends, and gallery exit. Confirm 16:9, 3:2, 4:3, and 8:5 assets remain uncropped. Exercise fast/slow/reverse input, pointer movement, reduced motion, forced WebGL failure, and repeated viewport entry. Check console errors and renderer memory snapshots for sustained growth.

- [ ] **Step 6: Commit final tests and verified fixes**

Commit only Task 5 files with `test: verify depth gallery browser experience`.
