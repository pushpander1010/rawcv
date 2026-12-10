"use client";

import { useRouter } from "next/navigation";
import { useResume } from "@/context/ResumeContext";
import type { ParsedResume } from "@/types";

export default function RoleExampleCTA({ resume, roleTitle }: { resume: ParsedResume; roleTitle: string }) {
  const router = useRouter();
  const { setState } = useResume();

  function openExample() {
    setState((prev) => ({
      ...prev,
      raw: "",
      parsed: resume,
      atsResult: null,
      relevanceResult: null,
      suggestions: [],
      enhancements: [],
      tailoredResume: null,
      selectedTheme: "classic",
      selectedFormat: "general",
      jd: "",
      chatMessages: [],
      userPhoto: null,
    }));
    router.push("/build");
  }

  return (
    <button
      type="button"
      onClick={openExample}
      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
      aria-label={`Use the ${roleTitle} resume example in the builder`}
    >
      Use this example in the builder →
    </button>
  );
}
