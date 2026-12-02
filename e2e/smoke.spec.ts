import { expect, test } from "@playwright/test";
import { skipAgePicker } from "./helpers";

test("home shows the games and the header controls", async ({ page }) => {
  await page.goto("/");
  await skipAgePicker(page);
  await expect(page.getByText("Kids Learning Hub").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /calm mode/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Parents/ })).toBeVisible();
});

test("a game page has its own title", async ({ page }) => {
  await page.goto("/toddler/shapes");
  await expect(page).toHaveTitle(/Shapes \| Kids Learning Hub/);
});

test("an unknown address shows the friendly 404 with a way home", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: /can't find that page/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to the fun/ })).toBeVisible();
});

test("the privacy page loads", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "Privacy", level: 1 })).toBeVisible();
});

test("calm mode turns on reduced motion", async ({ page }) => {
  await page.goto("/");
  await skipAgePicker(page);
  await page.getByRole("button", { name: "Turn calm mode on" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "true");
  await expect(page.getByRole("button", { name: "Turn calm mode off" })).toBeVisible();
});

test("first visit to the parent area asks to create a PIN, then unlocks", async ({ page }) => {
  await page.goto("/parent/unlock");
  await expect(page.getByText(/Choose a PIN/)).toBeVisible();
  for (const round of [0, 1]) {
    for (const k of ["1", "2", "3", "4"]) await page.getByRole("button", { name: k, exact: true }).click();
    await page.getByRole("button", { name: "Unlock" }).click();
    if (round === 0) await expect(page.getByText(/same PIN again/)).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Parent dashboard" })).toBeVisible();
});

test("the parent area shows the install card and the speed card", async ({ page }) => {
  await page.goto("/parent/unlock");
  for (const round of [0, 1]) {
    for (const k of ["1", "2", "3", "4"]) await page.getByRole("button", { name: k, exact: true }).click();
    await page.getByRole("button", { name: "Unlock" }).click();
    if (round === 0) await expect(page.getByText(/same PIN again/)).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Install the app" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "App speed on this device" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your data" })).toBeVisible();
});
