import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const assetRoot = new URL("../public/textures/earth/", import.meta.url);
const requiredAssets = [
  "earth-day.webp",
  "earth-clear.webp",
  "earth-night.webp",
  "earth-normal.webp",
  "earth-clouds.webp",
  "earth-fallback.webp",
];

test("earth texture bundle contains every runtime asset", async () => {
  await Promise.all(requiredAssets.map((file) => access(new URL(file, assetRoot))));
});

test("texture sources document every runtime asset and license", async () => {
  const sources = await readFile(new URL("SOURCES.md", assetRoot), "utf8");

  for (const asset of requiredAssets) {
    assert.match(sources, new RegExp(asset));
  }
  assert.match(sources, /授权|许可/);
  assert.match(sources, /https:\/\//);
});
