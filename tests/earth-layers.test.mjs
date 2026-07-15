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

test("final material treatment preserves texture detail with restrained regional color", async () => {
  const shader = await readFile(
    new URL("../components/earth/shaders.ts", import.meta.url),
    "utf8",
  );

  for (const concept of [
    "sourceDetail",
    "naturalLand",
    "oceanDetail",
    "regionalLift",
    "australiaTreatment",
  ]) {
    assert.match(shader, new RegExp(`\\b${concept}\\b`));
  }
});

test("final framing, clouds, and sun stay within the restrained art direction", async () => {
  const config = await readFile(
    new URL("../components/earth/earthConfig.ts", import.meta.url),
    "utf8",
  );
  const sun = await readFile(
    new URL("../components/earth/SunGlow.tsx", import.meta.url),
    "utf8",
  );

  const framing = Number(config.match(/viewportHeightRatio:\s*([0-9.]+)/)?.[1]);
  const cloudOpacity = Number(
    config.match(/clouds:\s*\{[\s\S]*?opacity:\s*([0-9.]+)/)?.[1],
  );
  const sunAlphaScale = Number(
    sun.match(/gl_FragColor\s*=\s*vec4\(color \* alpha, alpha \* ([0-9.]+)\)/)?.[1],
  );

  assert.ok(framing >= 0.63 && framing <= 0.67);
  assert.ok(cloudOpacity >= 0.02 && cloudOpacity <= 0.05);
  assert.ok(sunAlphaScale <= 0.5);
});

test("production hides the Leva debug panel", async () => {
  const source = await readFile(
    new URL("../components/earth/EarthExperience.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /process\.env\.NODE_ENV === "development"/);
  assert.match(source, /hidden={!isDevelopment}/);
});
