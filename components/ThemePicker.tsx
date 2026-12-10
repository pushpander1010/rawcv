"use client";

import type { ThemeId } from "@/types";
import { useResume } from "@/context/ResumeContext";

import { THEMES } from "@/data/themes";

interface Props {
  onSelect?: (themeId: ThemeId) => void;
}

export default function ThemePicker({ onSelect }: Props) {
  const { state, setState } = useResume();

  function handleSelect(id: ThemeId) {
    setState((prev) => ({ ...prev, selectedTheme: id }));
    onSelect?.(id);
  }

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
      role="listbox"
      aria-label="Resume themes"
    >
      {THEMES.map((theme) => {
        const isSelected = state.selectedTheme === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => handleSelect(theme.id)}
            className={`group relative rounded-lg border p-2 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white ${
              isSelected
                ? "border-slate-900 dark:border-white ring-1 ring-slate-900 dark:ring-white bg-white dark:bg-slate-900"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-500"
            }`}
          >
            {/* Miniature paper */}
            <div
              className="relative h-[52px] rounded overflow-hidden border border-black/5"
              style={{ background: theme.paper }}
            >
              <div className="px-2 pt-2">
                <div className="h-1.5 w-3/4 rounded-sm" style={{ background: theme.ink, opacity: 0.85 }} />
                <div className="mt-1 h-1 w-1/2 rounded-sm" style={{ background: theme.accent }} />
                <div className="mt-1.5 h-1 w-full rounded-sm" style={{ background: theme.ink, opacity: 0.16 }} />
                <div className="mt-1 h-1 w-5/6 rounded-sm" style={{ background: theme.ink, opacity: 0.16 }} />
                <div className="mt-1 h-1 w-2/3 rounded-sm" style={{ background: theme.ink, opacity: 0.16 }} />
              </div>
              {isSelected && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-white dark:text-slate-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-1">
              <span className="text-[12px] font-semibold text-slate-900 dark:text-white truncate">{theme.name}</span>
            </div>
            <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">{theme.note}</span>
          </button>
        );
      })}
    </div>
  );
}
