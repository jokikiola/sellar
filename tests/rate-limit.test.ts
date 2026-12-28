import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { takeRateLimitSlot } from "../lib/rate-limit-store";

describe("takeRateLimitSlot", () => {
  it("allows requests up to the limit, then blocks", () => {
    const store = new Map<string, number[]>();
    const now = 1_000_000;

    assert.equal(takeRateLimitSlot(store, "sign-in:1.1.1.1", 2, 60_000, now), true);
    assert.equal(takeRateLimitSlot(store, "sign-in:1.1.1.1", 2, 60_000, now + 1), true);
    assert.equal(takeRateLimitSlot(store, "sign-in:1.1.1.1", 2, 60_000, now + 2), false);
  });

  it("lets the window expire so a later request is allowed", () => {
    const store = new Map<string, number[]>();
    const now = 1_000_000;

    assert.equal(takeRateLimitSlot(store, "enquiry:1.1.1.1", 1, 1_000, now), true);
    assert.equal(takeRateLimitSlot(store, "enquiry:1.1.1.1", 1, 1_000, now + 500), false);
    assert.equal(takeRateLimitSlot(store, "enquiry:1.1.1.1", 1, 1_000, now + 1_001), true);
  });

  it("keeps separate counts per key", () => {
    const store = new Map<string, number[]>();
    const now = 1_000_000;

    assert.equal(takeRateLimitSlot(store, "sign-in:1.1.1.1", 1, 60_000, now), true);
    assert.equal(takeRateLimitSlot(store, "sign-in:2.2.2.2", 1, 60_000, now), true);
    assert.equal(takeRateLimitSlot(store, "sign-in:1.1.1.1", 1, 60_000, now + 1), false);
  });
});
