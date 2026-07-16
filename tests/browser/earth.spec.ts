import { expect, test } from "@playwright/test";

test("renders the interactive Earth without console errors", async ({ page }) => {
  const errors: string[] = [];
  const failedAssets: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.url().includes("/textures/earth/") && !response.ok()) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto("/experiments/earth");
  await expect(page.getByRole("main", { name: "艺术化动态地球实验" })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("加载地球场景")).toBeHidden({ timeout: 30_000 });
  await expect(page.locator('[data-earth-ready="true"]')).toHaveCount(1);

  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  if (bounds) {
    await page.mouse.move(bounds.x + bounds.width * 0.65, bounds.y + bounds.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * 0.4, bounds.y + bounds.height * 0.55, {
      steps: 12,
    });
    await page.mouse.up();
    await page.waitForTimeout(3_200);
  }

  expect(failedAssets).toEqual([]);
  expect(errors).toEqual([]);
});

test("shows the static fallback when WebGL is forced off", async ({ page }) => {
  await page.goto("/experiments/earth?forceFallback=1");
  await expect(page.getByRole("region", { name: "静态地球备用画面" })).toBeVisible();
  await expect(page.getByText("当前设备无法开启实时地球，已显示静态画面。")).toBeVisible();
  await expect(page.locator('[data-earth-ready="true"]')).toHaveCount(1);
});
