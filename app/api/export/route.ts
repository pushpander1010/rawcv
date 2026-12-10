import { NextRequest, NextResponse } from "next/server";
import type { ParsedResume, ThemeId, TailorChange, ResumeTypography } from "@/types";
import { applyChanges, renderThemeHtml, RESUME_THEME_IDS } from "@/lib/theme-renderer";
import { requireAuth } from "@/lib/api-guard";
import { generatePdf, safeFileName } from "@/lib/pdf-export";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, { limit: 10, dailyLimit: 50, keyPrefix: "export" });
  if (auth instanceof NextResponse) return auth;

  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > 512 * 1024) {
    return NextResponse.json({ error: "payload_too_large", message: "Request body is too large." }, { status: 413 });
  }

  let body: { parsed: ParsedResume; theme: ThemeId; changes?: TailorChange[]; typography?: ResumeTypography };
  try {
    const rawBody = await req.text();
    if (rawBody.length > 512 * 1024) {
      return NextResponse.json({ error: "payload_too_large", message: "Request body is too large." }, { status: 413 });
    }
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid_request", message: "Expected JSON body" }, { status: 400 });
  }

  const { parsed, theme, changes, typography } = body;
  if (!parsed || !theme) {
    return NextResponse.json({ error: "missing_fields", message: "parsed and theme are required" }, { status: 400 });
  }
  if (!RESUME_THEME_IDS.includes(theme)) {
    return NextResponse.json({ error: "invalid_theme", message: "Unknown theme." }, { status: 400 });
  }

  let html: string;
  try {
    const finalResume = applyChanges(parsed, changes);
    html = renderThemeHtml(finalResume, theme, typography);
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
