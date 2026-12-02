import type { Page } from "@playwright/test";

/** First visit shows "How old are you?"; pick "Show everything" so the home screen is usable. */
export async function skipAgePicker(page: Page) {
  const all = page.getByRole("button", { name: "Show everything" });
  const shown = await all.waitFor({ state: "visible", timeout: 5000 }).then(() => true, () => false);
  if (shown) {
    await all.click();
    await page.getByRole("dialog", { name: "How old are you?" }).waitFor({ state: "detached" });
  }
}
