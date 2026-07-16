import { expect, test } from "@playwright/test";

test("completes the opening without requiring a city", async ({ page }) => {
  await page.goto("/?forceFallback=1");
  await expect(page.getByRole("main", { name: "青甘沉浸式旅程首页" })).toBeVisible();
  await page.getByRole("button", { name: "开始旅程" }).click();
  await page.getByRole("button", { name: "保持静音" }).click();
  await page.getByRole("button", { name: "直接出发" }).click();
  await expect(page.getByRole("region", { name: "静态地球备用画面" })).toBeVisible();
  await expect(page.getByRole("region", { name: "第一天：抵达兰州" })).toBeVisible({
    timeout: 8_000,
  });
  await expect(page.getByRole("button", { name: "进入" })).toHaveCount(0);
});

test("persists explicit sound preference and accepts a city", async ({ page }) => {
  await page.goto("/?forceFallback=1");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await page.getByRole("button", { name: "开启声音" }).click();
  await page.getByLabel("出发城市").fill("上海");
  await page.getByRole("button", { name: "生成我的启程" }).click();
  await expect(page.getByText("从上海出发")).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("qinggan:sound-enabled")))
    .toBe("true");
});

test("keeps prototype controls out of the production homepage", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "开始旅程" })).toBeVisible();
  await expect(page.getByText("Earth Prototype")).toHaveCount(0);

  await page.goto("/experiments/earth");
  await expect(page.getByRole("main", { name: "艺术化动态地球实验" })).toBeVisible();
});
