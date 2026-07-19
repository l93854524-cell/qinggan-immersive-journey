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

test("missing media uses explicit workstations and the three-role type system", async ({ page }) => {
  await page.goto("/");

  const scenicWindows = page.getByTestId("scenic-window");
  await expect(scenicWindows).toHaveCount(5);
  await expect(page.locator('[data-media-workstation="intro-window"]')).toHaveCount(5);

  await page.getByRole("button", { name: "开始旅程" }).click();
  const dayOne = page.locator("#day-1");
  await expect(dayOne.getByTestId("hero-media-workstation")).toContainText("DAY 01 · 主画面");
  await expect(dayOne.getByTestId("hero-media-workstation")).toContainText("兰州抵达");

  const visualContract = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const title = getComputedStyle(document.querySelector("#day-1 h2")!);
    const marker = getComputedStyle(document.querySelector("#day-1 [data-day-marker]")!);
    const hero = getComputedStyle(document.querySelector("#day-1 [data-cinema-media]")!);
    return {
      bodyFont: body.fontFamily,
      titleFont: title.fontFamily,
      markerFont: marker.fontFamily,
      heroBackgroundImage: hero.backgroundImage,
    };
  });

  expect(visualContract.bodyFont).toContain("Source Han Sans SC");
  expect(visualContract.titleFont).toContain("Source Han Serif SC");
  expect(visualContract.markerFont).toContain("Barlow Condensed");
  expect(visualContract.heroBackgroundImage).toBe("none");
});

test("Embla photo rail previews, locks and supports arrow keys", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  const day = page.locator("#day-1");
  const rail = day.getByTestId("photo-rail");
  await expect(rail).toBeVisible();
  const items = rail.getByRole("button");
  await items.nth(1).hover();
  await expect(day).toHaveAttribute("data-selected-moment", "1");
  await day.locator("[data-cinema-copy]").hover();
  await expect(day).toHaveAttribute("data-selected-moment", "0");
  await items.nth(2).click();
  await expect(items.nth(2)).toHaveAttribute("aria-pressed", "true");
  await day.locator("[data-cinema-copy]").hover();
  await expect(day).toHaveAttribute("data-selected-moment", "2");
  await items.nth(2).press("ArrowRight");
  await expect(day).toHaveAttribute("data-selected-moment", "3");
});

test("six story frames contain the two continuous dual-day handoffs and split visual titles", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.locator("[data-cinema-frame]")).toHaveCount(6);
  await expect(page.locator("#day-3")).toHaveAttribute("data-dual-day", "true");
  await expect(page.locator("#day-3 #day-4")).toHaveCount(1);
  await expect(page.locator("#day-6")).toHaveAttribute("data-dual-day", "true");
  await expect(page.locator("#day-6 #day-7")).toHaveCount(1);
  await expect(page.locator("#day-1 [data-title-mask]")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#day-1 [data-title-mask] .char")).not.toHaveCount(0);
  await expect(page.locator("#day-1 h3")).toHaveText("离开城市，旅行开始了");
});
