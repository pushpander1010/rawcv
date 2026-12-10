"use client";

import React, { useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useResume } from "@/context/ResumeContext";
import { useToast } from "@/components/Toast";
import type { ParsedResume } from "@/types";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt"];
const ALLOWED_MIME = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

interface ResumeUploaderProps {
  /** Where to send the user after a successful parse. `null` keeps them on the current page. */
  redirectTo?: string | null;
}

export default function ResumeUploader({ redirectTo = "/analyze" }: ResumeUploaderProps) {
  const router = useRouter();
  const { state, setState, pushUndo } = useResume();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [recoveryRaw, setRecoveryRaw] = useState("");

  const hasResume = !!state.parsed;

  function validateFile(file: File): string | null {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    const validType = ALLOWED_MIME.includes(file.type) || ALLOWED_EXTENSIONS.includes(ext);
    if (!validType) {
      return "Unsupported file format. Please upload a PDF, DOCX, or TXT file.";
    }
    if (file.size > MAX_SIZE) {
      return "File exceeds the 5 MB size limit. Please upload a smaller file.";
    }
    return null;
  }

  const parseAndLoad = useCallback(
    async (file: File) => {
      setLoading(true);
      setPendingFile(null);
      setRecoveryRaw("");
      try {
        const form = new FormData();
        form.append("file", file);

        const res = await fetch("/api/parse", { method: "POST", body: form });
        const data = await res.json();

        if (!res.ok || data.error) {
          if (typeof data.raw === "string" && data.raw.length > 0) {
            setRecoveryRaw(data.raw);
            setState((prev) => ({ ...prev, raw: data.raw }));
            showToast("AI could not structure the resume. Your extracted text is safe — open chat to continue.", "error");
          } else {
            showToast(data.message ?? "Failed to parse resume. Please try again.", "error");
          }
          return;
        }

        pushUndo();

        setState((prev) => ({
          ...prev,
          raw: data.raw,
          parsed: data.parsed as ParsedResume,
          atsResult: null,
          relevanceResult: null,
          suggestions: [],
          enhancements: [],
          tailoredResume: null,
        }));

        if (redirectTo) router.push(redirectTo);
      } catch {
        showToast("Something went wrong. Please try again.", "error");
      } finally {
        setLoading(false);
      }
    },
    [setState, pushUndo, router, showToast, redirectTo]
  );

  const handleFile = useCallback(
    async (file: File) => {
      const error = validateFile(file);
      if (error) {
        showToast(error, "error");
        return;
      }
      if (hasResume) {
        setPendingFile(file);
        return;
      }
      await parseAndLoad(file);
    },
    [hasResume, parseAndLoad, showToast]
  );

  function recoverInChat() {
    setState((prev) => ({ ...prev, raw: recoveryRaw, chatMessages: [] }));
    router.push("/chat");
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };
  const onDragLeave = () => setDragging(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  return (
    <>
      <div
      role="button"
      tabIndex={0}
      aria-label="Upload resume — drag and drop or click to browse"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => !loading && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !loading) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`
        relative flex flex-col items-center justify-center gap-4
        border-2 border-dashed rounded-3xl p-12 cursor-pointer
        transition-all duration-200 select-none
        ${dragging ? "border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-inner" : "border-slate-300 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/30"}
        ${loading ? "pointer-events-none opacity-60" : ""}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        className="sr-only"
        onChange={onInputChange}
        aria-hidden="true"
      />

      {loading ? (
        <>
          <svg
            className="animate-spin h-10 w-10 text-brand-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <p className="text-sm text-slate-500 dark:text-slate-300">Parsing your resume…</p>
        </>
      ) : (
        <>
          <div className="p-3 bg-brand-50 dark:bg-brand-950/30 rounded-2xl text-brand-600 shadow-sm border border-brand-100 dark:border-brand-800/50">
            <svg
              className="h-8 w-8"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 16v-8m0 0-3 3m3-3 3 3M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1"
              />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Drag &amp; drop your resume here
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-300 mt-1.5">
              or <span className="text-brand-600 font-medium hover:underline">browse files</span>
            </p>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">
            PDF, DOCX, or TXT · max 5 MB
          </p>
        </>
      )}
    </div>

    {recoveryRaw && !loading && (
      <div className="mt-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-3 text-center">
        <p className="text-xs text-amber-800 dark:text-amber-200">The file text was extracted, but AI structuring failed. Continue with the text prefilled in chat.</p>
        <button type="button" onClick={recoverInChat} className="mt-2 min-h-10 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-slate-900">Continue in chat</button>
      </div>
    )}

    {pendingFile && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6 max-w-sm w-full">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
            Replace current resume?
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-300 mb-5">
            You have a resume loaded with edits. Uploading <span className="font-medium text-slate-700 dark:text-slate-200">{pendingFile.name}</span> will replace it. Your current version will be saved to undo history.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => parseAndLoad(pendingFile)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              Yes, replace
            </button>
            <button
              type="button"
              onClick={() => setPendingFile(null)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}