import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Playwright uses one localhost origin for Next development", async () => {
  const source = await readFile(new URL("../playwright.config.ts", import.meta.url), "utf8");

  assert.doesNotMatch(source, /127\.0\.0\.1/);
  assert.match(source, /baseURL:\s*"http:\/\/localhost:3000"/);
  assert.match(source, /url:\s*"http:\/\/localhost:3000\/experiments\/earth"/);
});
