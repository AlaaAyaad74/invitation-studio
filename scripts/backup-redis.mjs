// Saves every invitation request and the slug map to backups/invitation-backup-<date>.json.
// Same data as the daily email backup (src/lib/backup.ts). Read-only on Redis.
// Run from the project folder: npm run backup
import { Redis } from "@upstash/redis";
import fs from "node:fs";
import path from "node:path";

function loadEnv(file) {
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(
    fs.readFileSync(file, "utf8").split(/\r?\n/)
      .filter((line) => /^[A-Z_][A-Z0-9_]*=/.test(line))
      .map((line) => {
        const i = line.indexOf("=");
        return [line.slice(0, i), line.slice(i + 1).trim().replace(/^"|"$/g, "")];
      }),
  );
}

const env = { ...loadEnv(".env.local"), ...process.env };
if (!env.KV_REST_API_URL || !env.KV_REST_API_TOKEN) {
  console.error("Set KV_REST_API_URL and KV_REST_API_TOKEN (in .env.local).");
  process.exit(1);
}
const db = new Redis({ url: env.KV_REST_API_URL, token: env.KV_REST_API_TOKEN });

async function scanAll(match) {
  const keys = [];
  let cursor = "0";
  do {
    const [next, batch] = await db.scan(cursor, { match, count: 500 });
    keys.push(...batch);
    cursor = String(next);
  } while (cursor !== "0");
  return keys;
}

const requestKeys = await scanAll("invite:req:*");
const requests = (requestKeys.length ? await db.mget(...requestKeys) : []).filter(Boolean);
requests.sort((a, b) => a.createdAt - b.createdAt);

const slugKeys = await scanAll("invite:slug:*");
const slugIds = slugKeys.length ? await db.mget(...slugKeys) : [];
const slugs = Object.fromEntries(slugKeys.map((key, i) => [key.slice("invite:slug:".length), slugIds[i]]));

const data = { exportedAt: new Date().toISOString(), count: requests.length, requests, slugs };
const dir = path.resolve("backups");
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `invitation-backup-${data.exportedAt.slice(0, 19).replace(/:/g, "-")}.json`);
fs.writeFileSync(file, JSON.stringify(data, null, 2));
console.log(`Saved ${data.count} requests and ${slugKeys.length} slugs to ${file}`);
