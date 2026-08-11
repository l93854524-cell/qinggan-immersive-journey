import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("homepage ends after the canyon gateway and sticky photo grid", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const intro = await readFile(
    new URL("../components/journey-intro/JourneyIntro.tsx", import.meta.url),
    "utf8",
  );
  const hero = await readFile(
    new URL("../components/journey-intro/IntroHero.tsx", import.meta.url),
    "utf8",
  );
  const hook = await readFile(
    new URL("../components/journey-intro/useIntroTimeline.ts", import.meta.url),
    "utf8",
  );
  assert.match(page, /JourneyIntro/);
  assert.doesNotMatch(intro, /开始旅程|onStart|useState/);
  assert.match(hero, /data-canyon-gateway/);
  assert.match(hero, /data-gateway-foreground/);
  assert.match(hero, /data-gateway-backdrop/);
  assert.match(hero, /山河/);
  assert.match(hero, /深处/);
  assert.match(hero, /INTO THE VAST NORTHWEST/);
  assert.match(hook, /55% 55%/);
  assert.match(hook, /scale: 4/);
  assert.doesNotMatch(intro, /DayOneScene|dayOneHeading|data-downstream-journey/);
});

test("sticky grid media is configuration-driven", async () => {
  const media = await readFile(
    new URL("../components/journey-intro/stickyGridMedia.ts", import.meta.url),
    "utf8",
  );
  assert.match(media, /export const stickyGridMedia/);
  assert.equal([...media.matchAll(/media\/sticky-grid\/\d{2}\.png/g)].length, 12);
});

test("the sticky grid has no second panorama cover", async () => {
  const scene = await readFile(
    new URL("../components/journey-intro/StickyGridScene.tsx", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(scene, /stickyGridHero|sticky-grid-hero|\/media\/sticky-grid\/06\.png/);
});

test("the port keeps MIT attribution and isolates GSAP in one hook", async () => {
  const hook = await readFile(
    new URL("../components/journey-intro/useIntroTimeline.ts", import.meta.url),
    "utf8",
  );
  const license = await readFile(new URL("../components/journey-intro/STICKY-GRID-LICENSE.md", import.meta.url), "utf8");
  assert.match(hook, /useGSAP/);
  assert.match(license, /MIT License/);
  assert.match(license, /theoplawinski\/codrops-sticky-grid-scroll/);
});

test("the homepage composition stops after the single sticky-grid opening", async () => {
  const intro = await readFile(
    new URL("../components/journey-intro/JourneyIntro.tsx", import.meta.url),
    "utf8",
  );
  const hook = await readFile(
    new URL("../components/journey-intro/useIntroTimeline.ts", import.meta.url),
    "utf8",
  );
  const styles = await readFile(
    new URL("../components/journey-intro/journeyIntro.module.css", import.meta.url),
    "utf8",
  );

  assert.doesNotMatch(intro, /DayOneScene|dayOneActive|onDayOneActive/);
  assert.doesNotMatch(hook, /downstream|introDynamics|selectIntroPhase|onDayOneActive/);
  assert.doesNotMatch(styles, /section\[data-active="false"\]|section\[data-active="true"\]/);
  assert.doesNotMatch(intro, /state !== "idle"|data-downstream-journey/);
});
