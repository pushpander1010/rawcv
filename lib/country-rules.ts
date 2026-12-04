/**
 * Country-specific resume compliance rules.
 *
 * Deterministic checks only — no AI, no network. Every rule maps to something
 * a recruiter in that market actually screens for, and each failure carries an
 * optional `fix` code the UI can apply in one click.
 */

import type { ParsedResume } from "@/types";

export type CountryCode = "us" | "ca" | "eu";

export type CheckStatus = "pass" | "warn" | "fail";

export type FixCode =
  | "removePhoto"
  | "removeExtras"
  | "removeGpa"
  | "convertFormat"
  | "addLanguages"
  | "addSummary"
  | "tailor";

export interface CountryCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  fix?: FixCode;
  fixLabel?: string;
}

export interface CountryReport {
  country: CountryCode;
  countryLabel: string;
  score: number;
  passed: number;
  total: number;
  pages: number;
  checks: CountryCheck[];
}

export const COUNTRY_LABELS: Record<CountryCode, string> = {
  us: "United States",
  ca: "Canada",
  eu: "EU / Europass",
};

const MAX_PAGES: Record<CountryCode, number> = { us: 1, ca: 2, eu: 3 };
const PHOTO_EXPECTED: Record<CountryCode, boolean> = { us: false, ca: false, eu: true };

const wordCount = (s: string) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0);
const hasDigit = (s: string) => /\d/.test(s);

/**
 * Rough page estimate. The live preview measures the real DOM height; this is
 * for places (checklists, server-side) where the rendered sheet isn't available.
 * Calibrated to ~48 lines per A4 page at 11pt / 1.45 line height.
 */
export function estimatePages(resume: ParsedResume | null): number {
  if (!resume) return 1;
  let lines = 3; // name + contact + breathing room

  lines += Math.ceil(wordCount(resume.summary ?? "") / 13) + 1;

  for (const exp of resume.experience ?? []) {
    lines += 2; // company/title + dates
    for (const b of exp.bullets ?? []) lines += Math.max(1, Math.ceil(wordCount(b) / 13));
  }

  for (const edu of resume.education ?? []) lines += 2;

  const skillItems = (resume.skills ?? []).length;
  if (skillItems) lines += Math.ceil(skillItems / 6) + 1;

  for (const p of resume.projects ?? []) lines += 1 + Math.max(1, Math.ceil(wordCount(p.description ?? "") / 13));
  if ((resume.certifications ?? []).length) lines += 2;
  if ((resume.languages ?? []).length) lines += 2;
  if ((resume.awards ?? []).length) lines += 2;

  return Math.max(1, Math.ceil(lines / 48));
}

function experienceYears(resume: ParsedResume): number {
  const years = (resume.experience ?? [])
    .map((e) => parseInt((e.startDate ?? "").match(/(19|20)\d{2}/)?.[0] ?? "", 10))
    .filter((n) => !Number.isNaN(n));
  if (!years.length) return 0;
  const earliest = Math.min(...years);
  const now = new Date().getFullYear();
  return Math.max(0, now - earliest);
}

