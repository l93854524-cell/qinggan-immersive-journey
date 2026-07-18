import { expect, test } from "@playwright/test";

test("one click expands five scenes and enters Day 1 muted", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "青甘大环线" })).toBeVisible();
  await expect(page.getByText("八天，走进真正的西北")).toBeVisible();
  await expect(page.getByTestId("scenic-window")).toHaveCount(5);

  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 4_000 });
  await expect(page.getByTestId("day-one-heading")).toBeFocused();
  await expect(page.locator("#day-1").getByText("触碰画面，看看这一日的不同片段")).toBeVisible();
});

test("mobile presents three visible scenic windows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator('[data-testid="scenic-window"]:visible')).toHaveCount(3);
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 3_000 });
});

test("reduced motion reaches Day 1 without the split sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 1_000 });
});
