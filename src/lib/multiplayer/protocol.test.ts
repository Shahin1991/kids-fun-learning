import { describe, expect, it } from "vitest";
import { rng } from "@/lib/random";
import { addMove, emptyLog, nextRound, receive, startMsg, type GameLog, type PeerMsg } from "./protocol";
import { codeToSlug, isInviteSlug, makeCode, makeInviteSlug, slugToCode, spokenCode, validSlug } from "./room-code";

type Log = GameLog<number, string>;

describe("room codes", () => {
  it("round-trips through the relay address and reads aloud", () => {
    const r = rng(7);
    for (let k = 0; k < 50; k++) {
      const code = makeCode(r);
      expect(slugToCode(codeToSlug(code))).toEqual(code);
    }
    expect(spokenCode([0, 2, 4, 6])).toBe("dog, apple, car, star");
    expect(slugToCode("abcz")).toBeNull();
    expect(slugToCode("abc")).toBeNull();
  });

  it("makes invite rooms that can't be guessed or confused with pictures", () => {
    const slugs = new Set(Array.from({ length: 200 }, makeInviteSlug));
    expect(slugs.size).toBe(200);
    for (const s of slugs) {
      expect(isInviteSlug(s)).toBe(true);
      expect(s).not.toMatch(/[lo01]/);
      expect(slugToCode(s)).toBeNull();
    }
    expect(validSlug("abcl")).toBe(true);
    expect(validSlug("k3x9mpq2zr")).toBe(true);
    expect(validSlug("abc")).toBe(false);
    expect(validSlug("K3X9MPQ2ZR")).toBe(false);
    expect(validSlug("../../room")).toBe(false);
  });
});

describe("move log", () => {
  it("keeps host and guest in step, and the other player starts each new round", () => {
    let host: Log = nextRound(emptyLog(), "cfg", rng(1));
    let guest: Log = emptyLog();
    expect(host.round!.first).toBe(0);
    const got = receive(guest, startMsg(host)!);
    guest = got.log;
    expect(got.reset?.round.seed).toBe(host.round!.seed);

    const m1 = addMove(host, 0, 4);
    host = m1.log;
    const r1 = receive(guest, m1.msg!);
    guest = r1.log;
    expect(r1.apply).toEqual([{ by: 0, move: 4 }]);

    const m2 = addMove(guest, 1, 8);
    guest = m2.log;
    host = receive(host, m2.msg!).log;
    expect(host.moves).toEqual(guest.moves);

    // A repeated message is ignored
    expect(receive(host, m2.msg!).apply).toBeUndefined();

    const again = nextRound(host, "cfg", rng(2));
    expect(again.round!.n).toBe(2);
    expect(again.round!.first).toBe(1);
    expect(again.moves).toEqual([]);
  });

  it("asks for the whole game when a move goes missing, then catches up", () => {
    let host: Log = nextRound(emptyLog(), "cfg", rng(3));
    let guest: Log = receive(emptyLog<number, string>(), startMsg(host)!).log;
    const msgs: PeerMsg<number, string>[] = [];
    for (const m of [1, 2, 3]) {
      const a = addMove(host, 0, m);
      host = a.log;
      msgs.push(a.msg!);
    }
    // The guest only hears the last one
    expect(receive(guest, msgs[2]).resync).toBe(true);
    const caught = receive(guest, startMsg(host)!);
    expect(caught.apply?.map((p) => p.move)).toEqual([1, 2, 3]);
    guest = caught.log;
    expect(guest.moves).toEqual(host.moves);
  });

  it("after a reconnect, the host takes moves it missed but never the guest's old round", () => {
    let host: Log = nextRound(emptyLog(), "cfg", rng(6));
    let guest: Log = receive(emptyLog<number, string>(), startMsg(host)!).log;
    guest = addMove(guest, 1, 7).log; // the host never heard this one
    const back = receive(host, startMsg(guest)!, true);
    expect(back.apply).toEqual([{ by: 1, move: 7 }]);
    host = back.log;
    const stale = receive(nextRound(host, "cfg", rng(8)), startMsg(guest)!, true);
    expect(stale.reset).toBeUndefined();
    expect(stale.apply).toBeUndefined();
  });

  it("ignores a move from an old round", () => {
    let host: Log = nextRound(emptyLog(), "cfg", rng(4));
    const old = addMove(host, 0, 5).msg!;
    host = nextRound(host, "cfg", rng(5));
    expect(receive(host, old).apply).toBeUndefined();
  });
});
