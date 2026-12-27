import { expect, test } from "@playwright/test";
import clipManifest from "../src/lib/audio/clip-manifest.json" with { type: "json" };

test("the ABC Book shows photos that play on a tap and still turn on a swipe", async ({ page }) => {
  await page.goto("/early-learning/books");
  await page.getByRole("button", { name: "Open ABC Book" }).click();
  const next = page.getByRole("button", { name: "Next page" });
  // Read by the pre-made voice (at its slower speed), not the device's
  const line = page.waitForResponse((r) => r.url().endsWith(`/voice/80/${clipManifest.clips["A is for Apple!"]}.mp3`) && r.ok());
  await next.click();
  await line;
  const apple = page.getByRole("button", { name: "A is for Apple. Tap to play" });
  await expect(apple).toBeVisible();
  await expect.poll(() => apple.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await page.waitForTimeout(1200); // the page has finished turning

  // A tap plays the photo and stays on the page
  const box = (await apple.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.click(x, y);
  await expect(apple.getByText("⭐").first()).toBeAttached();
  await expect(page.getByText("Page 1 / 27")).toBeVisible();

  // The keyboard plays it once too
  await apple.press("Enter");
  await expect(page.getByText("Page 1 / 27")).toBeVisible();

  // A swipe that starts on the photo turns the page
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 200, y, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("Page 2 / 27")).toBeVisible();
  await expect(page.getByRole("button", { name: "B is for Ball. Tap to play" })).toBeVisible();
});

test("Animal Friends shows cut-out animals on a plain page, and a tap plays one", async ({ page }) => {
  await page.goto("/early-learning/books");
  await page.getByRole("button", { name: "Open Animal Friends" }).click();
  await page.getByRole("button", { name: "Next page" }).click();
  const dog = page.getByRole("button", { name: "Dog. Tap to play" });
  await expect(dog).toBeVisible();
  await expect.poll(() => dog.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await page.waitForTimeout(1200); // the page has finished turning
  await dog.click();
  await expect(dog.getByText("⭐").first()).toBeAttached();
  await expect(page.getByText("Page 1 / 11")).toBeVisible();
});
