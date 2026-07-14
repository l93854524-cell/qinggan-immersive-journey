import assert from "node:assert/strict";
import test from "node:test";
import { selectEarthPerformance } from "../components/earth/performance.js";

test("selects a low profile for constrained hardware", () => {
  assert.deepEqual(
    selectEarthPerformance({ deviceMemory: 2, hardwareConcurrency: 2, pixelRatio: 2 }),
    { tier: "low", dpr: 1, segments: 64, bloom: false },
  );
});

test("selects a balanced profile for an M1-class laptop", () => {
  assert.deepEqual(
    selectEarthPerformance({ deviceMemory: 8, hardwareConcurrency: 8, pixelRatio: 2 }),
    { tier: "balanced", dpr: 1.5, segments: 96, bloom: true },
  );
});

test("caps high-end devices below native DPR", () => {
  assert.deepEqual(
    selectEarthPerformance({ deviceMemory: 16, hardwareConcurrency: 12, pixelRatio: 3 }),
    { tier: "high", dpr: 1.75, segments: 128, bloom: true },
  );
});

test("reduced motion disables bloom regardless of hardware", () => {
  assert.equal(
    selectEarthPerformance({
      deviceMemory: 16,
      hardwareConcurrency: 12,
      pixelRatio: 2,
      reducedMotion: true,
    }).bloom,
    false,
  );
});
