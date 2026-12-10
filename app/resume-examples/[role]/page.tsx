import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import HowToSchema from "@/components/HowToSchema";
import RoleExampleCTA from "@/components/RoleExampleCTA";
import { ROLE_DATA } from "@/data/roles";
import type { ParsedResume } from "@/types";

interface Props {
  params: Promise<{ role: string }>;
}

export function generateStaticParams() {
  return Object.keys(ROLE_DATA).map((role) => ({ role }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { role: slug } = await params;
  const role = ROLE_DATA[slug];
  if (!role) return { title: "Resume Example" };

  const url = `https://www.rawcv.com/resume-examples/${slug}`;
  const title = `${role.title} Resume Example`;
  const description = `Use an editable ${role.title} resume example with relevant skills, achievement-focused bullets, and a practical ATS-friendly writing guide.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      images: [{ url: "https://www.rawcv.com/resume_guide_illustration.jpg", width: 1280, height: 698, alt: `${role.title} resume guide` }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["https://www.rawcv.com/resume_guide_illustration.jpg"] },
  };
}

function exampleResume(role: (typeof ROLE_DATA)[string]): ParsedResume {
  return {
    contact: { name: "", email: "" },
    summary: role.summary,
    experience: role.experience.map((exp) => {
      const [startDate = "", endDate = "Present"] = exp.dates.split(/\s+-\s+/);
      return { company: exp.company, title: exp.title, startDate, endDate, bullets: [...exp.bullets] };
    }),
    education: [],
    skills: [...role.skills],
    sectionOrder: ["summary", "experience", "education", "skills"],
  };
}

export default async function ResumeExamplePage({ params }: Props) {
  const { role: slug } = await params;
  const role = ROLE_DATA[slug];
  if (!role) notFound();

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <HowToSchema
        name={`How to use this ${role.title} resume example`}
        description="Use this resume example to build your own in four steps."
        steps={[
          { name: "Review the example", text: "Study the sample resume format for this role." },
          { name: "Open it in the builder", text: "Load the example as editable starting content." },
          { name: "Replace the sample details", text: "Use your own accurate experience and achievements." },
          { name: "Tailor and download", text: "Tailor it to the job and download as a PDF." },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Resume examples", href: "/resume-examples" }, { label: role.title, href: `/resume-examples/${slug}` }]} />
      </div>

      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">Resume example &amp; guide</p>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight leading-tight">{role.title} Resume Example</h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Edit this ATS-friendly sample, replace the fictional details with your own experience, and tailor it to your next application.
            </p>
            <div className="mt-6"><RoleExampleCTA resume={exampleResume(role)} roleTitle={role.title} /></div>
          </div>
          <div className="md:col-span-4 hidden md:block">
            <Image src="/resume_guide_illustration.jpg" alt={`${role.title} resume guide illustration`} width={1280} height={698} priority className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
          <section aria-labelledby="role-guide">
            <h2 id="role-guide" className="text-2xl font-bold">How to write a {role.title} resume</h2>
            <div className="mt-5 space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              <div><h3 className="font-semibold text-slate-900 dark:text-white">01. Write a specific summary</h3><p className="mt-1">Lead with your experience, strongest specialisation, and one measurable result that matches the role.</p></div>
              <div><h3 className="font-semibold text-slate-900 dark:text-white">02. Prioritise relevant skills</h3><p className="mt-1">Mirror accurate skills from the job description and group tools or methods logically. Do not add keywords you cannot defend in an interview.</p></div>
              <div><h3 className="font-semibold text-slate-900 dark:text-white">03. Show outcomes, not duties</h3><p className="mt-1">Use real numbers for scale, speed, quality, revenue, cost, or customer impact. Estimate conservatively when exact figures are unavailable.</p></div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6" aria-labelledby="indian-guide">
            <h2 id="indian-guide" className="text-xl font-bold">{role.title} career guide for Indian professionals</h2>
            <div className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed space-y-4">
              {role.seoContent.split("\n\n").map((paragraph, i) => <p key={i}>{paragraph.trim()}</p>)}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5" aria-label={`${role.title} fictional resume sample`}>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div><div className="font-bold">SAMPLE CANDIDATE</div><div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Fictional content — replace every detail</div></div>
              <span className="rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300">Editable example</span>
            </div>
            <section><h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Professional Summary</h2><p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{role.summary}</p></section>
            <section className="mt-5"><h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Skills</h2><div className="mt-2 flex flex-wrap gap-1.5">{role.skills.map((skill) => <span key={skill} className="rounded border border-slate-200 dark:border-slate-700 px-2 py-1 text-[10px] text-slate-700 dark:text-slate-200">{skill}</span>)}</div></section>
            <section className="mt-5"><h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Work Experience</h2><div className="mt-3 space-y-4">{role.experience.map((exp, index) => <div key={index}><div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs font-semibold"><span>{exp.title} · {exp.company}</span><span className="text-slate-500 dark:text-slate-400">{exp.dates}</span></div><ul className="mt-2 list-disc pl-4 space-y-1">{exp.bullets.map((bullet, bulletIdx) => <li key={bulletIdx} className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{bullet}</li>)}</ul></div>)}</div></section>
          </div>
        </aside>
      </div>

      <nav className="mx-auto max-w-6xl px-4 sm:px-6 pb-14" aria-label="Other resume examples">
        <h2 className="text-lg font-bold">Other resume examples</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(ROLE_DATA).filter(([key]) => key !== slug).map(([key, item]) => <Link key={key} href={`/resume-examples/${key}`} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium hover:border-slate-400 dark:hover:border-slate-600 transition-colors">{item.title}</Link>)}
        </div>
      </nav>
    </main>
  );
}
