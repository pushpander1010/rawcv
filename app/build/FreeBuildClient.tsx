"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type { ParsedResume, ThemeId } from "@/types";
import { useResume } from "@/context/ResumeContext";
import { RESUME_THEME_IDS } from "@/lib/theme-renderer";
import { scoreResume } from "@/lib/resume-score";
import { recommendedSectionOrder } from "@/lib/section-recommendation";
import { normalizeSectionOrder } from "@/lib/section-order";
import FreeResumeForm from "@/components/FreeResumeForm";
import ResumePreview from "@/components/ResumePreview";
import UndoButton from "@/components/UndoButton";
import ResumeUploader from "@/components/ResumeUploader";

function PanelLoading() {
  return <div className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">Loading…</div>;
}

const ThemePicker = dynamic(() => import("@/components/ThemePicker"), { loading: PanelLoading });
const TypographyControls = dynamic(() => import("@/components/TypographyControls"), { loading: PanelLoading });
const FreeDownloadButton = dynamic(() => import("@/components/FreeDownloadButton"), { loading: PanelLoading });
const FreeATSChecker = dynamic(() => import("@/components/FreeATSChecker"), { loading: PanelLoading });
const JobMatchPanel = dynamic(() => import("@/components/JobMatchPanel"), { loading: PanelLoading });

type Panel = "design" | "download" | null;
type DesignTab = "templates" | "type";
type Tab = "preview" | "review";

