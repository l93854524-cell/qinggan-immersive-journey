import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function scrollIntroToDayOne(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>("[data-intro-track]")!.scrollHeight));
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 4_000 });
}

test("one click hands control to scroll before entering Day 1", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "青甘大环线" })).toBeVisible();
  await expect(page.getByText("八天，走进真正的西北")).toBeVisible();
  await expect(page.getByTestId("sticky-grid-item")).toHaveCount(12);

  await page.getByRole("button", { name: "开始旅程" }).click();
  await page.waitForTimeout(4_000);
  await expect(page.getByTestId("day-one-heading")).not.toBeVisible();
  await expect(page.locator('[data-intro-state="transitioning"]')).toBeVisible();

  await expect(page.getByTestId("scenic-window")).toHaveCount(0);

  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>("[data-intro-track]")!.scrollHeight));
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 4_000 });
  await expect(page.locator("#day-1").getByText("触碰画面，看看这一日的不同片段")).toBeVisible();
});

test("the upstream structure keeps a 100vh hero before the 425vh sticky grid", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();

  await expect(page.getByTestId("sticky-grid-item")).toHaveCount(12);
  await expect(page.getByTestId("sticky-grid-title")).toHaveText("青甘大环线");
  await expect(page.getByTestId("sticky-grid-description")).toHaveText("世界远比想象中辽阔，而旅程才刚刚开始。");

  const layout = await page.locator("[data-intro-track]").evaluate((track) => {
    const item = document.querySelector<HTMLElement>('[data-testid="sticky-grid-item"]')!;
    const rect = item.getBoundingClientRect();
    return {
      trackHeight: track.getBoundingClientRect().height,
      viewportHeight: innerHeight,
      columns: getComputedStyle(document.querySelector<HTMLElement>("[data-sticky-grid]")!).gridTemplateColumns.split(" ").length,
      ratio: rect.width / rect.height,
    };
  });
  expect(layout.trackHeight / layout.viewportHeight).toBeCloseTo(5.25, 1);
  expect(layout.columns).toBe(3);
  expect(layout.ratio).toBeCloseTo(1, 1);
});

test("the upstream story orders the hero then title then expanding photo grid", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();

  const scrollDistance = await page.locator("[data-intro-track]").evaluate(
    (element) => element.scrollHeight - window.innerHeight,
  );
  await expect(page.getByTestId("sticky-grid-hero")).toBeVisible();
  await expect(page.getByTestId("sticky-grid-title")).not.toBeVisible();
  const heroOwnsInitialViewport = await page.evaluate(() => [
    [innerWidth * 0.2, innerHeight * 0.2],
    [innerWidth * 0.5, innerHeight * 0.5],
    [innerWidth * 0.8, innerHeight * 0.8],
  ].every(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-testid="sticky-grid-hero"]')));
  expect(heroOwnsInitialViewport).toBe(true);

  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.13);
  await page.waitForTimeout(800);
  await expect(page.getByTestId("sticky-grid-title")).toBeVisible();
  await expect(page.getByTestId("sticky-grid-description")).not.toBeVisible();
  const titleStageScale = await page.locator("[data-sticky-grid]").evaluate((grid) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(grid).transform);
    return Math.hypot(matrix.a, matrix.b);
  });
  expect(titleStageScale).toBeCloseTo(1, 2);

  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.68);
  await page.waitForTimeout(150);
  const zoomedScale = await page.locator("[data-sticky-grid]").evaluate((grid) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(grid).transform);
    return Math.hypot(matrix.a, matrix.b);
  });
  expect(zoomedScale).toBeGreaterThan(1.25);

  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.96);
  await page.waitForTimeout(150);
  await expect(page.getByTestId("sticky-grid-title")).toBeVisible();
  await expect(page.getByTestId("sticky-grid-description")).toBeVisible();

  await page.evaluate((y) => window.scrollTo(0, y), 0);
  await page.waitForTimeout(800);
  const reversedScale = await page.locator("[data-sticky-grid]").evaluate((grid) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(grid).transform);
    return Math.hypot(matrix.a, matrix.b);
  });
  expect(reversedScale).toBeLessThan(1.05);
  await expect(page.getByTestId("sticky-grid-hero")).toBeVisible();
  await expect(page.getByTestId("sticky-grid-title")).not.toBeVisible();
  await expect(page.getByTestId("sticky-grid-description")).not.toBeVisible();
});

test("mobile preserves the three-column sticky grid", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByTestId("sticky-grid-item")).toHaveCount(12);
  await page.getByRole("button", { name: "开始旅程" }).click();
  await scrollIntroToDayOne(page);
});

test("reduced motion reaches Day 1 without the split sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 1_000 });
});

test("the twelve supplied photos feed the sticky grid and Day 1 keeps its hero", async ({ page }) => {
  await page.goto("/");

  const gridSources = await page.getByTestId("sticky-grid-item").evaluateAll((items) =>
    items.map((item) => item.querySelector("img")?.getAttribute("src")),
  );
  expect(gridSources).toEqual(Array.from({ length: 12 }, (_, index) => `/media/sticky-grid/${String(index + 1).padStart(2, "0")}.png`));

  await page.getByRole("button", { name: "开始旅程" }).click();
  const dayOne = page.locator("#day-1");
  await scrollIntroToDayOne(page);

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
  expect(visualContract.heroBackgroundImage).toContain("03-lanzhou-bridge.png");
});

test("Embla photo rail previews, locks and supports arrow keys", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await scrollIntroToDayOne(page);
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
