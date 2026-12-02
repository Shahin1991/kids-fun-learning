import { expect, test } from "@playwright/test";

test("after one visit the app opens with no network", async ({ page, context }) => {
  await page.goto("/");
  // Wait until the service worker controls the page and has finished caching
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect.poll(async () => page.evaluate(() => caches.keys().then((k) => k.some((n) => n.startsWith("kids-hub-"))))).toBe(true);
  await page.waitForTimeout(3000);
  await context.setOffline(true);
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "Privacy", level: 1 })).toBeVisible();
});
