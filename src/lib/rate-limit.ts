import "server-only";

import { createHash } from "node:crypto";

/* =========================================
   RATE LIMITER
   Fixed-window limiter with two stores:

   1. Shared store (production): Upstash Redis
      over its REST API, used when
      UPSTASH_REDIS_REST_URL and
      UPSTASH_REDIS_REST_TOKEN are set. Counters
      are shared by every serverless instance and
      survive cold starts.
   2. In-memory store (local development only):
      per process, reset on restart.

   Keys are SHA-256 hashed, so raw client IPs are
   never stored. If Redis cannot be reached, the
   in-memory store is used for that request
   instead of failing the submission.
========================================= */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/* ---------- Shared store (Upstash Redis REST) ---------- */

interface RedisConfiguration {
  url: string;
  token: string;
}

function getRedisConfiguration(): RedisConfiguration | undefined {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    return undefined;
  }

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:") {
      return undefined;
    }

    return { url: parsed.origin, token };
  } catch {
    return undefined;
  }
}

/** True when a shared (multi-instance) rate-limit store is configured. */
export function isSharedRateLimitConfigured(): boolean {
  return getRedisConfiguration() !== undefined;
}

const REDIS_TIMEOUT_MS = 2500;

async function checkRedis(
  configuration: RedisConfiguration,
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  // One round trip: increment, start the window on the
  // first hit only (NX), then read the remaining time.
  const response = await fetch(`${configuration.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${configuration.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["PEXPIRE", key, String(windowMs), "NX"],
      ["PTTL", key],
    ]),
    cache: "no-store",
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Rate-limit store responded with ${response.status}`);
  }

  const results = (await response.json()) as Array<{
    result?: unknown;
    error?: string;
  }>;

  const count = Number(results[0]?.result);
  const ttl = Number(results[2]?.result);

  if (!Number.isFinite(count) || results.some((item) => item.error)) {
    throw new Error("Rate-limit store returned an invalid response");
  }

  if (count > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((ttl > 0 ? ttl : windowMs) / 1000)
      ),
    };
  }

  return {
    allowed: true,
    remaining: limit - count,
    retryAfterSeconds: 0,
  };
}

/* ---------- In-memory store (development fallback) ---------- */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_TRACKED_KEYS = 5000;

const memoryStore = new Map<string, RateLimitEntry>();

function pruneExpired(now: number) {
  for (const [key, entry] of memoryStore) {
    if (entry.resetAt <= now) {
      memoryStore.delete(key);
    }
  }
}

function checkMemory(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  if (memoryStore.size >= MAX_TRACKED_KEYS) {
    pruneExpired(now);
  }

  // If the store is still full, drop the oldest
  // entry instead of growing without bound.
  if (memoryStore.size >= MAX_TRACKED_KEYS) {
    const oldestKey = memoryStore.keys().next().value;

    if (oldestKey !== undefined) {
      memoryStore.delete(oldestKey);
    }
  }

  const existing = memoryStore.get(key);

  if (!existing || existing.resetAt <= now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });

    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      ),
    };
  }

  existing.count += 1;

  return {
    allowed: true,
    remaining: limit - existing.count,
    retryAfterSeconds: 0,
  };
}

/* ---------- Public API ---------- */

function hashKey(key: string): string {
  return `ratelimit:${createHash("sha256").update(key).digest("hex")}`;
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const hashedKey = hashKey(key);
  const redis = getRedisConfiguration();

  if (redis) {
    try {
      return await checkRedis(redis, hashedKey, limit, windowMs);
    } catch {
      // Store unreachable: fall through to the
      // per-instance limiter for this request.
    }
  }

  return checkMemory(hashedKey, limit, windowMs);
}
