import "server-only";
import { headers } from "next/headers";

/**
 * NextRequest.ip / .geo were removed in Next 15+, so the client IP has to be
 * read from the proxy headers set by the platform (Vercel, nginx, etc).
 * x-forwarded-for can contain a "client, proxy1, proxy2" chain — the first
 * entry is the original client.
 */
export async function getClientIp(): Promise<string> {
  const headerList = await headers();

  const forwardedFor = headerList.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = headerList.get("x-real-ip");
  if (realIp) return realIp.trim();

  const vercelIp = headerList.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0]?.trim() ?? "unknown";

  return "unknown";
}
