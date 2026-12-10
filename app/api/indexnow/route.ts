import { NextRequest, NextResponse } from "next/server";
import { submitToIndexNow, submitBatchToIndexNow } from "@/lib/indexnow";
import { rateLimit, getIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_URLS = 20;
const MAX_JSON_BYTES = 16 * 1024;

/**
 * POST /api/indexnow
 * Submit URLs to IndexNow for instant search engine indexing.
 *
 * Protected: requires the INDEXNOW_ADMIN_SECRET (send as
 * `Authorization: Bearer <secret>` or `x-indexnow-secret` header), except for
 * local development / the deploy script path (non-production only).
 *
 * Body: { url: string } or { urls: string[] }
 */
export async function POST(req: NextRequest) {
  const ip = getIp(req);
  const { allowed, retryAfter } = await rateLimit(`indexnow:${ip}`, 10, 60 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json({ error: "Rate limited. Try again later." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
  }

  // ── Admin gate ──
  const adminSecret = process.env.INDEXNOW_ADMIN_SECRET;
  const isLocalBypass =
    process.env.NODE_ENV !== "production" &&
    (req.headers.get("x-local-script") === "1" || ip === "127.0.0.1" || ip === "::1");
  if (adminSecret && !isLocalBypass) {
    const auth = req.headers.get("authorization");
    const bearer = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
    const provided = bearer ?? req.headers.get("x-indexnow-secret");
    if (!provided || provided !== adminSecret) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
  } else if (!adminSecret && !isLocalBypass) {
    return NextResponse.json({ error: "IndexNow not configured" }, { status: 500 });
  }

  try {
    const key = process.env.INDEXNOW_KEY;
    if (!key) {
      return NextResponse.json(
        { error: "IndexNow not configured" },
        { status: 500 }
      );
    }

    const contentLength = req.headers.get("content-length");
    if (contentLength && Number(contentLength) > MAX_JSON_BYTES) {
      return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    const { url, urls } = body as { url?: unknown; urls?: unknown };
    const host = "www.rawcv.com";
    const keyLocation = `https://${host}/${key}.txt`;
    const isAllowedUrl = (u: string): boolean => { try { const parsed = new URL(u); return parsed.hostname === "www.rawcv.com" && parsed.protocol === "https:"; } catch { return false; } };

    // Single URL submission
    if (url !== undefined) {
      if (typeof url !== "string" || !isAllowedUrl(url)) return NextResponse.json({ error: "URL must be a https://www.rawcv.com URL" }, { status: 400 });
      const result = await submitToIndexNow(url, {
        host,
        key,
        keyLocation,
      });

      if (!result.success) {
        return NextResponse.json(
          { error: "IndexNow submission failed." },
          { status: 502 }
        );
      }

      return NextResponse.json({ success: true, submitted: 1 });
    }

    // Batch URL submission
    if (urls !== undefined) {
      if (!Array.isArray(urls)) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
      if (urls.length === 0 || urls.length > MAX_URLS) return NextResponse.json({ error: `Provide 1–${MAX_URLS} URLs per request` }, { status: 400 });
      for (const u of urls) { if (typeof u !== "string" || !isAllowedUrl(u)) return NextResponse.json({ error: "All URLs must be https://www.rawcv.com URLs." }, { status: 400 }); }
      const result = await submitBatchToIndexNow(urls as string[], {
        host,
        key,
        keyLocation,
      });

      if (!result.success) {
        return NextResponse.json(
          { error: "IndexNow submission failed." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        success: true,
        submitted: urls.length,
      });
    }

    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
