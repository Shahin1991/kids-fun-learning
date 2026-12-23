import { expect, test, type Page } from "@playwright/test";

// A whole wash takes 15-30 s, and some tests do two
test.describe.configure({ timeout: 60_000 });

const car = (page: Page) => page.getByRole("img", { name: /to wash\. Rub it clean/ });
const sparkle = (page: Page) => page.getByRole("button", { name: "Tap the sparkle" });

/** The tyres touch down 202/240 of the way down a car's box: that point must be on the road or the floor, not on the sky or the wall. */
async function standsOnGround(page: Page, box: { y: number; height: number }) {
  const ground = (await page.locator("[data-ground]").boundingBox())!;
  const tyres = box.y + (box.height * 202) / 240;
  expect(tyres).toBeGreaterThan(ground.y + 4);
  expect(tyres).toBeLessThan(ground.y + ground.height);
}

/** The soaps are out: it is time to scrub */
const soaps = (page: Page) => page.getByRole("group", { name: "Soaps" });
const lever = (page: Page) => page.getByRole("button", { name: "Pull the lever" });

/** Rubs back and forth, lifting now and then, until the car is rinsed; then pulls the lever for the brushes and the dryer. */
async function wash(page: Page) {
  const b = (await car(page).boundingBox())!;
  await page.mouse.move(b.x + 20, b.y + b.height * 0.3);
  await page.mouse.down();
  for (let i = 0; i < 60 && !(await lever(page).count()); i++) {
    await page.mouse.move(i % 2 ? b.x + 20 : b.x + b.width - 20, b.y + b.height * (0.25 + 0.09 * (i % 6)), { steps: 10 });
    // The tool only changes when the finger lifts
    if (i % 3 === 2) {
      await page.mouse.up();
      await page.mouse.down();
    }
  }
  await page.mouse.up();
  await lever(page).dispatchEvent("pointerdown");
  await expect(sparkle(page)).toHaveCount(6, { timeout: 8000 });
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
  await expect(soaps(page)).toBeVisible();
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
  await choices.first().dispatchEvent("click");
  await expect(soaps(page)).toBeVisible();
  await page.waitForTimeout(1200);
  await wash(page);
  await shine(page);
  await page.getByRole("button", { name: /Beep beep/ }).dispatchEvent("click");
  await choices.first().dispatchEvent("click");
  await expect(soaps(page)).toBeVisible();

  // Past the first car's 14 s shine timer and the 8 s leave timer behind it
  await page.clock.runFor(12_000);
  await page.clock.runFor(12_000);
  await expect(soaps(page)).toBeVisible();
  await wash(page);
});

test("the whole car fits and stands on the ground, and the bay fills most of the screen", async ({ page }) => {
  for (const [width, height, share] of [[390, 844, 0.6], [844, 390, 0.4], [1024, 768, 0.6], [320, 568, 0.5]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/toddler/car-wash");
    const choices = page.getByRole("button", { name: /^Wash the / });
    await expect(choices).toHaveCount(3);
    for (let i = 0; i < 3; i++) await expect.poll(async () => (await choices.nth(i).boundingBox())!.x).toBeGreaterThanOrEqual(0);
    const boxes = await Promise.all([0, 1, 2].map(async (i) => (await choices.nth(i).boundingBox())!));
    for (const b of boxes) {
      expect(b.y + b.height).toBeLessThanOrEqual(height);
      await standsOnGround(page, b);
    }
    await choices.first().dispatchEvent("click");
    await expect(soaps(page)).toBeVisible();
    const c = (await car(page).boundingBox())!;
    expect(c.y).toBeGreaterThanOrEqual(0);
    expect(c.y + c.height).toBeLessThanOrEqual(height);
    await standsOnGround(page, c);
    const bay = (await car(page).locator("xpath=..").boundingBox())!;
    expect((bay.width * bay.height) / (width * height)).toBeGreaterThan(share);
  }
});

test("soap can be swapped, and a jump in the puddle makes the same car muddy again", async ({ page }) => {
  await page.goto("/toddler/car-wash");
  await page.getByRole("button", { name: /^Wash the / }).first().dispatchEvent("click");
  await expect(soaps(page)).toBeVisible();
  const pink = page.getByRole("button", { name: "Pink soap" });
  await pink.dispatchEvent("pointerdown");
  await expect(pink).toHaveAttribute("aria-pressed", "true");
  const label = (await car(page).getAttribute("aria-label"))!;
  await page.waitForTimeout(1200);
  await wash(page);
  await shine(page);
  await page.getByRole("button", { name: "Splash in the puddle" }).dispatchEvent("click");
  await expect(soaps(page)).toBeVisible();
  await expect(car(page)).toHaveAttribute("aria-label", label);
  // A new friend is hiding, and the car can be washed again
  await expect(page.getByRole("img", { name: /was hiding!/ })).toHaveCount(0);
  await wash(page);
});

test("the tool never changes under a rubbing finger, only when it lifts or rests", async ({ page }) => {
  await page.goto("/toddler/car-wash");
  await page.getByRole("button", { name: /^Wash the / }).first().dispatchEvent("click");
  await expect(soaps(page)).toBeVisible();
  await page.waitForTimeout(1200);
  const b = (await car(page).boundingBox())!;
  // Far more rubbing than a step needs, without letting go
  const rub = async () => {
    for (let i = 0; i < 14; i++) await page.mouse.move(i % 2 ? b.x + 20 : b.x + b.width - 20, b.y + b.height * (0.25 + 0.09 * (i % 6)), { steps: 10 });
  };
  await page.mouse.move(b.x + 20, b.y + b.height * 0.3);
  await page.mouse.down();
  await rub();
  await expect(soaps(page)).toBeVisible();
  await page.mouse.up();
  await expect(soaps(page)).toHaveCount(0);

  await page.mouse.down();
  await rub();
  await expect(lever(page)).toHaveCount(0);
  // Resting the finger is enough, so a palm on the screen can't hold the game up
  await expect(lever(page)).toBeVisible({ timeout: 5000 });
  await page.mouse.up();
});
