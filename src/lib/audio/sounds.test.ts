import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ANIMALS } from "@/data/animals";

describe("animal recordings", () => {
  it("ships every recording an animal points to", () => {
    const missing = ANIMALS.flatMap((a) => (a.sound && !existsSync(join(process.cwd(), "public", a.sound)) ? [a.sound] : []));
    expect(missing).toEqual([]);
  });
});
