import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { cinematicEntranceProgress } from "../components/earth/entranceDynamics.js";

test("cinematic entrance starts veiled and settles at 2.8 seconds", () => {
  assert.equal(cinematicEntranceProgress(0, false), 0);
  assert.equal(cinematicEntranceProgress(2.8, false), 1);
  assert.equal(cinematicEntranceProgress(8, false), 1);
});

test("cinematic entrance uses a restrained monotonic ease", () => {
  const samples = [0, 0.4, 0.9, 1.4, 2, 2.8].map((time) =>
    cinematicEntranceProgress(time, false),
  );
  for (let index = 1; index < samples.length; index += 1) {
    assert.ok(samples[index] >= samples[index - 1]);
  }
  assert.ok(samples[2] < 0.65);
  assert.ok(samples[4] > 0.8);
});

test("reduced motion skips the cinematic entrance", () => {
  assert.equal(cinematicEntranceProgress(0, true), 1);
});

test("cinematic config keeps the globe within the approved framing", async () => {
  const source = await readFile(
    new URL("../components/earth/earthConfig.ts", import.meta.url),
    "utf8",
  );
  assert.match(source, /viewportHeightRatio:\s*0\.6[0-6]/);
  assert.match(source, /durationSeconds:\s*2\.8/);
});
