import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { ROLE_LIST } from "@/data/roles";

export const metadata: Metadata = {
  title: "Resume Examples by Job Role",
  description: "Browse ATS-friendly resume examples and writing guides for engineering, product, design, marketing, finance, healthcare, education, and other roles.",
  alternates: { canonical: "https://www.rawcv.com/resume-examples" },
};

export default function ResumeExamplesPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Resume examples", href: "/resume-examples" }]} />
        <header className="max-w-2xl py-6 sm:py-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Resume examples by job role</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
            Choose your role to see an editable example, relevant skills, achievement-focused bullets, and a practical writing guide.
          </p>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLE_LIST.map((role) => (
            <Link key={role.slug} href={`/resume-examples/${role.slug}`} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
              <span className="font-semibold">{role.title}</span>
              <span className="mt-2 block text-sm text-blue-600 dark:text-blue-400">View resume example →</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
