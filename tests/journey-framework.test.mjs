import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("journey content defines all eight days and replaceable business fields", async () => {
  const content = await readFile(new URL("../content/siteContent.ts", import.meta.url), "utf8");
  for (let day = 1; day <= 8; day += 1) assert.match(content, new RegExp(`day: ${day}`));
  assert.match(content, /companyName: null/);
  assert.match(content, /contactPhone: null/);
  assert.match(content, /priceCeiling: null/);
  assert.match(content, /media:/);
});

test("complete framework includes route, service, finale, and three-step inquiry", async () => {
  const experience = await readFile(
    new URL("../components/journey/JourneyExperience.tsx", import.meta.url),
    "utf8",
  );
  assert.match(experience, /路线总览/);
  assert.match(experience, /沿途服务/);
  assert.match(experience, /八日足迹回顾/);
  assert.match(experience, /获取私享封顶方案/);
  assert.match(experience, /人数/);
  assert.match(experience, /出发日期/);
  assert.match(experience, /手机号/);
  assert.match(experience, /只需手机号/);
  assert.match(experience, /正式方案/);
  assert.match(experience, /确认方案/);
  assert.match(experience, /付款结果以后端记录为准/);
  assert.match(experience, /playsInline autoPlay/);
  assert.match(experience, /scrollIntoView/);
});

test("journey uses the selected Codrops motion vocabulary instead of generic chapters", async () => {
  const [experience, cinemaHook, provenance] = await Promise.all([
    readFile(new URL("../components/journey/JourneyExperience.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/journey/useJourneyCinema.ts", import.meta.url), "utf8"),
    readFile(new URL("../public/vendor/codrops-journey-motion-LICENSE.txt", import.meta.url), "utf8"),
  ]);
  assert.match(experience, /cinemaFrame/);
  assert.match(experience, /chapterGallery/);
  assert.match(experience, /repeatingFrames/);
  assert.match(cinemaHook, /ScrollTrigger/);
  assert.match(cinemaHook, /prefers-reduced-motion/);
  assert.match(provenance, /codrops\/ScrollTextMotion/);
  assert.match(provenance, /codrops\/RepeatingImageTransition/);
});

test("every travel day is a client-facing chapter with an accessible hover preview gallery", async () => {
  const [content, experience] = await Promise.all([
    readFile(new URL("../content/siteContent.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/journey/JourneyExperience.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(content, /离开城市，旅行开始了/);
  assert.match(content, /第一次看见真正的西北/);
  assert.match(content, /在敦煌，看壁画与沙漠相遇/);
  assert.match(content, /青海湖，比照片更辽阔/);
  assert.match(content, /带着一路的故事回家/);
  assert.match(content, /moments:/);
  assert.match(experience, /data-chapter-gallery/);
  assert.match(experience, /onPointerEnter/);
  assert.match(experience, /aria-pressed/);
  assert.doesNotMatch(experience, /沿途的这一刻/);
});
