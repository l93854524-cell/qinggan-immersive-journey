import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("homepage exposes the approved intro copy and a separate Day 1 scene", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const intro = await readFile(
    new URL("../components/journey-intro/JourneyIntro.tsx", import.meta.url),
    "utf8",
  );
  const dayOne = await readFile(
    new URL("../components/journey-intro/DayOneScene.tsx", import.meta.url),
    "utf8",
  );

  assert.match(page, /JourneyIntro/);
  assert.match(intro, /开始旅程/);
  assert.match(intro, /八天，走进真正的西北/);
  assert.match(dayOne, /DAY 01/);
  assert.match(dayOne, /兰州/);
});

test("scene media is configuration-driven", async () => {
  const scenes = await readFile(
    new URL("../components/journey-intro/scenes.ts", import.meta.url),
    "utf8",
  );
  assert.match(scenes, /export const scenicScenes/);
  assert.match(scenes, /hero/);
  assert.match(scenes, /snow|grassland/);
  assert.match(scenes, /desert/);
  assert.match(scenes, /lake/);
  assert.match(scenes, /culture/);
});

test("the port keeps MIT attribution and isolates GSAP in one hook", async () => {
  const hook = await readFile(
    new URL("../components/journey-intro/useIntroTimeline.ts", import.meta.url),
    "utf8",
  );
  const license = await readFile(
    new URL(
      "../public/vendor/codrops-fullscreen-clip-effect-LICENSE.txt",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(hook, /useGSAP/);
  assert.match(hook, /onFailure/);
  assert.match(license, /MIT License/);
  assert.match(license, /codrops\/FullscreenClipEffect/);
});
