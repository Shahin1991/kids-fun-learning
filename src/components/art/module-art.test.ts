import { describe, expect, it } from "vitest";
import { MODULES } from "@/data/modules";
import { MODULE_ART } from "./module-art";

describe("module icons", () => {
  it("every module has a drawn icon", () => {
    expect(MODULES.filter((m) => !MODULE_ART[m.id]).map((m) => m.id)).toEqual([]);
  });

  it("no drawn icon is left over for a module that no longer exists", () => {
    const ids = new Set(MODULES.map((m) => m.id));
    expect(Object.keys(MODULE_ART).filter((id) => !ids.has(id))).toEqual([]);
  });
});
