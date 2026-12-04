"use client";

import { useState } from "react";
import Link from "next/link";
import { useResume } from "@/context/ResumeContext";
import ResumeUploader from "@/components/ResumeUploader";
import TailorDiff from "@/components/TailorDiff";
import ResumePreview from "@/components/ResumePreview";
import DownloadButton from "@/components/DownloadButton";
import TypographyControls from "@/components/TypographyControls";
import UndoButton from "@/components/UndoButton";
import ResetButton from "@/components/ResetButton";

export default function TailorPage() {
  const { state, setState } = useResume();
  const [jdInput, setJdInput] = useState(state.jd ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expand, setExpand] = useState(false);

  if (!state.parsed) {
    return (
      <main className="min-h-[80vh] flex items-center justify-center px-6 py-16">
        <div className="relative max-w-2xl w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700/60 p-12 text-center overflow-hidden">
          
          <div className="relative">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-brand-50 dark:bg-brand-950/30 flex items-center justify-center">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" className="text-blue-600">
                <path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M14 2v6h6M8 13h8M8 17h8M8 9h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            
            <h1 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">
              Upload resume to tailor it
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-300 mb-8">
              Match your resume to any job description with AI
            </p>
            
            <ResumeUploader />
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              No resume file yet?{" "}
              <Link href="/build" className="font-semibold text-blue-600 hover:underline">
                Build one from scratch
              </Link>{" "}
              — it takes four steps and saves in this browser.
            </p>
          </div>
        </div>
      </main>
    );
  }

  async function runTailor() {
    if (!jdInput.trim()) return;
    setLoading(true);
    setError(null);
    setState((prev) => ({ ...prev, jd: jdInput }));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parsed: state.parsed, jd: jdInput, expand }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Tailoring failed");
      setState((prev) => ({ ...prev, tailoredResume: data }));
    } catch (e) {
      setError(e instanceof Error ? (e.name === "AbortError" ? "Request timed out. Please try again." : e.message) : "Tailoring failed. Please try again.");
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  const changes = state.tailoredResume?.changes ?? [];

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-white">
                <path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M14 2v6h6M8 13h8M8 17h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">Tailor to Job</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <UndoButton />
            <ResetButton />
            <DownloadButton />
          </div>
        </div>

        {/* JD input */}
        <div className="mb-8">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <label htmlFor="jd-input" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-3">
              Paste Job Description
            </label>
            <textarea
              id="jd-input"
              value={jdInput}
              onChange={(e) => setJdInput(e.target.value)}
              placeholder="Paste the job description here and we'll tailor your resume to match…"
              rows={5}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900/50 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 resize-none transition-all"
              aria-label="Job description input"
            />
            <label className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={expand}
                onChange={(e) => setExpand(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700 dark:text-slate-200">
                <span className="font-semibold">Add missing details</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Proposes skills and bullets the job asks for that your resume doesn&apos;t show. Everything new is marked NEW — accept only what is true for you.
                </span>
              </span>
            </label>
            <button
              type="button"
              onClick={runTailor}
              disabled={!jdInput.trim() || loading}
              className="mt-4 w-full px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {loading ? "Tailoring…" : state.tailoredResume ? "Re-tailor" : "Tailor Resume →"}
            </button>
          </div>

          {error && (
            <div role="alert" className="mt-4 flex items-start gap-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-5 py-4 text-sm text-red-700 dark:text-red-300">
              <span className="shrink-0 text-lg">⚠</span>
              <span className="flex-1">{error}</span>
              <button onClick={runTailor} className="shrink-0 text-xs font-medium underline hover:no-underline">Retry</button>
            </div>
          )}
        </div>

        {/* Main content: diff + preview side by side */}
        <div className="flex flex-col xl:flex-row gap-8">
          {/* Changes list — only after tailoring */}
          {(changes.length > 0 || loading) && (
            <div className="xl:w-[480px] flex-shrink-0">
              <TailorDiff changes={changes} loading={loading} />
            </div>
          )}

          {/* Live resume preview — always shown once a resume is loaded */}
          <div className="flex-1 min-w-0 xl:sticky xl:top-6 xl:self-start">
            <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-300 uppercase tracking-wide mb-3">
              Live Preview
            </h2>
            <details className="mb-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3">
              <summary className="cursor-pointer text-[13px] font-semibold text-slate-700 dark:text-slate-200 list-none">
                Text style & page options
              </summary>
              <div className="pt-3">
                <TypographyControls />
              </div>
            </details>
            <ResumePreview
              resume={state.parsed}
              theme={state.selectedTheme}
              a4
              maxHeight="calc(100vh - 8rem)"
            />
          </div>
        </div>
      </div>
    </main>
  );
}