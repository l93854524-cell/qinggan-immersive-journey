import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Next uses the current checkout as its worktree root", async () => {
  const source = await readFile(new URL("../next.config.ts", import.meta.url), "utf8");

  assert.match(source, /outputFileTracingRoot:\s*process\.cwd\(\)/);
  assert.match(source, /turbopack:\s*\{[\s\S]*root:\s*process\.cwd\(\)/);
});