export function evaluateCountry(resume: ParsedResume, country: CountryCode): CountryReport {
  const checks: CountryCheck[] = [];
  const push = (c: CountryCheck) => checks.push(c);

  const bullets = (resume.experience ?? []).flatMap((e) => e.bullets ?? []);
  const quantified = bullets.filter(hasDigit).length;
  const quantifiedPct = bullets.length ? Math.round((quantified / bullets.length) * 100) : 0;
  const longBullets = bullets.filter((b) => wordCount(b) > 30).length;
  const pages = estimatePages(resume);
  const years = experienceYears(resume);
  const hasPhoto = Boolean(resume.photo);
  const extras = [
    (resume.interests ?? []).length ? "interests" : "",
    (resume.awards ?? []).length > 3 ? "awards list" : "",
    resume.references?.trim() ? "references" : "",
  ].filter(Boolean);

  // ── Contact ────────────────────────────────────────────────────────────────
  const contactOk = Boolean(resume.contact?.name?.trim() && resume.contact?.email?.trim());
  push({
    id: "contact",
    label: "Contact block is complete",
    status: contactOk ? "pass" : "fail",
    detail: contactOk
      ? "Name and email present — the two fields every parser reads first."
      : "Name and email are mandatory. Add them at the top of the resume.",
  });

  const phoneOk = Boolean(resume.contact?.phone?.trim());
  push({
    id: "phone",
    label: "Phone number present",
    status: phoneOk ? "pass" : "warn",
    detail: phoneOk
      ? "Recruiters can call you without an extra email round-trip."
      : country === "eu"
        ? "Most EU CVs include a phone number with the country code (+49, +33…)."
        : "Add a phone number with country code — many ATS records drop resumes without one.",
  });

  const linksOk = Boolean(resume.contact?.linkedin?.trim() || resume.contact?.github?.trim());
  push({
    id: "links",
    label: "LinkedIn or portfolio link",
    status: linksOk ? "pass" : "warn",
    detail: linksOk
      ? "A link lets the screener verify your work in one click."
      : "Add a LinkedIn URL — it is expected on almost every modern resume.",
  });

  // ── Summary ────────────────────────────────────────────────────────────────
  const summaryWords = wordCount(resume.summary ?? "");
  push({
    id: "summary",
    label: "Summary is 2–3 sentences",
    status: summaryWords === 0 ? "fail" : summaryWords > 80 ? "warn" : "pass",
    detail:
      summaryWords === 0
        ? "No summary found. Three lines at the top is the fastest way to pass the 6-second scan."
        : summaryWords > 80
          ? `Summary is ${summaryWords} words — trim it to 40–60 so it reads at a glance.`
          : "Summary length is right.",
    fix: summaryWords === 0 ? "addSummary" : undefined,
    fixLabel: summaryWords === 0 ? "Write one with AI" : undefined,
  });

  // ── Bullet quality ─────────────────────────────────────────────────────────
  push({
    id: "quantified",
    label: "Bullets show measurable impact",
    status: quantifiedPct >= 50 ? "pass" : quantifiedPct > 0 ? "warn" : "fail",
    detail:
      bullets.length === 0
        ? "No experience bullets found."
        : `${quantified} of ${bullets.length} bullets contain a number (${quantifiedPct}%). Screeners look for the number first.`,
    fix: quantifiedPct < 50 ? "tailor" : undefined,
    fixLabel: quantifiedPct < 50 ? "Get metric prompts" : undefined,
  });

  push({
    id: "bullet-length",
    label: "Bullets stay under 30 words",
    status: longBullets === 0 ? "pass" : longBullets <= 2 ? "warn" : "fail",
    detail:
      longBullets === 0
        ? "Every bullet is scannable in one line."
        : `${longBullets} bullet${longBullets > 1 ? "s" : ""} run past 30 words — split or cut them.`,
  });

  // ── Market-specific ────────────────────────────────────────────────────────
  const photoExpected = PHOTO_EXPECTED[country];
  push({
    id: "photo",
    label: photoExpected ? "Photo present" : "No photo",
    status: photoExpected ? (hasPhoto ? "pass" : "warn") : hasPhoto ? "fail" : "pass",
    detail: photoExpected
      ? hasPhoto
        ? "Photo present, as expected for an EU CV."
        : "EU recruiters expect a photo. Add one in the editor (EU/Europass theme shows it)."
      : hasPhoto
        ? `${COUNTRY_LABELS[country]} resumes never include a photo — it can trigger bias screening and confuses ATS parsers.`
        : "No photo — correct for this market.",
    fix: !photoExpected && hasPhoto ? "removePhoto" : undefined,
    fixLabel: !photoExpected && hasPhoto ? "Remove photo" : undefined,
  });

  push({
    id: "pages",
    label: `Fits within ${MAX_PAGES[country]} page${MAX_PAGES[country] > 1 ? "s" : ""}`,
    status: pages <= MAX_PAGES[country] ? "pass" : pages <= MAX_PAGES[country] + 1 ? "warn" : "fail",
    detail:
      pages <= MAX_PAGES[country]
        ? `Estimated ${pages} page${pages > 1 ? "s" : ""} — within the limit.`
        : `Estimated ${pages} pages; ${COUNTRY_LABELS[country]} hiring expects ${MAX_PAGES[country]}. Cut the oldest bullets first.`,
    fix: pages > MAX_PAGES[country] ? "convertFormat" : undefined,
    fixLabel: pages > MAX_PAGES[country] ? "Compress to format" : undefined,
  });

  push({
    id: "extras",
    label: "No references or personal extras",
    status: extras.length === 0 ? "pass" : "warn",
    detail:
      extras.length === 0
        ? "Nothing outdated about references, marital status or hobbies."
        : `Remove ${extras.join(", ")} — ${COUNTRY_LABELS[country]} recruiters either ignore or penalise them.`,
    fix: extras.length ? "removeExtras" : undefined,
    fixLabel: extras.length ? "Remove extras" : undefined,
  });

  if (country === "us" || country === "ca") {
    const gpas = (resume.education ?? []).filter((e) => e.gpa?.trim());
    const gpaMatters = years < 2;
    push({
      id: "gpa",
      label: gpaMatters ? "GPA shown (recent graduate)" : "GPA hidden (experienced hire)",
      status: gpas.length === 0 || gpaMatters ? "pass" : "warn",
      detail:
        gpas.length === 0 || gpaMatters
          ? gpaMatters
            ? "GPA helps when you have under two years of experience."
            : "No GPA — correct once you have work history."
          : `You have ~${years} years of experience; drop the GPA to save a line.`,
      fix: gpas.length && !gpaMatters ? "removeGpa" : undefined,
      fixLabel: gpas.length && !gpaMatters ? "Remove GPA" : undefined,
    });

    if (country === "ca") {
      push({
        id: "cover-letter",
        label: "Cover letter ready",
        status: "warn",
        detail: "Canadian postings usually ask for a cover letter — generate one from this resume when you apply.",
      });
    }
    if (country === "us") {
      push({
        id: "us-length",
        label: "One page unless 10+ years",
        status: pages <= 1 || years >= 10 ? "pass" : "warn",
        detail:
          pages <= 1 || years >= 10
            ? "Length matches US expectations."
            : "Under 10 years of experience? US recruiters strongly prefer a single page.",
      });
    }
  }

  if (country === "eu") {
    const langs = (resume.languages ?? []).filter((l) => l.language?.trim());
    push({
      id: "languages",
      label: "Languages listed with levels",
      status: langs.length ? "pass" : "fail",
      detail: langs.length
        ? `${langs.length} language${langs.length > 1 ? "s" : ""} listed — EU recruiters check this before anything else.`
        : "An EU CV without a languages section reads as incomplete. Add each language with a CEFR level (A1–C2).",
      fix: langs.length ? undefined : "addLanguages",
      fixLabel: langs.length ? undefined : "Open editor",
    });

    push({
      id: "eu-dates",
      label: "Full work history with month dates",
      status: (resume.experience ?? []).every((e) => /[A-Za-z]{3}/.test(e.startDate ?? "")) ? "pass" : "warn",
      detail: "EU CVs list complete history with month + year (e.g. 03/2021 – present), not just years.",
    });
  }

  const weight: Record<CheckStatus, number> = { pass: 1, warn: 0.5, fail: 0 };
  const earned = checks.reduce((sum, c) => sum + weight[c.status], 0);
  const score = Math.round((earned / checks.length) * 100);

  return {
    country,
    countryLabel: COUNTRY_LABELS[country],
    score,
    passed: checks.filter((c) => c.status === "pass").length,
    total: checks.length,
    pages,
    checks,
  };
}
