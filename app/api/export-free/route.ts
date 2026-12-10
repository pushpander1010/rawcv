import { NextRequest, NextResponse } from "next/server";
import type { ParsedResume, ThemeId, ResumeTypography } from "@/types";
import { renderThemeHtml, RESUME_THEME_IDS } from "@/lib/theme-renderer";
import { generatePdf, safeFileName } from "@/lib/pdf-export";
import { publicGuard } from "@/lib/api-guard";

export const runtime = "nodejs";
export const maxDuration = 60;

// Hard caps for the free export route (abuse + runaway-PDF protection).
const MAX_JSON_BYTES = 512 * 1024;
const MAX_EXPERIENCE = 50;
const MAX_BULLETS = 30;
const MAX_BULLET_CHARS = 2000;
const MAX_SKILLS = 200;
const MAX_TEXT_CHARS = 20000;
const VALID_THEME_RE = /^[a-z0-9-]{1,40}$/;

function clippedArray<T>(v: unknown, max: number): v is T[] {
  return Array.isArray(v) && v.length <= max;
}

function validParsedShape(parsed: unknown): parsed is ParsedResume {
  if (!parsed || typeof parsed !== "object") return false;
  const p = parsed as Record<string, unknown>;
  if (p.contact !== undefined && (typeof p.contact !== "object" || p.contact === null)) return false;
  if (p.experience !== undefined) {
    if (!clippedArray(p.experience, MAX_EXPERIENCE)) return false;
    for (const e of p.experience as Array<Record<string, unknown>>) {
      if (!e || typeof e !== "object") return false;
      const bullets = (e as Record<string, unknown>).bullets;
      if (bullets !== undefined) {
        if (!clippedArray(bullets, MAX_BULLETS)) return false;
        for (const b of bullets as unknown[]) {
          if (typeof b === "string" && b.length > MAX_BULLET_CHARS) return false;
        }
      }
    }
  }
  if (p.skills !== undefined) {
    if (!clippedArray(p.skills, MAX_SKILLS)) return false;
  }
  if (typeof p.summary === "string" && p.summary.length > MAX_TEXT_CHARS) return false;
  return true;
}

/** Free export — no auth, no tailor changes. Used by /build. */
export async function POST(req: NextRequest) {
  const guard = await publicGuard(req, {
    limit: 10,
    windowMs: 60 * 1000,
    dailyLimit: 50,
    keyPrefix: "export-free",
  });
  if (guard instanceof NextResponse) return guard;

  // Reject oversized bodies before parsing.
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_JSON_BYTES) {
    return NextResponse.json({ error: "payload_too_large", message: "Request body is too large." }, { status: 413 });
  }

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json({ error: "invalid_request", message: "Could not read request body." }, { status: 400 });
  }
  if (rawBody.length > MAX_JSON_BYTES) {
    return NextResponse.json({ error: "payload_too_large", message: "Request body is too large." }, { status: 413 });
  }

  let body: { parsed: ParsedResume; theme: ThemeId; typography?: ResumeTypography };
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid_request", message: "Expected JSON body" }, { status: 400 });
  }

  const { parsed, theme, typography } = body;
  if (!parsed || !theme) {
    return NextResponse.json({ error: "missing_fields", message: "parsed and theme are required" }, { status: 400 });
  }
  if (typeof theme !== "string" || !VALID_THEME_RE.test(theme) || !RESUME_THEME_IDS.includes(theme)) {
    return NextResponse.json({ error: "invalid_theme", message: "Unknown theme." }, { status: 400 });
  }
  if (!validParsedShape(parsed)) {
    return NextResponse.json({ error: "invalid_request", message: "Resume content exceeds size limits." }, { status: 400 });
  }

  let html: string;
  try {
    html = renderThemeHtml(parsed, theme, typography);
  } catch {
    return NextResponse.json({ error: "render_failed", message: "Could not render this resume." }, { status: 500 });
  }

  try {
    const pdfBuffer = await generatePdf(html, typography);
    const filename = `${safeFileName(parsed.contact?.name)}-resume.pdf`;
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "export_failed", message: "PDF generation failed. Falling back to print dialog.", fallbackHtml: html },
      { status: 500 }
    );
  }
}
