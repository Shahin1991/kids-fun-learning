import { expect, test, type Page } from "@playwright/test";

const car = (page: Page) => page.getByRole("img", { name: /to wash\. Rub it clean/ });
const sparkle = (page: Page) => page.getByRole("button", { name: "Tap the sparkle" });

/** Rubs back and forth until the sparkles come out. */
async function wash(page: Page) {
  const b = (await car(page).boundingBox())!;
  await page.mouse.move(b.x + 20, b.y + b.height * 0.3);
  await page.mouse.down();
  for (let i = 0; i < 60 && !(await sparkle(page).count()); i++) {
    await page.mouse.move(i % 2 ? b.x + 20 : b.x + b.width - 20, b.y + b.height * (0.25 + 0.09 * (i % 6)), { steps: 10 });
  }
  await page.mouse.up();
}

/** Taps all six sparkles, however the car is moving. */
async function shine(page: Page) {
  for (let left = 6; left > 0; left--) {
    await expect(sparkle(page)).toHaveCount(left);
    await sparkle(page).first().dispatchEvent("pointerdown");
  }
}

test("pick a car, find the friend in the mud, wash it, and it drives off to the next pick", async ({ page }) => {
  await page.goto("/toddler/car-wash");
  const choices = page.getByRole("button", { name: /^Wash the / });
  await expect(choices).toHaveCount(3);
  const name = (await choices.nth(1).getAttribute("aria-label"))!.replace("Wash the ", "");
  await choices.nth(1).dispatchEvent("click"); // the cars never stop hopping, so Playwright would wait for ever
  await expect(car(page)).toHaveAttribute("aria-label", `A ${name} to wash. Rub it clean.`);
  await expect(page.getByLabel("scrub", { exact: true })).toHaveClass(/bg-kid-yellow/);
  await page.waitForTimeout(1800);

  await wash(page);
  await expect(page.getByRole("img", { name: /was hiding!/ })).toBeAttached();
  await shine(page);
  await page.getByRole("button", { name: /Beep beep/ }).dispatchEvent("click");

  // It really drives out of the bay
  const bay = (await car(page).boundingBox())!;
  await expect.poll(async () => (await car(page).boundingBox().catch(() => null))?.x ?? 0, { intervals: [50] }).toBeGreaterThan(bay.x + bay.width / 2);

  // The same car can be washed again
  await expect(choices).toHaveCount(3);
  await expect(page.getByRole("button", { name: `Wash the ${name}` })).toBeVisible();
});

test("a fast finish does not end the next car's wash", async ({ page }) => {
  await page.clock.install();
  await page.goto("/toddler/car-wash");
  const choices = page.getByRole("button", { name: /^Wash the / });
  const scrubbing = page.getByLabel("scrub", { exact: true });
  await choices.first().dispatchEvent("click");
  await expect(scrubbing).toHaveClass(/bg-kid-yellow/);
  await page.waitForTimeout(1200);
  await wash(page);
  await shine(page);
  await page.getByRole("button", { name: /Beep beep/ }).dispatchEvent("click");
  await choices.first().dispatchEvent("click");
  await expect(scrubbing).toHaveClass(/bg-kid-yellow/);

  // Past the first car's 14 s shine timer and the 8 s leave timer behind it
  await page.clock.runFor(12_000);
  await page.clock.runFor(12_000);
  await expect(scrubbing).toHaveClass(/bg-kid-yellow/);
  await wash(page);
  await expect(sparkle(page)).toHaveCount(6);
});
