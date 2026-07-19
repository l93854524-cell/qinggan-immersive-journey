import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "开始旅程" }).click();
  await expect(page.getByTestId("day-one-heading")).toBeVisible();
});

test("route atlas opens with eight interactive day plates and returns to the selected day", async ({ page }) => {
  const routeButton = page.getByRole("button", { name: "路线总览" });
  await routeButton.click();
  const dialog = page.getByRole("dialog", { name: "八日路线图册" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId("route-atlas")).toBeVisible();
  await expect(dialog.getByText("路线坐标待确认")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "关闭" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.locator(":focus")).toHaveCount(1);
  const dayPlates = dialog.getByRole("button", { name: /DAY \d{2}/ });
  await expect(dayPlates).toHaveCount(8);
  await dayPlates.nth(3).hover();
  await expect(dialog.getByTestId("route-atlas")).toHaveAttribute("data-active-day", "4");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(routeButton).toBeFocused();

  await routeButton.click();
  await page.getByRole("dialog", { name: "八日路线图册" }).getByRole("button", { name: /DAY 04/ }).click();
  await expect(page.getByRole("dialog", { name: "八日路线图册" })).toBeHidden();
  await expect(page.locator("#day-4")).toBeInViewport();
});

test("journey frames keep a visible hover gallery instead of repeated cards", async ({ page }) => {
  const dayOne = page.locator("#day-1");
  await expect(dayOne.locator("[data-memory-rail]")).toBeVisible();
  await expect(dayOne.locator("[data-memory-rail] [data-photo-index]")).toHaveCount(4);
  await expect(dayOne.getByText("触碰画面，看看这一日的不同片段")).toBeVisible();
  await expect(dayOne.getByRole("button", { name: "查看：穿过云层" })).toHaveAttribute("aria-pressed", "false");
  await dayOne.getByRole("button", { name: "查看：穿过云层" }).hover();
  await expect(dayOne).toHaveAttribute("data-selected-moment", "1");
  await expect(dayOne.getByRole("button", { name: "查看：穿过云层" })).toHaveAttribute("aria-pressed", "false");
});

test("inquiry keeps earlier answers after closing and reopening", async ({ page }) => {
  await page.locator("#footprints").scrollIntoViewIfNeeded();
  const trigger = page.getByRole("button", { name: /获取私享封顶方案/ });
  await trigger.click();
  let dialog = page.getByRole("dialog", { name: "私享方案需求" });
  await dialog.getByText("2 人", { exact: true }).click();
  await dialog.getByRole("button", { name: "继续" }).click();
  await dialog.getByLabel("出发日期").fill("2026-09-20");
  await dialog.getByRole("button", { name: "继续" }).click();
  await dialog.getByRole("button", { name: "关闭" }).click();
  await trigger.click();
  dialog = page.getByRole("dialog", { name: "私享方案需求" });
  await dialog.getByLabel("手机号").fill("13800138000");
  await dialog.getByRole("button", { name: "上一步" }).click();
  await expect(dialog.getByLabel("出发日期")).toHaveValue("2026-09-20");
});

test("handbook phone prefills the private inquiry", async ({ page }) => {
  await page.locator("#footprints").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /领取完整八日路线手册/ }).click();
  const handbook = page.getByRole("dialog", { name: "领取八日路线手册" });
  await handbook.getByLabel("手机号").fill("13800138000");
  await handbook.getByRole("button", { name: "关闭" }).click();
  await page.getByRole("button", { name: /获取私享封顶方案/ }).click();
  const inquiry = page.getByRole("dialog", { name: "私享方案需求" });
  await inquiry.getByText("2 人", { exact: true }).click();
  await inquiry.getByRole("button", { name: "继续" }).click();
  await inquiry.getByLabel("出发日期").fill("2026-09-20");
  await inquiry.getByRole("button", { name: "继续" }).click();
  await expect(inquiry.getByLabel("手机号")).toHaveValue("13800138000");
});

test("inquiry captures people date and phone before showing receipt", async ({ page }) => {
  await page.locator("#footprints").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /获取私享封顶方案/ }).click();
  const dialog = page.getByRole("dialog", { name: "私享方案需求" });
  await dialog.getByText("2 人", { exact: true }).click();
  await dialog.getByRole("button", { name: "继续" }).click();
  await dialog.getByLabel("出发日期").fill("2026-09-20");
  await dialog.getByRole("button", { name: "继续" }).click();
  await dialog.getByLabel("手机号").fill("13800138000");
  await dialog.getByRole("button", { name: "提交需求" }).click();
  await expect(dialog.getByRole("heading", { name: "需求已收到" })).toBeVisible();
});

test("inquiry cannot advance with missing required information", async ({ page }) => {
  await page.locator("#footprints").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /获取私享封顶方案/ }).click();
  const dialog = page.getByRole("dialog", { name: "私享方案需求" });
  await expect(dialog.getByRole("button", { name: "继续" })).toBeDisabled();
  await dialog.getByText("2 人", { exact: true }).click();
  await expect(dialog.getByRole("button", { name: "继续" })).toBeEnabled();
});

test("memory film uses Embla, opens the real day album contract and restores focus", async ({ page }) => {
  await page.locator("#footprints").scrollIntoViewIfNeeded();
  const film = page.getByTestId("memory-film");
  await expect(film).toHaveAttribute("data-embla-memory", "true");
  await expect(film.getByRole("button", { name: /打开 Day/ })).toHaveCount(8);
  const dayFour = film.getByRole("button", { name: /打开 Day 04/ });
  await dayFour.click();
  const album = page.getByRole("dialog", { name: "Day 04 日内相册" });
  await expect(album).toBeVisible();
  await expect(album.locator('[data-media-workstation="memory-album"]')).toHaveCount(4);
  await album.getByRole("button", { name: "关闭相册" }).click();
  await expect(dayFour).toBeFocused();
});

test("route and service layers expose their adopted open-source motion contracts", async ({ page }) => {
  await page.getByRole("button", { name: "路线总览" }).click();
  await expect(page.getByTestId("route-atlas")).toHaveAttribute("data-open-source", "fullscreen-clip animejs embla");
  await page.keyboard.press("Escape");
  await page.locator("#footprints").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /了解沿途服务/ }).click();
  await expect(page.locator('[data-open-source="repeating-image-transition"]')).toBeVisible();
  await expect(page.locator('[data-media-workstation="service-evidence"]')).toBeVisible();
});

test("all six road actions are present and mapped to their required open-source implementations", async ({ page }) => {
  await expect(page.locator('[data-road-action="micro-route"]')).toHaveAttribute("data-open-source", "animejs");
  await expect(page.locator('[data-road-action="dashboard"]')).toHaveAttribute("data-open-source", "countupjs");
  await expect(page.locator('[data-road-action="road-window"]')).toHaveCount(3);
  await expect(page.locator('[data-road-action="road-window"]').first()).toHaveAttribute("data-open-source", "parallax-background");
  await expect(page.locator('[data-road-action="guide-note"]')).toHaveCount(6);
  await expect(page.locator('[data-road-action="guide-note"]').first()).toHaveAttribute("data-open-source", "onscroll-typography");
  await expect(page.locator('[data-road-action="cinematic-handoff"]')).toHaveCount(2);
  await expect(page.locator('[data-road-action="journey-retrospect"]')).toHaveAttribute("data-open-source", "embla repeating-image-transition fullscreen-clip");
  await expect(page.getByText(/1,284 KM|3,126 m/)).toHaveCount(0);
  await expect(page.getByText("行程数据确认中").first()).toBeVisible();
});
