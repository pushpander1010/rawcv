import { NextRequest, NextResponse } from "next/server";
import type { ParsedResume } from "@/types";
import { complete } from "@/lib/ai-providers";
import { requireAuth } from "@/lib/api-guard";
import { sanitizeResume } from "@/lib/sanitize-resume";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_SIZE = 5 * 1024 * 1024;
const MAX_PDF_PAGES = 20;
const MAX_RAW_CHARS = 30000;
const MAX_AI_INPUT_CHARS = 12000;

/* ---------------- HARD SAFE NORMALIZER ---------------- */
function normalizeParsed(data: any): ParsedResume {
  const normalized = {
    contact: {
      name:     data?.contact?.name     ?? "",
      email:    data?.contact?.email    ?? "",
      phone:    data?.contact?.phone    ?? "",
      location: data?.contact?.location ?? "",
      linkedin: data?.contact?.linkedin ?? "",
      github:   data?.contact?.github   ?? "",
      website:  data?.contact?.website  ?? "",
    },
    summary: data?.summary ?? "",
    experience: Array.isArray(data?.experience)
      ? data.experience.map((e: any) => ({
          company:   e?.company   ?? "",
          title:     e?.title     ?? "",
          startDate: e?.startDate ?? "",
          endDate:   e?.endDate   ?? "",
          location:  e?.location  ?? "",
          bullets:   Array.isArray(e?.bullets) ? e.bullets : [],
        }))
      : [],
    education: Array.isArray(data?.education)
      ? data.education.map((e: any) => ({
          institution:    e?.institution    ?? "",
          degree:         e?.degree         ?? "",
          field:          e?.field          ?? "",
          graduationYear: e?.graduationYear ?? "",
          startYear:      e?.startYear      ?? "",
          gpa:            e?.gpa            ?? "",
          coursework:     Array.isArray(e?.coursework) ? e.coursework : [],
        }))
      : [],
    skills:         Array.isArray(data?.skills)         ? data.skills         : [],
    certifications: Array.isArray(data?.certifications) ? data.certifications : [],
    awards: Array.isArray(data?.awards) ? data.awards : [],
    projects: Array.isArray(data?.projects)
      ? data.projects.map((p: any) => ({
          name:         p?.name         ?? "",
          description:  p?.description  ?? "",
          technologies: Array.isArray(p?.technologies) ? p.technologies : [],
          link:         p?.link         ?? "",
          bullets:      Array.isArray(p?.bullets) ? p.bullets : [],
        }))
      : [],
  };
  
  // Sanitize to ensure all fields are strings (not numbers, nulls, etc.)
  return sanitizeResume(normalized);
}

/* ---------------- MAGIC BYTES ---------------- */
const MAGIC: Record<string, number[][]> = {
  pdf:  [[0x25, 0x50, 0x44, 0x46]],                          // %PDF
  docx: [[0x50, 0x4B, 0x03, 0x04], [0x50, 0x4B, 0x05, 0x06]], // PK zip
};

function detectMime(buf: Buffer): "pdf" | "docx" | "txt" | null {
  for (const [type, sigs] of Object.entries(MAGIC)) {
    if (sigs.some(sig => sig.every((b, i) => buf[i] === b))) {
      return type as "pdf" | "docx";
    }
  }
  // Plain text: allow if mostly printable ASCII/UTF-8
  const sample = buf.slice(0, 512);
  const nonPrintable = Array.from(sample).filter(b => b < 9 || (b > 13 && b < 32)).length;
  return nonPrintable / sample.length < 0.1 ? "txt" : null;
}

/* ---------------- PDF ---------------- */
async function extractPdfText(buffer: Buffer): Promise<string> {
    const mupdf = await import("mupdf") as any;
  const doc = mupdf.Document.openDocument(buffer, "application/pdf");
  const pages = Math.min(doc.countPages(), MAX_PDF_PAGES);
  let text = "";
  for (let i = 0; i < pages; i++) {
    const page = doc.loadPage(i);
    text += page.toStructuredText("preserve-whitespace").asText() + "\n";
    if (text.length > MAX_RAW_CHARS) break;
  }
  return text.trim().slice(0, MAX_RAW_CHARS);
}

