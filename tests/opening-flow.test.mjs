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
