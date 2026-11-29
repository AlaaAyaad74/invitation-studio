import "server-only";
import { Redis } from "@upstash/redis";

function credentials() {
  const url =
    process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

let client: Redis | null | undefined;

/** Upstash (Vercel KV) client, or null when the env vars are missing. */
export function redis() {
  if (client === undefined) {
    const creds = credentials();
    client = creds ? new Redis(creds) : null;
  }
  return client;
}

export function redisConfigured() {
  return credentials() !== null;
}
