import { NextResponse } from "next/server";
import { rateLimit, getIp } from "@/lib/rate-limit";

const MAX_JD_LENGTH = 8000;
const MAX_MESSAGES = 50;
const MAX_MESSAGE_LENGTH = 4000;

/**
 * Public guard — replaces the old auth guard. The app is now a free, no-login
 * service. Every AI route is rate-limited per IP (via Upstash Redis when
 * configured, in-memory fallback otherwise) to prevent abuse and keep the
 * service stable under high concurrent traffic.
 *
 * Enforces a per-minute burst limit plus an optional daily quota per IP.
 * Extra options are backward compatible — existing call-sites that pass only
 * `{ limit, windowMs }` behave exactly as before.
 *
 * Returns `{ userId }` (userId = best-effort client IP) on success, or a 403/429
 * NextResponse when the origin is blocked or the caller exceeds a limit.
 */
export async function publicGuard(
  req: Request,
  opts?: { limit?: number; windowMs?: number; dailyLimit?: number; keyPrefix?: string },
): Promise<{ userId: string } | NextResponse> {
  const fetchSite = req.headers.get("sec-fetch-site");
  const origin = req.headers.get("origin");
  let originAllowed = fetchSite !== "cross-site";
  if (origin) {
    try {
      const parsed = new URL(origin);
      const host = req.headers.get("host") ?? "www.rawcv.com";
      const allowedHosts = new Set([host, "www.rawcv.com", "rawcv.com", "localhost:3000", "127.0.0.1:3000"]);
      const local = ["localhost", "127.0.0.1"].includes(parsed.hostname);
      originAllowed = originAllowed && allowedHosts.has(parsed.host) && (parsed.protocol === "https:" || local);
    } catch {
      originAllowed = false;
    }
  }
  if (!originAllowed) {
    return NextResponse.json({ error: "origin_forbidden", message: "Cross-site requests are not allowed." }, { status: 403 });
  }

  const ip = getIp(req);
  const limit = opts?.limit ?? 20; // 20 calls / minute by default
  const windowMs = opts?.windowMs ?? 60 * 1000;
  const prefix = opts?.keyPrefix ?? "pub";

  const { allowed, retryAfter } = await rateLimit(`${prefix}:${ip}`, limit, windowMs);
  if (!allowed) {
    return NextResponse.json(
      { error: "rate_limited", message: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  // Daily abuse quota (generous default; expensive routes pass a tighter value).
  const dailyLimit = opts?.dailyLimit ?? 500;
  const daily = await rateLimit(`${prefix}:day:${ip}`, dailyLimit, 24 * 60 * 60 * 1000);
  if (!daily.allowed) {
    return NextResponse.json(
      { error: "daily_quota_exceeded", message: "Daily usage limit reached. Please try again tomorrow." },
      { status: 429, headers: { "Retry-After": String(daily.retryAfter) } }
    );
  }

  return { userId: ip };
}

/** Alias for publicGuard — all routes are now public with rate limiting */
export const requireAuth = publicGuard;

export function sanitiseJD(jd: unknown): string {
  if (typeof jd !== "string") return "";
  return jd.trim().slice(0, MAX_JD_LENGTH);
}

export function sanitiseMessages(
  messages: unknown
): Array<{ role: "user" | "assistant"; content: string }> | null {
  if (!Array.isArray(messages)) return null;
  const valid = messages
    .filter(m => m && typeof m === "object" && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(0, MAX_MESSAGES)
    .map(m => ({ role: m.role as "user" | "assistant", content: (m.content as string).slice(0, MAX_MESSAGE_LENGTH) }));
  return valid.length > 0 ? valid : null;
}
