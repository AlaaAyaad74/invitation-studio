import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { headers } from "next/headers";
import { redis } from "@/lib/redis";

const LIMITS = {
  /** Admin password attempts. */
  login: Ratelimit.slidingWindow(5, "15 m"),
  /** Upload tokens: up to 11 files per request, a few retries. */
  upload: Ratelimit.slidingWindow(40, "1 h"),
  /** Previews of an unsent form. */
  preview: Ratelimit.slidingWindow(60, "1 h"),
  /** New invitation requests. */
  submit: Ratelimit.slidingWindow(5, "1 h"),
} as const;

type LimitName = keyof typeof LIMITS;

const limiters = new Map<LimitName, Ratelimit>();

export async function clientIp() {
  const list = await headers();
  return (
    list.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    list.get("x-real-ip") ||
    "unknown"
  );
}

/** True when the caller is still under the limit (always true without Redis). */
export async function underLimit(name: LimitName, id?: string) {
  const db = redis();
  if (!db) return true;
  let limiter = limiters.get(name);
  if (!limiter) {
    limiter = new Ratelimit({ redis: db, limiter: LIMITS[name], prefix: `invite:rl:${name}` });
    limiters.set(name, limiter);
  }
  const { success } = await limiter.limit(id ?? (await clientIp()));
  return success;
}
