import { createHmac, timingSafeEqual } from "node:crypto";

export function isValidPaystackSignature(
  rawBody: string,
  signature: string,
  secret = process.env.PAYSTACK_SECRET_KEY,
) {
  if (!secret || !signature) return false;

  const digest = createHmac("sha512", secret).update(rawBody).digest("hex");
  const left = Buffer.from(signature);
  const right = Buffer.from(digest);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function paidAmountMatchesOrder(paidAmount: unknown, orderAmountKobo: number) {
  return (
    typeof paidAmount === "number" &&
    Number.isInteger(paidAmount) &&
    Number.isInteger(orderAmountKobo) &&
    paidAmount === orderAmountKobo
  );
}
