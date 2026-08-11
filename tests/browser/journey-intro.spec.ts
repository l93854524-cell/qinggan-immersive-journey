import { expect, test } from "@playwright/test";

test("first load exposes the canyon gateway without the retired journey layout", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "开始旅程" })).toHaveCount(0);
  await expect(page.locator("[data-canyon-gateway]")).toBeVisible();
  await expect(page.locator("[data-gateway-foreground]")).toBeVisible();
  await expect(page.locator("[data-gateway-backdrop]")).toBeVisible();
  await expect(page.getByText("山河", { exact: true })).toBeVisible();
  await expect(page.getByText("深处", { exact: true })).toBeVisible();
  await expect(page.getByTestId("day-one-heading")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "路线总览" })).toHaveCount(0);
});

test("the homepage keeps the gateway before the panorama and 425vh photo grid", async ({ page }) => {
  await page.goto("/");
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
  expect(layout.trackHeight / layout.viewportHeight).toBeCloseTo(6.65, 1);
  expect(layout.columns).toBe(3);
  expect(layout.ratio).toBeCloseTo(1, 1);
});

test("scrolling continues from the panorama into the expanding photo grid", async ({ page }) => {
  await page.goto("/");
  const positions = await page.locator("[data-intro-track]").evaluate((element) => {
    const gateway = document.querySelector<HTMLElement>("[data-canyon-gateway]")!;
    const main = document.querySelector<HTMLElement>("[data-sticky-main]")!;
    return {
      main: gateway.offsetHeight,
      mainDistance: main.offsetHeight - innerHeight,
      end: element.scrollHeight - innerHeight,
      viewport: innerHeight,
    };
  });

  await expect(page.getByTestId("sticky-grid-hero")).toHaveCount(0);

  await page.evaluate((y) => window.scrollTo(0, y), positions.main + positions.viewport * 0.45);
  await page.waitForTimeout(800);
  await expect(page.getByTestId("sticky-grid-title")).toBeVisible();

  await page.evaluate((y) => window.scrollTo(0, y), positions.main + positions.mainDistance * 0.68);
  await page.waitForTimeout(150);
  const zoomedScale = await page.locator("[data-sticky-grid]").evaluate((grid) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(grid).transform);
    return Math.hypot(matrix.a, matrix.b);
  });
  expect(zoomedScale).toBeGreaterThan(1.25);

  await page.evaluate((y) => window.scrollTo(0, y), positions.end * 0.96);
  await page.waitForTimeout(150);
  await expect(page.getByTestId("sticky-grid-description")).toBeVisible();
});

test("the title appears before any grid photos enter the second scene", async ({ page }) => {
  await page.goto("/");
  const { gatewayHeight, viewportHeight } = await page.locator("[data-canyon-gateway]").evaluate((gateway) => ({
    gatewayHeight: gateway.getBoundingClientRect().height,
    viewportHeight: innerHeight,
  }));

  await page.evaluate((y) => window.scrollTo(0, y), gatewayHeight - viewportHeight * 0.4);
  await page.waitForTimeout(300);

  const entrance = await page.evaluate(() => {
    const title = document.querySelector<HTMLElement>('[data-testid="sticky-grid-title"]')!;
    const visiblePhotos = [...document.querySelectorAll<HTMLElement>('[data-testid="sticky-grid-item"]')].filter((item) => {
      const rect = item.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
    });
    return { titleOpacity: Number(getComputedStyle(title).opacity), visiblePhotos: visiblePhotos.length };
  });

  expect(entrance.titleOpacity).toBeGreaterThan(0.2);
  expect(entrance.visiblePhotos).toBe(0);
});

test("the bottom column stays safely below the viewport while the panorama exits", async ({ page }) => {
  await page.setViewportSize({ width: 1996, height: 1128 });
  await page.goto("/");

  const transitionY = await page.locator("[data-sticky-main]").evaluate((main) =>
    main.getBoundingClientRect().top + scrollY - innerHeight * 0.72,
  );
  await page.evaluate((y) => scrollTo(0, y), transitionY);
  await page.waitForTimeout(300);

  const clearance = await page.getByTestId("sticky-grid-item").nth(1).evaluate((item) => {
    const rect = item.getBoundingClientRect();
    return {
      hiddenDepth: rect.top - innerHeight,
      itemHeight: rect.height,
    };
  });

  expect(clearance.hiddenDepth).toBeGreaterThan(clearance.itemHeight * 0.85);
});

