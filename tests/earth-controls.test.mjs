import assert from "node:assert/strict";
import test from "node:test";
import { stepAutoRotation } from "../components/earth/controlDynamics.js";

const options = { targetSpeed: 0.055, idleDelayMs: 2500, recoveryLambda: 1.5 };

test("interaction forces automatic rotation to stop", () => {
  assert.equal(
    stepAutoRotation({ speed: 0.04, idleMs: 5000, interacting: true }, 0.016, options)
      .speed,
    0,
  );
});

test("rotation remains stopped during the idle delay", () => {
  const result = stepAutoRotation(
    { speed: 0, idleMs: 1000, interacting: false },
    0.5,
    options,
  );
  assert.deepEqual(result, { speed: 0, idleMs: 1500, interacting: false });
});

test("rotation recovers gradually after the idle delay", () => {
  const result = stepAutoRotation(
    { speed: 0, idleMs: 2600, interacting: false },
    0.5,
    options,
  );
  assert.ok(result.speed > 0);
  assert.ok(result.speed < options.targetSpeed);
});

test("recovery converges without exceeding the target speed", () => {
  let state = { speed: 0, idleMs: 3000, interacting: false };
  for (let index = 0; index < 600; index += 1) {
    state = stepAutoRotation(state, 1 / 60, options);
  }
  assert.ok(state.speed <= options.targetSpeed);
  assert.ok(Math.abs(state.speed - options.targetSpeed) < 0.0001);
});
