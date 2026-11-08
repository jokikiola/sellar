import "server-only";
import { headers } from "next/headers";

function isLoopback(host: string) {
  const name = host.replace(/^\[|\]$/g, "").split(":")[0]?.toLowerCase();
  return name === "localhost" || name === "127.0.0.1" || name === "::1";
}

export async function getSiteOrigin() {
  const runtime = process.env.SITE_URL?.trim();
  if (runtime) return runtime.replace(/\/$/, "");

  const headerStore = await headers();
  const forwardedHost = headerStore.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = headerStore.get("host")?.trim();
  const proto = headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const publicHost = [forwardedHost, host].find((value) => value && !isLoopback(value));
  if (publicHost) return `${proto}://${publicHost}`;

  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  return "http://localhost:3001";
}
