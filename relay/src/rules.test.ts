import { describe, expect, it } from "vitest";
import { decideJoin, originAllowed, validRoom } from "./rules";

describe("relay join rules", () => {
  it("lets one host and one guest in", () => {
    expect(decideJoin([], "host", "h1", false)).toEqual({ ok: true, replace: [] });
    expect(decideJoin([{ role: "host", id: "h1" }], "guest", "g1", false)).toEqual({ ok: true, replace: [] });
  });

  it("turns away a second host, a third device and a guest with no host", () => {
    expect(decideJoin([{ role: "host", id: "h1" }], "host", "h2", false)).toEqual({ ok: false, reason: "taken" });
    expect(decideJoin([{ role: "host", id: "h1" }, { role: "guest", id: "g1" }], "guest", "g2", false)).toEqual({ ok: false, reason: "full" });
    expect(decideJoin([], "guest", "g1", false)).toEqual({ ok: false, reason: "nohost" });
  });

  it("lets a device come back, replacing its old socket", () => {
    expect(decideJoin([{ role: "host", id: "h1" }, { role: "guest", id: "g1" }], "guest", "g1", true)).toEqual({ ok: true, replace: ["g1"] });
    expect(decideJoin([{ role: "guest", id: "g1" }], "host", "h1", true)).toEqual({ ok: true, replace: [] });
    expect(decideJoin([], "guest", "g1", true)).toEqual({ ok: true, replace: [] });
  });

  it("checks room names and origins", () => {
    expect(validRoom("tic-tac-toe", "abcl")).toBe(true);
    expect(validRoom("tic-tac-toe", "abcm")).toBe(false);
    expect(validRoom("tic-tac-toe", "k3x9mpq2zr")).toBe(true);
    expect(validRoom("tic-tac-toe", "k3x9mpq2z")).toBe(false);
    expect(validRoom("tic-tac-toe", "K3X9MPQ2ZR")).toBe(false);
    expect(validRoom("../x", "abcd")).toBe(false);
    expect(originAllowed("http://localhost:3000", [])).toBe(true);
    expect(originAllowed("https://kids.example.com", ["https://kids.example.com"])).toBe(true);
    expect(originAllowed("https://evil.example.com", ["https://kids.example.com"])).toBe(false);
    expect(originAllowed(null, [])).toBe(false);
  });
});
