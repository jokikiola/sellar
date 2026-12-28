import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { isValidPaystackSignature, paidAmountMatchesOrder } from "../lib/paystack-verify";

const secret = "sk_test_sellar_webhook";
const body = JSON.stringify({
  event: "charge.success",
  data: { reference: "bk_test", amount: 350000 },
});

function sign(payload: string, key = secret) {
  return createHmac("sha512", key).update(payload).digest("hex");
}

describe("isValidPaystackSignature", () => {
  it("accepts a matching HMAC-SHA512 signature", () => {
    assert.equal(isValidPaystackSignature(body, sign(body), secret), true);
  });

  it("rejects a missing signature", () => {
    assert.equal(isValidPaystackSignature(body, "", secret), false);
  });

  it("rejects a missing secret", () => {
    assert.equal(isValidPaystackSignature(body, sign(body), ""), false);
  });

  it("rejects a signature made with a different secret", () => {
    assert.equal(isValidPaystackSignature(body, sign(body, "sk_other"), secret), false);
  });

  it("rejects a signature for a tampered body", () => {
    const tampered = JSON.stringify({
      event: "charge.success",
      data: { reference: "bk_test", amount: 100 },
    });
    assert.equal(isValidPaystackSignature(tampered, sign(body), secret), false);
  });

  it("rejects a signature of the wrong length", () => {
    assert.equal(isValidPaystackSignature(body, "abcd", secret), false);
  });
});

describe("paidAmountMatchesOrder", () => {
  it("accepts an exact kobo match", () => {
    assert.equal(paidAmountMatchesOrder(350000, 350000), true);
  });

  it("rejects an underpayment", () => {
    assert.equal(paidAmountMatchesOrder(100, 350000), false);
  });

  it("rejects an overpayment", () => {
    assert.equal(paidAmountMatchesOrder(350100, 350000), false);
  });

  it("rejects a missing amount", () => {
    assert.equal(paidAmountMatchesOrder(undefined, 350000), false);
  });

  it("rejects a non-integer amount", () => {
    assert.equal(paidAmountMatchesOrder(350000.5, 350000), false);
    assert.equal(paidAmountMatchesOrder("350000", 350000), false);
  });
});