export default function FreeBuildClient() {
  const { state, setState, pushUndo, isHydrated } = useResume();
  const resume = state.parsed;
  const selectedTheme = state.selectedTheme;
  const [panel, setPanel] = useState<Panel>(null);
  const [designTab, setDesignTab] = useState<DesignTab>("templates");
  const [tab, setTab] = useState<Tab>("preview");

  function onPreviewTabKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? "preview" : event.key === "End" ? "review" : tab === "preview" ? "review" : "preview";
    setTab(next);
    requestAnimationFrame(() => document.getElementById(`builder-tab-${next}`)?.focus());
  }
  const [a4Preview, setA4Preview] = useState(true);
  const review = useMemo(() => scoreResume(resume), [resume]);
  const reviewScore = review.score;

  // Apply the standard layout for this career stage unless the user has
  // explicitly reordered sections. This is what makes a student resume put
  // Education first and an experienced resume put Experience/Skills first.
  useEffect(() => {
    if (!isHydrated || !resume || resume.sectionOrderCustomized) return;
    const current = normalizeSectionOrder(resume.sectionOrder);
    const recommended = recommendedSectionOrder(resume);
    if (JSON.stringify(current) !== JSON.stringify(recommended)) {
      setState((prev) =>
        prev.parsed ? { ...prev, parsed: { ...prev.parsed, sectionOrder: recommended } } : prev
      );
    }
  }, [isHydrated, resume, setState]);

  // Honour /build?theme=atlas links from the template gallery.
  const searchParams = useSearchParams();
  const appliedQueryTheme = useRef(false);
  useEffect(() => {
    if (!isHydrated || appliedQueryTheme.current) return;
    const requested = searchParams.get("theme") as ThemeId | null;
    if (requested && RESUME_THEME_IDS.includes(requested)) {
      appliedQueryTheme.current = true;
      setState((prev) => (prev.selectedTheme === requested ? prev : { ...prev, selectedTheme: requested }));
    }
  }, [isHydrated, searchParams, setState]);

  const handleResumeChange = useCallback(
    (newResume: ParsedResume) => {
      setState((prev) => ({ ...prev, parsed: newResume }));
    },
    [setState]
  );

  const togglePanel = (next: Exclude<Panel, null>) =>
    setPanel((prev) => (prev === next ? null : next));

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-slate-300 border-t-slate-900 dark:border-slate-700 dark:border-t-white mb-3" />
          <p className="text-[13px] text-slate-500 dark:text-slate-400">Opening your draft…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)] gap-7 xl:gap-10 items-start">
      {/* ── Editor ─────────────────────────────────────────────────────────── */}
      <div id="edit-resume" className="order-2 lg:order-1 min-w-0 scroll-mt-24">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Edit your resume</h2>
          <span className="text-[11.5px] text-slate-400 dark:text-slate-500">Saved in this browser</span>
        </div>

        {/* Two ways in: import an existing file, or keep typing below */}
        <details className="mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden group">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 shrink-0">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 16V4m0 0L7 9m5-5l5 5M4 20h16" />
              </svg>
            </span>
            <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Already have a resume? Import it
            </span>
            <span className="text-[11.5px] text-slate-400 dark:text-slate-500 hidden sm:inline">
              fills this form for you
            </span>
            <svg className="ml-auto h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <div className="border-t border-slate-100 dark:border-slate-800 p-4">
            <ResumeUploader redirectTo={null} />
            <p className="mt-3 text-[11.5px] text-slate-500 dark:text-slate-400">
              Or skip the upload and type straight into the fields below — both paths end in the same editor.
            </p>
          </div>
        </details>
        <FreeResumeForm onResumeChange={handleResumeChange} initialResume={resume || undefined} />
      </div>

      {/* ── Preview ────────────────────────────────────────────────────────── */}
      <div className="order-1 lg:order-2 min-w-0 lg:sticky lg:top-[80px]">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5" role="tablist" aria-label="Preview mode" onKeyDown={onPreviewTabKeyDown}>
              {([
                { id: "preview", label: "Preview" },
                { id: "review", label: `Check · ${reviewScore}` },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                                      id={`builder-tab-${t.id}`}
                                      aria-selected={tab === t.id}
                                      aria-controls="builder-panel"
                                      tabIndex={tab === t.id ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 rounded-md text-[12.5px] font-semibold transition-colors ${
                    tab === t.id
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-1.5">
              <a
                href="#edit-resume"
                className="lg:hidden h-8 px-2.5 rounded-md border border-slate-200 dark:border-slate-700 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center"
              >
                Edit
              </a>
              <button
                type="button"
                onClick={() => togglePanel("design")}
                aria-expanded={panel === "design"}
                className={`h-8 px-3 rounded-md border text-[12px] font-semibold transition-colors ${
                  panel === "design"
                    ? "border-slate-900 dark:border-white text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800"
                    : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                Design
              </button>
              <button
                type="button"
                onClick={() => togglePanel("download")}
                aria-expanded={panel === "download"}
                className="h-8 px-3 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[12px] font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
              >
                Download
              </button>
            </div>
          </div>

          {/* Flyout panel */}
          {panel && (
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 p-3.5">
              {panel === "design" && (
                <div>
                  <div className="flex gap-1 mb-3">
                    {([
                      { id: "templates", label: "Templates" },
                      { id: "type", label: "Type & spacing" },
                    ] as const).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDesignTab(t.id)}
                        className={`px-2.5 py-1 rounded-md text-[11.5px] font-semibold ${
                          designTab === t.id
                            ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  {designTab === "templates" ? (
                    <div className="max-h-[420px] overflow-y-auto pr-1">
                      <ThemePicker
                        onSelect={(themeId: ThemeId) => {
                          setState((prev) => ({ ...prev, selectedTheme: themeId }));
                        }}
                      />
                    </div>
                  ) : (
                    <div className="max-w-sm">
                      <TypographyControls />
                    </div>
                  )}
                </div>
              )}
              {panel === "download" && (
                <div className="max-w-sm">
                  <FreeDownloadButton
                    resume={resume}
                    theme={selectedTheme}
                    typography={state.typography}
                  />
                </div>
              )}
            </div>
          )}

          <div id="builder-panel" role="tabpanel" aria-labelledby={`builder-tab-${tab}`}>
          {tab === "preview" ? (
            <>
              <div className="bg-slate-200/70 dark:bg-slate-950 p-3 sm:p-5">
                <div className="rounded-lg overflow-hidden ring-1 ring-black/5">
                  <ResumePreview
                    resume={resume ?? {
                      contact: { name: "", email: "" },
                      summary: "",
                      experience: [],
                      education: [],
                      skills: [],
                    }}
                    theme={selectedTheme}
                    a4={a4Preview}
                    maxHeight="calc(100vh - 230px)"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3.5 py-2.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={a4Preview}
                    onChange={(e) => setA4Preview(e.target.checked)}
                    className="w-3.5 h-3.5 rounded accent-slate-900 dark:accent-white"
                  />
                  A4 pages
                </label>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span>ATS-friendly text</span>
                {resume && <span className="ml-auto"><UndoButton /></span>}
              </div>
            </>
          ) : (
            <div className="p-4 sm:p-5 space-y-7 max-h-[calc(100vh-180px)] overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Resume review</h2>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    A deterministic review against the patterns behind big-tech screens. Nothing is uploaded.
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {review.band} · {reviewScore}%
                </span>
              </div>

              <JobMatchPanel />

              <section className="pt-5 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3">
                  Big-tech resume score
                </h3>
                <FreeATSChecker resume={resume} />
              </section>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">Want AI-level feedback?</p>
                <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-1 mb-3">
                  Score your resume, match it to a real job description, and rewrite weak bullets.
                </p>
                <a
                  href="/analyze"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-900 dark:text-white underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600"
                >
                  Open the analyzer
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
