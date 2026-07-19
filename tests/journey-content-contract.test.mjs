import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("../content/siteContent.ts", import.meta.url), "utf8");

test("content source models six stories, eight coordinates, media contracts and conditional wording", () => {
  assert.match(source, /export const storyBlocks = \[/);
  assert.equal((source.match(/storyBlock: "/g) ?? []).length, 8);
  assert.match(source, /storyBlock: "time-deepens"[\s\S]*day: 3/);
  assert.match(source, /storyBlock: "time-deepens"[\s\S]*day: 4/);
  assert.match(source, /storyBlock: "slow-down"[\s\S]*day: 6/);
  assert.match(source, /storyBlock: "slow-down"[\s\S]*day: 7/);
  assert.match(source, /莫高窟或西千佛洞/);
  assert.match(source, /以实际预约、开放和行程确认为准/);
  assert.match(source, /credits:/);
  assert.match(source, /anchors:/);
  assert.match(source, /serviceEvidence:/);
});
