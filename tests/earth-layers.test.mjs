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

test("city lights favor China's broad urban network without overexposing Japan", async () => {
  const shader = await readFile(
    new URL("../components/earth/shaders.ts", import.meta.url),
    "utf8",
  );

  for (const concept of [
    "chinaMask",
    "japanMask",
    "chinaCitySignal",
    "compressedJapan",
  ]) {
    assert.match(shader, new RegExp(`\\b${concept}\\b`));
  }

  assert.match(shader, /chinaCitySignal\s*=\s*smoothstep\(0\.0[2-7],\s*0\.[12][0-9]/);
});

test("angle four uses deep cobalt water, white cloud masses, and side-lit Asia", async () => {
  const shader = await readFile(
    new URL("../components/earth/shaders.ts", import.meta.url),
    "utf8",
  );

  for (const concept of [
    "deepCobaltOcean",
    "whiteCloudMass",
    "sideLitAsia",
    "sideLightBoost",
  ]) {
    assert.match(shader, new RegExp(`\\b${concept}\\b`));
  }
});

test("angle four shares one left-side light direction across surface and clouds", async () => {
  const config = await readFile(
    new URL("../components/earth/earthConfig.ts", import.meta.url),
    "utf8",
  );
  const globe = await readFile(
    new URL("../components/earth/EarthGlobe.tsx", import.meta.url),
    "utf8",
  );
  const clouds = await readFile(
    new URL("../components/earth/CloudLayer.tsx", import.meta.url),
    "utf8",
  );
  const atmosphere = await readFile(
    new URL("../components/earth/Atmosphere.tsx", import.meta.url),
    "utf8",
  );

  assert.match(config, /shaderDirection/);
  assert.match(globe, /earthConfig\.lights\.shaderDirection/);
  assert.match(clouds, /earthConfig\.lights\.shaderDirection/);
  assert.match(atmosphere, /earthConfig\.lights\.shaderDirection/);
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