test("the first photo edges remain subtle as the title settles", async ({ page }) => {
  await page.goto("/");
  const keyframe = await page.locator("[data-canyon-gateway]").evaluate((gateway) => ({
    y: gateway.getBoundingClientRect().height + innerHeight * 0.25,
  }));

  await page.evaluate((y) => scrollTo(0, y), keyframe.y);
  await page.waitForTimeout(300);

  const visibleRatios = await page.getByTestId("sticky-grid-item").evaluateAll((items) => items.map((item) => {
    const rect = item.getBoundingClientRect();
    const visibleHeight = Math.max(0, Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top));
    return visibleHeight / rect.height;
  }).filter((ratio) => ratio > 0));

  expect(visibleRatios.length).toBeGreaterThan(0);
  expect(Math.max(...visibleRatios)).toBeLessThan(0.25);
});

test("the title stays fixed above the photos while only the description pops in", async ({ page }) => {
  await page.goto("/");
  const positions = await page.locator("[data-sticky-main]").evaluate((main) => ({
    start: main.getBoundingClientRect().top + scrollY,
    end: document.documentElement.scrollHeight - innerHeight,
  }));

  await page.evaluate((y) => scrollTo(0, y), positions.start - 150);
  await page.waitForTimeout(500);
  const titleOnlyTop = await page.getByTestId("sticky-grid-title").evaluate((title) => title.getBoundingClientRect().top);

  await page.evaluate((y) => scrollTo(0, y), positions.end);
  await page.waitForTimeout(800);
  const finalState = await page.evaluate(() => {
    const title = document.querySelector<HTMLElement>('[data-testid="sticky-grid-title"]')!;
    const description = document.querySelector<HTMLElement>('[data-testid="sticky-grid-description"]')!;
    const content = title.parentElement!;
    const gallery = document.querySelector<HTMLElement>('[data-sticky-grid]')!.parentElement!;
    return {
      contentLayer: Number(getComputedStyle(content).zIndex),
      galleryLayer: Number(getComputedStyle(gallery).zIndex),
      titleTop: title.getBoundingClientRect().top,
      descriptionOpacity: Number(getComputedStyle(description).opacity),
    };
  });

  expect(finalState.contentLayer).toBeGreaterThan(finalState.galleryLayer);
  expect(Math.abs(finalState.titleTop - titleOnlyTop)).toBeLessThan(2);
  expect(finalState.descriptionOpacity).toBeGreaterThan(0.9);
});

test("mobile preserves the canyon opening and three-column photo grid", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-canyon-gateway]")).toBeVisible();
  await expect(page.getByText("山河", { exact: true })).toBeVisible();
  await expect(page.getByText("深处", { exact: true })).toBeVisible();
  await expect(page.getByTestId("sticky-grid-item")).toHaveCount(12);
});

test("reduced motion shows the panorama and keeps the photo grid accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-gateway-backdrop]")).toBeVisible();
  await expect(page.locator("[data-gateway-foreground]")).not.toBeVisible();
  await expect(page.getByTestId("sticky-grid-item")).toHaveCount(12);
  await expect(page.getByTestId("day-one-heading")).toHaveCount(0);
});

test("the twelve supplied photos remain the photo grid source", async ({ page }) => {
  await page.goto("/");
  const gridSources = await page.getByTestId("sticky-grid-item").evaluateAll((items) =>
    items.map((item) => item.querySelector("img")?.getAttribute("src")),
  );
  expect(gridSources).toEqual(Array.from({ length: 12 }, (_, index) => `/media/sticky-grid/${String(index + 1).padStart(2, "0")}.png`));
});

test("the Chinese opening copy keeps the original fonts with the requested colors", async ({ page }) => {
  await page.goto("/");

  const heroTitle = page.locator("[data-gateway-copy] h1");
  const gridTitle = page.getByTestId("sticky-grid-title");
  const gridDescription = page.getByTestId("sticky-grid-description");

  await expect(heroTitle).toHaveCSS("font-family", /Source Han Serif SC/);
  await expect(gridTitle).toHaveCSS("font-family", /Source Han Serif SC/);
  await expect(gridDescription).toHaveCSS("font-family", /Source Han Sans SC/);
  await expect(gridTitle).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(gridDescription).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(heroTitle).toHaveCSS("color", "rgb(243, 238, 228)");
});
