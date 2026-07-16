# Earth Angle Four Fidelity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Match the supplied angle-four reference by balancing China and Japan city lights, deepening the ocean, restoring white cloud masses, and aligning the default Asia-facing side-light composition.

**Architecture:** Preserve the existing React Three Fiber scene graph and texture assets. Add shader-level soft geographic masks and bounded art-direction controls, then validate with source-level regression tests and repeated same-viewport browser screenshots against `/Users/apple/Desktop/地区模型参考.png`.

**Tech Stack:** Next.js, React Three Fiber, Three.js GLSL, Node test runner, Playwright browser automation.

## Global Constraints

- Use the lower-left “角度 4：侧光照射 · 绿色高光明显” image as the sole default-composition reference.
- Keep `earth-night.webp` as the only city-light data source; do not draw borders, roads, or synthetic light networks.
- Geographic masks must have soft edges and remain invisible as geographic shapes.
- Preserve existing controls, entrance animation, performance adaptation, mobile fallback, and reduced-motion behavior.
- Do not add dependencies, replace textures, or modify unrelated routes and sections.
- Every visual iteration must use the same viewport and wait for the 2.8-second entrance to settle before comparison.

---

### Task 1: Lock regional city-light behavior with a failing regression test

**Files:**
- Modify: `tests/earth-layers.test.mjs`
- Test: `tests/earth-layers.test.mjs`

**Interfaces:**
- Consumes: source text from `components/earth/shaders.ts` and `components/earth/earthConfig.ts`.
- Produces: regression constraints requiring `chinaMask`, `japanMask`, `chinaCitySignal`, and `compressedJapan` plus bounded regional gain values.

- [ ] **Step 1: Add the failing test**

Add a test named `city lights favor China's broad urban network without overexposing Japan`. Read `shaders.ts`, assert the four identifiers above exist, and assert `chinaCitySignal` is derived from a lower threshold than the global city signal.

- [ ] **Step 2: Verify RED**

Run: `node --test tests/earth-layers.test.mjs`

Expected: FAIL because none of the regional-light identifiers exist in the current shader.

### Task 2: Implement soft China boost and Japan highlight compression

**Files:**
- Modify: `components/earth/shaders.ts`
- Modify: `components/earth/earthConfig.ts`
- Test: `tests/earth-layers.test.mjs`

**Interfaces:**
- Consumes: `nightMap`, `vUv`, `daylight`, `nightIntensity`, and the existing warm city-light color transform.
- Produces: `chinaMask`, `japanMask`, `chinaCitySignal`, `compressedJapan`, and a balanced `cities` contribution without changing shader exports.

- [ ] **Step 1: Add soft geographic masks**

Build `chinaMask` from two overlapping smooth longitude/latitude windows covering mainland China without tracing its border. Build a narrower `japanMask` around Japan. Multiply both masks by `landSignal` or a safe non-ocean term so boosts do not spill into the sea.

- [ ] **Step 2: Remap regional light luminance**

Keep the existing global light extraction for the rest of the world. Derive `chinaCitySignal` with a lower smoothstep threshold so medium-intensity Chinese city pixels survive. Derive `compressedJapan` by smoothly compressing the highest Japan luminance values instead of reducing all Japanese light equally.

- [ ] **Step 3: Preserve twilight behavior**

Apply both regional terms before multiplication by the existing `duskBand`. The lit day side may retain restrained points, while the dark and twilight regions remain dominant.

- [ ] **Step 4: Verify GREEN**

Run: `node --test tests/earth-layers.test.mjs`

Expected: all Earth layer tests pass.

### Task 3: Match angle-four ocean, cloud, land, and composition

**Files:**
- Modify: `components/earth/shaders.ts`
- Modify: `components/earth/CloudLayer.tsx`
- Modify: `components/earth/earthConfig.ts`
- Modify only if evidence requires: `components/earth/SunGlow.tsx`
- Test: `tests/earth-layers.test.mjs`

**Interfaces:**
- Consumes: the existing clear/cloudy surface textures, cloud alpha texture, atmosphere configuration, Earth rotation, position, and camera distance.
- Produces: deeper textured cobalt oceans, white-blue cloud masses, natural Asian green highlights, and angle-four default framing.

- [ ] **Step 1: Add failing visual-contract assertions**

Require named shader concepts `deepCobaltOcean`, `whiteCloudMass`, and `sideLitAsia`. Require the configured `asiaRotation`, `embeddedCloudMix`, cloud opacity, and ocean lift to remain explicit bounded values.

- [ ] **Step 2: Verify RED**

Run: `node --test tests/earth-layers.test.mjs`

Expected: FAIL because the named angle-four concepts do not yet exist.

- [ ] **Step 3: Deepen the textured ocean**

Rename the dark ocean target to `deepCobaltOcean`, lower its red and green channels, and keep `oceanDetail` in the mix so currents and bathymetry remain visible. Do not raise global saturation after lighting.

- [ ] **Step 4: Restore white cloud masses**

Derive `whiteCloudMass` from the cloudy/clear texture difference and cloudy brightness. Increase embedded clouds only enough to produce the reference’s white groups. Keep independent clouds pale blue-white with normal alpha blending so they remain translucent.

- [ ] **Step 5: Align side-lit Asia composition**

Use `sideLitAsia` to constrain the green lift to the Asian lit region. Adjust `asiaRotation`, camera distance, Earth position, key-light direction, and atmosphere values only as required by same-viewport screenshots. Keep Australia visible at lower right.

- [ ] **Step 6: Verify focused tests**

Run: `node --test tests/earth-layers.test.mjs`

Expected: all Earth layer tests pass.

### Task 4: Iterate visually against the reference and complete verification

**Files:**
- Modify only based on observed deltas: `components/earth/shaders.ts`, `components/earth/CloudLayer.tsx`, `components/earth/earthConfig.ts`, `components/earth/SunGlow.tsx`
- Test: `tests/earth-layers.test.mjs`

**Interfaces:**
- Consumes: live `/experiments/earth` output and `/Users/apple/Desktop/地区模型参考.png`.
- Produces: a final same-viewport screenshot and verified production build.

- [ ] **Step 1: Capture the baseline**

Run the local app at `http://localhost:3000/experiments/earth`, use a 1200×744 viewport, wait at least 3.2 seconds, and capture a screenshot. Confirm browser console error count is zero.

- [ ] **Step 2: Compare one visual category at a time**

In this order, compare: composition, China/Japan light balance, ocean depth, cloud mass, Asian green highlight, side light, and atmosphere rim. Change only the active category, reload, wait, and capture again.

- [ ] **Step 3: Stop at the approved visual relationship**

Stop when China’s eastern light network has greater overall visual weight than Japan without a visible regional mask, the ocean is deep cobalt with texture, white cloud groups remain readable, Asia is naturally green, and the angle-four composition is preserved.

- [ ] **Step 4: Run full verification**

Run: `npm test && npm run typecheck && npm run lint && npm run build`

Expected: all commands exit `0`; 0 test failures, type errors, lint errors, or build errors.

- [ ] **Step 5: Commit**

Stage only the tested Earth implementation files and `tests/earth-layers.test.mjs`. Commit with `feat(earth): match angle four lighting and atmosphere`.

