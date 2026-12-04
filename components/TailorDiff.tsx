"use client";

import React, { useState } from "react";
import { useResume } from "@/context/ResumeContext";
import type { TailorChange } from "@/types";
import AILoader from "@/components/AILoader";

// ─── Section badge ────────────────────────────────────────────────────────────

const SECTION_COLORS: Record<string, string> = {
  experience: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200",
  summary: "bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200",
  skills: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-200",
  projects: "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-200",
  certifications: "bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-200",
};

function SectionBadge({ section }: { section: string }) {
  const style =
    SECTION_COLORS[section.toLowerCase()] ??
    "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300";
  return (
    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${style}`}>
      {section}
    </span>
  );
}

// ─── Single change card ───────────────────────────────────────────────────────

interface ChangeCardProps {
  change: TailorChange;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (id: string, value: string) => void;
}

function ChangeCard({ change, onAccept, onReject, onEdit }: ChangeCardProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(change.tailored);

  function handleSaveEdit() {
    onEdit(change.id, editValue);
    setEditing(false);
  }

  const isDecided = change.accepted !== false || change.accepted === false;

  return (
    <li className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <SectionBadge section={change.section} />
          {change.isAddition && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white tracking-wide">
              NEW
            </span>
          )}
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono truncate max-w-[200px]">
            {change.field}
          </span>
        </div>

        {/* Status / action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {change.accepted ? (
            <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Accepted
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onAccept(change.id)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => onReject(change.id)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                Reject
              </button>
              {!editing && (
                <button
                  type="button"
                  onClick={() => { setEditValue(change.tailored); setEditing(true); }}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/20 dark:bg-blue-950/30 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Edit
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Diff body */}
      <div className="px-4 py-3 space-y-3">
        <div>
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
            Original
          </p>
          {change.original?.trim() ? (
            <p className="text-sm text-slate-600 dark:text-slate-300 bg-red-50 dark:bg-red-950/30 border border-red-100 rounded-lg px-3 py-2 leading-relaxed">
              {change.original}
            </p>
          ) : (
            <p className="text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 leading-relaxed">
              Not in your resume yet — only accept this if it is true for you.
            </p>
          )}
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
            Tailored
          </p>
          {editing ? (
            <div className="space-y-2">
              <textarea
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-blue-300 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                aria-label="Edit tailored text"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-700 dark:text-slate-200 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 rounded-lg px-3 py-2 leading-relaxed">
              {change.tailored}
            </p>
          )}
          {change.reason && (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {change.reason}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

// ─── TailorDiff ───────────────────────────────────────────────────────────────

interface TailorDiffProps {
  changes: TailorChange[];
  loading?: boolean;
}

export default function TailorDiff({ changes, loading = false }: TailorDiffProps) {
  const { setState, pushUndo } = useResume();
  const showLoader = loading;

  function updateChange(id: string, patch: Partial<TailorChange>) {
    setState((prev) => {
      if (!prev.tailoredResume) return prev;
      const updatedChanges = prev.tailoredResume.changes.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      );
      return {
        ...prev,
        tailoredResume: { ...prev.tailoredResume, changes: updatedChanges },
      };
    });
  }

  function handleAccept(id: string) {
    const change = changes.find((c) => c.id === id);
    if (!change) return;

    pushUndo();
    setState((prev) => {
      if (!prev.parsed || !prev.tailoredResume) return prev;
      const parsed = JSON.parse(JSON.stringify(prev.parsed));
      const f = change.field;
      const section = (change.section ?? "").toLowerCase();

      if (section === "summary" && f === "summary") {
        parsed.summary = change.tailored;

      } else if (section === "experience") {
        const titleMatch = f.match(/^experience\[(\d+)\]\.title$/);
        const bulletMatch = f.match(/^experience\[(\d+)\]\.bullets\[(\d+)\]$/);
        if (titleMatch) {
          const ei = parseInt(titleMatch[1], 10);
          if (parsed.experience[ei]) parsed.experience[ei].title = change.tailored;
        } else if (bulletMatch) {
          const ei = parseInt(bulletMatch[1], 10);
          const bi = parseInt(bulletMatch[2], 10);
          if (!parsed.experience[ei]) { /* skip */ }
          else if (parsed.experience[ei].bullets[bi] !== undefined)
            parsed.experience[ei].bullets[bi] = change.tailored;
          else if (bi === parsed.experience[ei].bullets.length)
            parsed.experience[ei].bullets.push(change.tailored); // NEW bullet appended
        }

      } else if (section === "skills" && f === "skills") {
        try { parsed.skills = JSON.parse(change.tailored); } catch { /* skip */ }

      } else if (section === "projects") {
        const nameMatch = f.match(/^projects\[(\d+)\]\.name$/);
        const descMatch = f.match(/^projects\[(\d+)\]\.description$/);
        const techMatch = f.match(/^projects\[(\d+)\]\.technologies$/);
        if (nameMatch) {
          const pi = parseInt(nameMatch[1], 10);
          if (parsed.projects?.[pi]) parsed.projects[pi].name = change.tailored;
        } else if (descMatch) {
          const pi = parseInt(descMatch[1], 10);
          if (parsed.projects?.[pi]) parsed.projects[pi].description = change.tailored;
        } else if (techMatch) {
          const pi = parseInt(techMatch[1], 10);
          try {
            if (parsed.projects?.[pi]) parsed.projects[pi].technologies = JSON.parse(change.tailored);
          } catch { /* skip */ }
        }

      } else if (section === "certifications" && f === "certifications") {
        try { parsed.certifications = JSON.parse(change.tailored); } catch { /* skip */ }
      }

      const updatedChanges = prev.tailoredResume.changes.map((c) =>
        c.id === id ? { ...c, accepted: true } : c
      );

      return {
        ...prev,
        parsed,
        tailoredResume: { ...prev.tailoredResume, changes: updatedChanges },
      };
    });
  }

  function handleReject(id: string) {
    updateChange(id, { accepted: false });
  }

  function handleEdit(id: string, value: string) {
    updateChange(id, { tailored: value });
  }

  if (showLoader) {
    return (
      <section aria-label="Tailored changes" className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <AILoader type="tailor" />
      </section>
    );
  }

  if (changes.length === 0) {
    return (
      <section aria-label="Tailored changes">
        <p className="text-sm text-slate-500 dark:text-slate-300 text-center py-6">
          No tailored changes available. Run tailoring to generate suggestions.
        </p>
      </section>
    );
  }

  const acceptedCount = changes.filter((c) => c.accepted).length;

  return (
    <section aria-label="JD-Tailored Changes">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
          Tailored Changes
          <span className="ml-2 text-sm font-normal text-slate-400 dark:text-slate-500">
            ({changes.length})
          </span>
        </h2>
        {acceptedCount > 0 && (
          <span className="text-xs text-emerald-600 font-medium">
            {acceptedCount} accepted
          </span>
        )}
      </div>

      <ul className="space-y-3" aria-label="Tailored changes list">
        {changes.map((change) => (
          <ChangeCard
            key={change.id}
            change={change}
            onAccept={handleAccept}
            onReject={handleReject}
            onEdit={handleEdit}
          />
        ))}
      </ul>
    </section>
  );
}