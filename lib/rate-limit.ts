import { headers } from "next/headers";
import { takeRateLimitSlot } from "@/lib/rate-limit-store";

const hits = new Map<string, number[]>();

export const rateLimited = { error: "Too many attempts. Try again in a few minutes." };

async function clientIp() {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headerStore.get("x-real-ip")?.trim();
  return forwarded || realIp || "unknown";
}

export async function allowRequest(scope: string, max: number, windowMs: number) {
  const key = `${scope}:${await clientIp()}`;
  return takeRateLimitSlot(hits, key, max, windowMs);
}
