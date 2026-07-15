import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("EarthScene composes the cinematic Earth layers", async () => {
  const source = await readFile(
    new URL("../components/earth/EarthScene.tsx", import.meta.url),
    "utf8",
  );

  for (const layer of [
    "CosmicBackdrop",
    "SunGlow",
    "CinematicEntrance",
    "EarthGlobe",
    "CloudLayer",
    "Atmosphere",
    "EarthControls",
  ]) {
    assert.match(source, new RegExp(`<${layer}`));
  }
});

test("cinematic lighting includes a directional sun glow and white-blue rim", async () => {
  const scene = await readFile(
    new URL("../components/earth/EarthScene.tsx", import.meta.url),
    "utf8",
  );
  const shader = await readFile(
    new URL("../components/earth/shaders.ts", import.meta.url),
    "utf8",
  );

  assert.match(scene, /<SunGlow/);
  assert.match(shader, /sunlitRim/);
  assert.match(shader, /warmCities/);
});

test("surface and atmosphere shaders expose cinematic art-direction controls", async () => {
  const shader = await readFile(
    new URL("../components/earth/shaders.ts", import.meta.url),
    "utf8",
  );

  for (const uniform of [
    "oceanLift",
    "twilightSoftness",
    "polarSuppression",
    "desertSuppression",
    "embeddedCloudMix",
    "lightDirection",
    "backlightBias",
  ]) {
    assert.match(shader, new RegExp(`uniform .*${uniform}`));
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
