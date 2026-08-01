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
  await expect(page.getByTestId("scenic-window")).toHaveCount(5);

  await page.getByRole("button", { name: "开始旅程" }).click();
  await page.waitForTimeout(4_000);
  await expect(page.getByTestId("day-one-heading")).not.toBeVisible();
  await expect(page.locator('[data-intro-state="transitioning"]')).toBeVisible();

  const windows = page.getByTestId("scenic-window");
  await expect(windows).toHaveCount(5);
  await expect(windows.nth(0)).toHaveAttribute("data-reveal-direction", "top");
  await expect(windows.nth(1)).toHaveAttribute("data-reveal-direction", "bottom");
  await expect(windows.nth(2)).toHaveAttribute("data-reveal-direction", "top");
  await expect(windows.nth(3)).toHaveAttribute("data-reveal-direction", "bottom");
  await expect(windows.nth(4)).toHaveAttribute("data-reveal-direction", "top");
  await expect(page.locator("[data-intro-transition-title]")).toHaveCount(0);

  const entryOffsets = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[data-testid="scenic-window"]')).map((window) => window.getBoundingClientRect().top));
  expect(entryOffsets[0]).toBeLessThan(-100);
  expect(entryOffsets[1]).toBeGreaterThan(100);
  expect(entryOffsets[2]).toBeLessThan(-100);
  expect(entryOffsets[3]).toBeGreaterThan(100);
  expect(entryOffsets[4]).toBeLessThan(-100);

  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>("[data-intro-track]")!.scrollHeight));
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 4_000 });
  await expect(page.locator("#day-1").getByText("触碰画面，看看这一日的不同片段")).toBeVisible();
});

test("the five covers interweave before the center image opens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();

  const track = page.locator("[data-intro-track]");
  const scrollDistance = await track.evaluate((element) => element.scrollHeight - window.innerHeight);
  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.24);
  await page.waitForTimeout(150);

  const interwovenState = await page.getByTestId("scenic-window").evaluateAll((windows) =>
    windows.map((window) => {
      const rect = window.getBoundingClientRect();
      return { top: rect.top, opacity: Number(getComputedStyle(window).opacity) };
    }),
  );
  expect(interwovenState.some(({ top }) => top < -40)).toBe(true);
  expect(interwovenState.some(({ top }) => top > 40)).toBe(true);
  expect(interwovenState.some(({ top }) => Math.abs(top) < 10)).toBe(true);

  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.7);
  await page.waitForTimeout(150);
  const openingState = await page.getByTestId("scenic-window").evaluateAll((windows) =>
    windows.map((window) => {
      const rect = window.getBoundingClientRect();
      const style = getComputedStyle(window);
      const transform = new DOMMatrixReadOnly(style.transform);
      return {
        left: rect.left,
        width: rect.width,
        opacity: Number(style.opacity),
        scaleX: Math.hypot(transform.a, transform.b),
        scaleY: Math.hypot(transform.c, transform.d),
      };
    }),
  );
  expect(openingState[2].width).toBeGreaterThan(openingState[1].width);
  expect(openingState[0].left).toBeLessThan(0);
  expect(openingState[4].left + openingState[4].width).toBeGreaterThan(page.viewportSize()!.width * 0.9);
  [0, 1, 3, 4].forEach((index) => {
    expect(openingState[index].opacity).toBeGreaterThan(0.98);
    expect(openingState[index].scaleX).toBeCloseTo(1, 3);
    expect(openingState[index].scaleY).toBeCloseTo(1, 3);
  });
});

test("the first gentle downward scroll immediately reveals a cover edge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();

  const scrollDistance = await page.locator("[data-intro-track]").evaluate(
    (element) => element.scrollHeight - window.innerHeight,
  );
  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.03);
  await page.waitForTimeout(150);

  const visibleSlices = await page.getByTestId("scenic-window").evaluateAll((windows) =>
    windows.map((window) => {
      const rect = window.getBoundingClientRect();
      const visibleHeight = Math.max(0, Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top));
      return visibleHeight * Number(getComputedStyle(window).opacity);
    }),
  );
  expect(Math.max(...visibleSlices)).toBeGreaterThan(40);
});

test("all five covers form complete vertical strips before Day 1 opens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();

  const scrollDistance = await page.locator("[data-intro-track]").evaluate(
    (element) => element.scrollHeight - window.innerHeight,
  );
  await page.evaluate((y) => window.scrollTo(0, y), scrollDistance * 0.36);
  await page.waitForTimeout(150);

  const layout = await page.getByTestId("scenic-window").evaluateAll((windows) => ({
    background: getComputedStyle(document.querySelector<HTMLElement>("[data-intro-track]")!).backgroundColor,
    viewportWidth: innerWidth,
    viewportHeight: innerHeight,
    windows: windows.map((window) => {
      const rect = window.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right };
    }),
  }));

  expect(layout.background).toBe("rgb(250, 250, 250)");
  layout.windows.forEach((window) => {
    expect(window.top).toBeGreaterThan(-5);
    expect(window.top).toBeLessThan(5);
    expect(window.bottom).toBeGreaterThan(layout.viewportHeight - 5);
    expect(window.bottom).toBeLessThan(layout.viewportHeight + 5);
  });
  expect(layout.windows[0].left).toBeCloseTo(0, 0);
  expect(layout.windows[4].right).toBeCloseTo(layout.viewportWidth, 0);
});

test("mobile presents three visible scenic windows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator('[data-testid="scenic-window"]:visible')).toHaveCount(3);
  await page.getByRole("button", { name: "开始旅程" }).click();
  await scrollIntroToDayOne(page);
});

test("reduced motion reaches Day 1 without the split sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible({ timeout: 1_000 });
});

test("five cover photos feed the intro and the center photo continues into Day 1", async ({ page }) => {
  await page.goto("/");

  const scenicWindows = page.getByTestId("scenic-window");
  await expect(scenicWindows).toHaveCount(5);
  await expect(page.locator('[data-media-workstation="intro-window"]')).toHaveCount(0);
  await expect(scenicWindows.nth(0)).toHaveAttribute("style", /01-grassland\.png/);
  await expect(scenicWindows.nth(1)).toHaveAttribute("style", /02-desert\.png/);
  await expect(scenicWindows.nth(2)).toHaveAttribute("style", /03-lanzhou-bridge\.png/);
  await expect(scenicWindows.nth(3)).toHaveAttribute("style", /04-emerald-lake\.png/);
  await expect(scenicWindows.nth(4)).toHaveAttribute("style", /05-lakeside\.png/);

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
