import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("EarthScene composes globe, clouds, atmosphere, and controls", async () => {
  const source = await readFile(
    new URL("../components/earth/EarthScene.tsx", import.meta.url),
    "utf8",
  );

  for (const layer of ["EarthGlobe", "CloudLayer", "Atmosphere", "EarthControls"]) {
    assert.match(source, new RegExp(`<${layer}`));
  }
});

test("production hides the Leva debug panel", async () => {
  const source = await readFile(
    new URL("../components/earth/EarthExperience.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /process\.env\.NODE_ENV === "development"/);
  assert.match(source, /hidden={!isDevelopment}/);
});
