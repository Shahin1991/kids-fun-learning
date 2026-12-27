import { test } from "@playwright/test";
import { ANIMALS } from "../src/data/animals";
import { placeAnimals } from "../src/lib/animals-meadow/layout";
import clipManifest from "../src/lib/audio/clip-manifest.json" with { type: "json" };

test("a tap on a real animal in the meadow plays its call and says its name", async ({ page }) => {
  const photos = Promise.all(ANIMALS.map((a) => page.waitForResponse((r) => r.url().endsWith(`/art/photos/${a.id}.webp`) && r.ok())));
  await page.goto("/toddler/animals");
  await photos;
  const { width, height } = page.viewportSize()!;
  const i = ANIMALS.findIndex((a) => a.id === "cow");
  const spot = placeAnimals(ANIMALS.length, width, height)[i];
  const call = page.waitForResponse((r) => r.url().endsWith("/sounds/animals/cow.m4a") && r.ok());
  const name = page.waitForResponse((r) => r.url().endsWith(`/voice/80/${(clipManifest.clips as Record<string, string>)["Cow."]}.mp3`) && r.ok());
  await page.mouse.click(spot.x, spot.y - spot.h / 2);
  await call;
  await name;
});
