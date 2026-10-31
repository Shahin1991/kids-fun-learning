import { describe, expect, it } from "vitest";
import { relayConfigured, remoteAvailable } from "./RemoteSession";

describe("two-device play without a relay", () => {
  it("stays hidden when no relay address was set at build time", () => {
    expect(relayConfigured()).toBe(false);
    expect(remoteAvailable()).toBe(false);
  });
});
