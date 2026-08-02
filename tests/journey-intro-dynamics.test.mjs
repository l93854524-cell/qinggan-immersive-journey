import assert from "node:assert/strict";
import test from "node:test";
import {
  selectIntroPhase,
  selectIntroDuration,
  selectWindowCount,
  shouldAnimateIntro,
} from "../components/journey-intro/introDynamics.js";

test("scroll progress reveals five windows before expanding the Day 1 image", () => {
  assert.deepEqual(selectIntroPhase(0), { kind: "windows", visibleCount: 0 });
  assert.deepEqual(selectIntroPhase(0.12), { kind: "windows", visibleCount: 1 });
  assert.deepEqual(selectIntroPhase(0.24), { kind: "windows", visibleCount: 2 });
  assert.deepEqual(selectIntroPhase(0.36), { kind: "windows", visibleCount: 3 });
  assert.deepEqual(selectIntroPhase(0.48), { kind: "windows", visibleCount: 4 });
  assert.deepEqual(selectIntroPhase(0.6), { kind: "windows", visibleCount: 5 });
  assert.deepEqual(selectIntroPhase(0.8), { kind: "expanding", progress: 0.5 });
  assert.deepEqual(selectIntroPhase(1), { kind: "complete" });
});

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