/* ---------------- DOCX ---------------- */
async function extractDocxText(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return (result.value || "").slice(0, MAX_RAW_CHARS);
}

/* ---------------- EXTRACT ---------------- */
async function extractText(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = detectMime(buffer);

  if (!mime) {
    throw new Error("Unsupported or binary file format.");
  }
  if (mime === "pdf")  return extractPdfText(buffer);
  if (mime === "docx") return extractDocxText(buffer);
  return buffer.toString("utf-8").slice(0, MAX_RAW_CHARS);
}

/* ---------------- API ---------------- */
const SYSTEM_PROMPT = `You are a precise resume parser. Extract ALL information from the resume text thoroughly — do not miss any job, bullet point, skill, certification, or project.

Return a JSON object with this exact structure:
{
  "contact": { "name": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "website": "" },
  "summary": "",
  "experience": [{ "company": "", "title": "", "startDate": "", "endDate": "", "location": "", "bullets": [""] }],
  "education": [{ "institution": "", "degree": "", "field": "", "startYear": "", "graduationYear": "", "gpa": "", "coursework": [""] }],
  "skills": [""],
  "certifications": [""],
  "awards": [""],
  "projects": [{ "name": "", "description": "", "technologies": [""], "link": "", "bullets": [""] }]
}

Guidelines:
- Extract EVERY job, EVERY bullet point verbatim — do not summarize or rewrite
- Extract GPA exactly as written (e.g. "3.8/4.0", "8.7/10") and relevant coursework as separate short items
- Extract GitHub separately from a portfolio website; never merge them
- Extract project links and project bullets when present; do not turn them into a generic description
- Extract awards, scholarships, honors, and leadership roles into awards
- Skills: prefer the explicit skills section. Include a tool mentioned elsewhere only when it is clearly a hard skill used in the role; do not pad with soft-skill guesses
- Use empty string for missing fields, empty array for missing arrays
- Preserve the original wording of bullet points exactly as written — never invent metrics or details
- For education, extract the start year into startYear and the end/graduation year into graduationYear (both as strings, e.g. "2016", "2020")
- For graduationYear, extract the year as a string (e.g. "2020", "Expected 2024")`;

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  // Reject oversized uploads before touching multipart parsing.
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_SIZE + 1024 * 1024) {
    return NextResponse.json({ error: "FILE_TOO_LARGE", message: "File exceeds 5 MB limit." }, { status: 400 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "NO_FILE", message: "No file provided." }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "FILE_TOO_LARGE", message: "File exceeds 5 MB limit." }, { status: 400 });
    }

    /* ── Extract text ── */
    let rawText: string;
    try {
      rawText = await extractText(file);
      console.log("[parse] extracted", rawText.length, "chars from", file.name);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error("[parse] extraction failed:", detail);
      return NextResponse.json(
        { error: "EXTRACTION_FAILED", message: "Could not read this file. Try saving as PDF or TXT." },
        { status: 422 }
      );
    }

    if (!rawText || rawText.length < 20) {
      return NextResponse.json(
        { error: "NO_TEXT_EXTRACTED", message: "No readable text found in this file." },
        { status: 422 }
      );
    }

    /* ── Charge credits before AI work ── */

    /* ── AI parse ── */
    try {
      const prompt = `Parse this resume:\n\n${rawText.slice(0, MAX_AI_INPUT_CHARS)}`;
      const result = await complete(prompt, SYSTEM_PROMPT, { maxTokens: 5000 });
      const parsed = normalizeParsed(result);
      return NextResponse.json({ success: true, parsed, raw: rawText });
    } catch (err) {
      console.error("[parse] AI failed");
      // Never return success with an empty resume: surface a 502 and include
      // the extracted text so the caller can still use or retry with it.
      return NextResponse.json(
        {
          error: "AI_PARSE_FAILED",
          message: "Automatic parsing failed, but the resume text was extracted. Please try again or continue with the extracted text.",
          raw: rawText,
        },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error("[parse] unexpected error:", err);
    return NextResponse.json(
      { error: "SERVER_ERROR", message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
