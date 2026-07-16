# Earth Globe Final Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the existing cinematic Earth by replacing the digital-map color treatment with a natural, layered blue-green art direction while preserving established interaction and performance behavior.

**Architecture:** Keep the existing React Three Fiber scene graph and texture pipeline. Add source-level regression constraints to the established Earth layer tests, then refine only the shader color transforms and bounded configuration values before browser-based visual validation.

**Tech Stack:** Next.js, React, React Three Fiber, Three.js GLSL shaders, Node test runner, Playwright.

## Global Constraints

- Preserve the existing Earth scene structure, NASA dual-texture pipeline, controls, entrance animation, mobile fallback, performance adaptation, and reduced-motion behavior.
- Desktop globe framing must remain within 63%–67% of viewport height with Asia centered and Australia visible.
- Land must retain source texture detail and use natural low-saturation green grading; oceans must retain texture variation under deep cobalt grading.
- Clouds must remain translucent white-blue; the sun must remain a restrained backlight behind the globe rim.
- Do not add dependencies, textures, CSS fake lighting, or unrelated page changes.

---

### Task 1: Lock the approved art direction with regression constraints

**Files:**
- Modify: `tests/earth-layers.test.mjs`
- Test: `tests/earth-layers.test.mjs`

**Interfaces:**
- Consumes: source text from `earthConfig.ts`, `shaders.ts`, `CloudLayer.tsx`, and `SunGlow.tsx`.
- Produces: regression checks for bounded color mixing, preserved texture detail, translucent cloud treatment, restrained sun strength, and approved framing.

- [ ] **Step 1: Write failing source-level tests**

Add a test that requires named shader concepts `sourceDetail`, `naturalLand`, `oceanDetail`, and `regionalLift`, requires cloud opacity in the `0.02–0.05` range, requires sun output alpha at or below `0.5`, and requires `viewportHeightRatio` in the `0.63–0.67` range.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --test tests/earth-layers.test.mjs`

Expected: FAIL because the current shader does not expose the approved natural-material concepts and the sun output still uses `alpha * 0.58`.

- [ ] **Step 3: Commit the failing regression test with the implementation task**

Do not commit RED independently; keep it paired with Task 2 so the branch never records a knowingly failing checkpoint.

### Task 2: Refine surface, cloud, sun, and framing values

**Files:**
- Modify: `components/earth/shaders.ts`
- Modify: `components/earth/earthConfig.ts`
- Modify: `components/earth/CloudLayer.tsx`
- Modify: `components/earth/SunGlow.tsx`
- Test: `tests/earth-layers.test.mjs`

**Interfaces:**
- Consumes: `dayMap`, `clearDayMap`, `nightMap`, `normalMap`, and the existing art-direction uniforms.
- Produces: unchanged shader and component exports with a refined final visual treatment.

- [ ] **Step 1: Implement preserved source detail and natural land grading**

In `earthFragmentShader`, derive `sourceDetail` from normalized clear-texture luminance and chroma. Build `naturalLand` from a restrained forest-to-moss ramp, then mix it through `sourceDetail` instead of multiplying all land by a uniform green. Rename the Asian/Australian boost to `regionalLift` and limit it to a subtle additive lift.

- [ ] **Step 2: Implement layered cobalt oceans**

Derive `oceanDetail` from the clear texture blue channel and luminance. Mix deep navy and cobalt using both daylight and `oceanDetail`, keeping the source texture visible rather than producing a flat fill.

- [ ] **Step 3: Refine embedded and independent clouds**

Keep embedded cloud density within the configured `embeddedCloudMix` limit. Use a pale blue shadow and near-white highlight in `CloudLayer.tsx`, maintain normal alpha blending, and keep global cloud opacity between `0.02` and `0.05`.

- [ ] **Step 4: Restrain the backlight and preserve approved framing**

Keep the sun behind the left rim, reduce core/halo/ray output so final alpha is at most `alpha * 0.5`, and keep `viewportHeightRatio` between `0.63` and `0.67`.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run: `node --test tests/earth-layers.test.mjs`

Expected: all Earth layer tests pass.

- [ ] **Step 6: Run complete static verification**

Run: `npm test && npm run typecheck && npm run lint && npm run build`

Expected: all commands exit `0` with no test failures, type errors, lint errors, or build errors.

- [ ] **Step 7: Perform browser visual verification**

Start the current app on `localhost:3000`, open `/experiments/earth`, wait for the 2.8-second entrance to settle, capture a desktop screenshot, and verify: Asia-centered framing, natural textured greens, non-yellow Australia, layered cobalt ocean, translucent clouds, restrained rim sun, functional controls, and zero console errors.

- [ ] **Step 8: Commit the final refinement**

Stage only the four Earth implementation files, the updated test, and the final screenshot if project convention tracks it. Commit with `feat(earth): finish cinematic material refinement`.

