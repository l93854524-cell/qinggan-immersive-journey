import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("earth experiment route exposes an accessible loading fallback", async () => {
  const source = await readFile(
    new URL("../app/experiments/earth/page.tsx", import.meta.url),
    "utf8",
  );
  const experience = await readFile(
    new URL("../components/earth/EarthExperience.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /艺术化动态地球/);
  assert.match(source, /EarthExperience/);
  assert.match(experience, /加载地球场景/);
});
