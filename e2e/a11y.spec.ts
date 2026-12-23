import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { skipAgePicker } from "./helpers";

// WCAG 2.x A and AA rules that axe can check automatically. Add routes here as they are cleaned up.
const PAGES = ["/", "/privacy", "/no-such-page", "/toddler/shapes", "/toddler/car-wash"];

for (const path of PAGES) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    // The age question is the first thing a new child sees, so check it, then the page behind it
    if (path === "/") {
      // The age buttons fade in one by one; axe mixes colours mid-fade, so let them settle first
      await page.getByRole("button", { name: "Show everything" }).waitFor();
      await page.waitForTimeout(1500);
      const ask = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(ask.violations.map((v) => `age question - ${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
      await skipAgePicker(page);
    }
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}
