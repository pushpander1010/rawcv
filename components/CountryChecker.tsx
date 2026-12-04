"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useResume } from "@/context/ResumeContext";
import ResumeUploader from "@/components/ResumeUploader";
import { COUNTRY_LABELS, evaluateCountry, type CountryCode, type CountryCheck, type FixCode } from "@/lib/country-rules";

interface CountryCheckerProps {
  country: CountryCode;
}

const STATUS_ICON: Record<CountryCheck["status"], string> = {
  pass: "M5 13l4 4L19 7",
  warn: "M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
  fail: "M6 18L18 6M6 6l12 12",
};

const STATUS_STYLE: Record<CountryCheck["status"], { ring: string; text: string; bg: string }> = {
  pass: { ring: "border-emerald-200 dark:border-emerald-900", text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30" },
  warn: { ring: "border-amber-200 dark:border-amber-900", text: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30" },
  fail: { ring: "border-red-200 dark:border-red-900", text: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30" },
};

export default function CountryChecker({ country }: CountryCheckerProps) {
  const { state, setState, pushUndo } = useResume();
  const router = useRouter();
  const parsed = state.parsed;

  const report = useMemo(() => (parsed ? evaluateCountry(parsed, country) : null), [parsed, country]);

  function applyFix(fix: FixCode) {
    if (!parsed) return;

    if (fix === "convertFormat") {
      setState((prev) => ({ ...prev, selectedFormat: country === "eu" ? "eu" : country === "ca" ? "canada" : "us" }));
      router.push("/international");
      return;
    }
    if (fix === "addSummary" || fix === "tailor") {
      router.push("/tailor");
      return;
    }
    if (fix === "addLanguages") {
      router.push("/build");
      return;
    }

    pushUndo();
    setState((prev) => {
      if (!prev.parsed) return prev;
      const next = JSON.parse(JSON.stringify(prev.parsed));
      if (fix === "removePhoto") delete next.photo;
      if (fix === "removeExtras") {
        delete next.references;
        next.interests = [];
      }
      if (fix === "removeGpa") {
        next.education = (next.education ?? []).map((e: { gpa?: string }) => ({ ...e, gpa: "" }));
      }
      return { ...prev, parsed: next };
    });
  }

  // ── Empty state: make the two ways in obvious ───────────────────────────────
  if (!parsed) {
    return (
      <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          Check your resume against {COUNTRY_LABELS[country]}&apos;s rules
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          Score your file against the {COUNTRY_LABELS[country]} checklist (photo, length, dates, extras) and fix what we
          can in one click. No signup.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Path 1 — upload */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
            <div className="flex items-center gap-2 mb-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V4m0 0L7 9m5-5l5 5M4 20h16" />
                </svg>
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Upload an existing resume</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              PDF, DOCX or TXT — we read it and score it instantly. Recommended.
            </p>
            <ResumeUploader redirectTo={null} />
          </div>

          {/* Path 2 — from scratch */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Or start from scratch</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              No file handy? Build it in four steps — your draft saves in this browser, then come back to check it.
            </p>
            <Link
              href="/build"
              className="mt-auto inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Open the builder →
            </Link>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
          Either way you keep everything else on this page — the checklist updates the moment your resume loads.
        </p>
      </section>
    );
  }

  if (!report) return null;

  const ringColor = report.score >= 80 ? "text-emerald-600" : report.score >= 55 ? "text-amber-600" : "text-red-600";
  const barColor = report.score >= 80 ? "bg-emerald-500" : report.score >= 55 ? "bg-amber-500" : "bg-red-500";

  return (
    <section aria-label={`${report.countryLabel} compliance check`} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-baseline gap-2">
          <span className={`text-4xl font-extrabold tabular-nums ${ringColor}`}>{report.score}</span>
          <span className="text-sm text-slate-500 dark:text-slate-400">/ 100</span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {report.countryLabel} compliance — {report.passed} of {report.total} checks passed
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${report.score}%` }} />
          </div>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 sm:text-right shrink-0">
          <p>≈{report.pages} page{report.pages > 1 ? "s" : ""}</p>
          <p className="mt-0.5">checked instantly, no AI cost</p>
        </div>
      </div>

      {/* Checks */}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {report.checks.map((check) => {
          const style = STATUS_STYLE[check.status];
          return (
            <li key={check.id} className="flex items-start gap-3 px-6 py-4">
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${style.ring} ${style.bg} ${style.text}`}>
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={STATUS_ICON[check.status]} />
                </svg>
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white">{check.label}</p>
                <p className="text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{check.detail}</p>
              </div>
              {check.fix && check.fixLabel && (
                <button
                  type="button"
                  onClick={() => applyFix(check.fix!)}
                  className="shrink-0 mt-0.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {check.fixLabel}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
        <Link
          href="/tailor"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors"
        >
          Tailor to a job in this market →
        </Link>
        <Link
          href="/international"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Convert my resume format
        </Link>
        <p className="text-xs text-slate-500 dark:text-slate-400 sm:ml-auto sm:self-center">
          Page count is an estimate — the live preview shows the exact sheet.
        </p>
      </div>
    </section>
  );
}
