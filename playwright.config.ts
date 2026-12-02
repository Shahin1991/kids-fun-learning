import { defineConfig, devices } from "@playwright/test";

// Tests run against the static export in out/ (run `npm run build` first).
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: "http://localhost:4173", serviceWorkers: "allow" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "tablet-landscape", use: { ...devices["iPad (gen 7) landscape"], defaultBrowserType: "chromium" } },
  ],
  webServer: { command: "npx serve out -l 4173 --no-clipboard", url: "http://localhost:4173", reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
