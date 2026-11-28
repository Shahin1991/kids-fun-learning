import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Runs public/sw.js against stand-in caches and network. */
function worker(version: string, stores: Map<string, Map<string, unknown>>, network: () => Promise<unknown>) {
  const handlers: Record<string, (e: unknown) => void> = {};
  const self = { location: { origin: "https://app.test" }, clients: { claim() {} }, addEventListener: (n: string, fn: (e: unknown) => void) => (handlers[n] = fn) };
  const open = (name: string) => stores.get(name) ?? stores.set(name, new Map()).get(name)!;
  const caches = {
    open: async (name: string) => ({ put: async (req: { url: string }, res: unknown) => void open(name).set(req.url, res), add: async () => {} }),
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (req: { url: string }) => [...stores.values()].map((s) => s.get(req.url)).find(Boolean),
  };
  const source = readFileSync("public/sw.js", "utf8").replace("__BUILD_ID__", version).replace("__PRECACHE__", "[]");
  new Function("self", "caches", "fetch", source)(self, caches, network);
  const send = async (name: string, event: object = {}) => {
    let result: Promise<unknown> | undefined;
    handlers[name]({ ...event, waitUntil: (p: Promise<unknown>) => (result = p), respondWith: (p: Promise<unknown>) => (result = p) });
    return result;
  };
  return send;
}

const clip = { method: "GET", mode: "cors", url: "https://app.test/voice/80/abc.mp3" };
const response = (status: number) => ({ status, clone: () => ({ status }) });
const settle = () => new Promise((r) => setTimeout(r, 0));

describe("service worker voice clips", () => {
  it("keeps a played clip through an app update, then serves it offline", async () => {
    const stores = new Map<string, Map<string, unknown>>();
    await worker("one", stores, async () => response(200))("fetch", { request: clip });
    await settle();
    const next = worker("two", stores, async () => Promise.reject(new Error("offline")));
    await next("activate");
    expect(await next("fetch", { request: clip })).toEqual({ status: 200 });
  });

  it("does not save a missing clip", async () => {
    const stores = new Map<string, Map<string, unknown>>();
    await worker("one", stores, async () => response(404))("fetch", { request: clip });
    await settle();
    expect([...stores.values()].flatMap((s) => [...s.keys()])).toEqual([]);
  });
});
