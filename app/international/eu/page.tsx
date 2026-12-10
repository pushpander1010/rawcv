import Link from "next/link";
import Script from "next/script";
import Breadcrumb from "@/components/Breadcrumb";
import CountryChecker from "@/components/CountryChecker";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EU / Europass Resume Format — Complete Guide & Template",
  description:
    "Learn EU and Europass CV structure, CEFR language levels, page length, photo conventions, and personal details, then convert your resume free with AI.",
  alternates: { canonical: "https://www.rawcv.com/international/eu" },
  openGraph: {
    title: "EU / Europass Resume Format — Complete Guide",
    description:
      "Everything you need to write a European CV: photo, languages, personal info, section order, and Europass conventions. Convert your resume for free.",
    url: "https://www.rawcv.com/international/eu",
    type: "article",
    images: [{ url: "https://www.rawcv.com/og-image.png", width: 1200, height: 630, alt: "EU / Europass Resume Format Guide" }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "EU / Europass Resume Format — Complete Guide",
  description:
    "Learn EU and Europass resume structure, CEFR language levels, page length, and country-specific photo and personal-detail conventions.",
  author: { "@type": "Organization", name: "rawcv" },
  publisher: { "@type": "Organization", name: "rawcv", url: "https://www.rawcv.com" },
  url: "https://www.rawcv.com/international/eu",
  datePublished: "2026-07-01",
  dateModified: "2026-12-10",
  mainEntityOfPage: "https://www.rawcv.com/international/eu",
};

const SECTION_ORDER = [
  { num: 1, title: "Personal Information", desc: "Start with name, phone, email, and location. Address, nationality, date of birth, and other personal details are optional and country-dependent; marital status is usually unnecessary." },
  { num: 2, title: "Professional Photo", desc: "Photo practices vary across Europe. If you include one, use a professional headshot with a neutral background; otherwise a photo-free CV is appropriate for many employers." },
  { num: 3, title: "Professional Summary", desc: "A 3-5 line overview of your career, key skills, and what you bring to the role. Tailor it to the specific job posting." },
  { num: 4, title: "Work Experience", desc: "Reverse chronological order. Include company name, job title, dates, and 3-5 descriptive bullet points per role. EU style values detailed context over ultra-concise bullets." },
  { num: 5, title: "Education", desc: "Degree, institution, graduation year, and relevant coursework or thesis topics if applicable." },
  { num: 6, title: "Languages", desc: "List relevant languages with a CEFR level (A1-C2) or an honest descriptor. Languages are especially useful for international and multilingual roles, but are not mandatory for every CV." },
  { num: 7, title: "Skills", desc: "Technical skills, tools, certifications, and competencies relevant to the role." },
  { num: 8, title: "Interests & Volunteer Work", desc: "Optional but valued in European CVs. Include relevant hobbies or volunteer experience that demonstrate soft skills or cultural fit." },
];

const FAQ_ITEMS = [
  { q: "Do I need a photo on my EU resume?", a: "Not universally. Photo conventions differ by country, industry, and employer. Follow the vacancy instructions; if you include a photo, use a clean headshot with a neutral background." },
  { q: "What CEFR level should I list for my languages?", a: "Be honest about your proficiency. A1-A2 = basic, B1-B2 = intermediate, C1-C2 = advanced/native. If you're unsure, test yourself on the CEFR self-assessment grid or take an official language test." },
  { q: "How long should an EU resume be?", a: "One or two focused pages are common. Detailed academic or senior-level CVs can be longer when the additional content is relevant." },
  { q: "What is the Europass format?", a: "Europass is a standardized CV framework created by the European Commission. It structures personal information, experience, languages, and skills; a photo is optional." },
  { q: "Can I use rawcv to convert my resume to EU format?", a: "Yes — rawcv offers AI-powered format conversion. Upload your resume, select the EU format, and our AI will restructure your content to match European conventions while preserving all your factual information." },
];

export default function EUFormatPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Script id="eu-format-article" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Script id="eu-format-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Hero */}
      <section className="bg-slate-50 dark:bg-slate-800 px-6 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "International", href: "/international" }, { label: "EU Format", href: "/international/eu" }]} />
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">🇪🇺</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              EU / Europass Resume Format
            </h1>
          </div>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            European CV conventions vary. Europass provides a structured reverse-chronological format with languages and skills; photo and personal-detail choices should follow the country and employer.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link href="/international" className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20">
              Convert Your Resume →
            </Link>
            <Link href="/how-to" className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800 dark:bg-slate-800 transition-colors">
              How to Use rawcv
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 pb-20 -mt-4 space-y-12">
        <CountryChecker country="eu" />
        {/* Key Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Typical Pages", value: "1–3", icon: "" },
            { label: "Photo", value: "Varies", icon: "" },
            { label: "Languages", value: "CEFR Levels", icon: "" },
            { label: "Personal Info", value: "Optional", icon: "" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-center">

              <p className="text-lg font-bold text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-300">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Section Order */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Section Order</h2>
          <p className="text-sm text-slate-500 dark:text-slate-300 mb-6">Use this common structure as a starting point, then adapt it to the country, employer, and role.</p>
          <div className="space-y-4">
            {SECTION_ORDER.map((section) => (
              <div key={section.num} className="flex gap-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                <div className="shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 text-sm font-bold flex items-center justify-center">
                  {section.num}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{section.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{section.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CEFR Levels */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-md">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">CEFR Language Levels Explained</h2>
          <div className="space-y-3">
            {[
              { level: "A1-A2", label: "Basic", desc: "Can understand and use everyday expressions. Can introduce yourself and handle simple interactions." },
              { level: "B1-B2", label: "Intermediate", desc: "Can deal with most travel situations. Can produce connected text and explain opinions. B2 is often sufficient for professional communication, but requirements vary." },
              { level: "C1-C2", label: "Advanced", desc: "Can use language flexibly for social, academic, and professional purposes. C2 is near-native proficiency." },
            ].map((item) => (
              <div key={item.level} className="flex gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
                <span className="shrink-0 px-3 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 text-xs font-bold self-start">
                  {item.level}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tips */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-md">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">EU Resume Tips</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide mb-2">Do</p>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <li>• Include a professional photo only when appropriate or requested</li>
                <li>• List languages with CEFR levels</li>
                <li>• Add nationality or date of birth only when customary and relevant</li>
                <li>• Use enough detail to prove relevance without adding filler</li>
                <li>• Include volunteer work and interests</li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-red-600 dark:text-red-300 uppercase tracking-wide mb-2">Avoid</p>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <li>• Don&apos;t make bullets so brief that your contribution is unclear</li>
                <li>• Don&apos;t omit relevant language skills for international roles</li>
                <li>• Don&apos;t use unprofessional selfies as your photo</li>
                <li>• Don&apos;t add pages just to appear more experienced</li>
                <li>• Don&apos;t forget to tailor your summary to each application</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQ_ITEMS.map((item, i) => (
              <details key={i} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden group">
                <summary className="px-5 py-4 cursor-pointer text-sm font-bold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800 transition-colors list-none flex items-center justify-between">
                  {item.q}
                  <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 group-open:rotate-180 transition-transform shrink-0 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 pb-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-3xl bg-brand-600 p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-2">Ready to build your EU resume?</h2>
          <p className="text-sm text-brand-100 mb-6 max-w-lg mx-auto">Upload your resume and convert it to EU format with AI. Your content stays intact — only structure and conventions change.</p>
          <Link href="/international" className="inline-block px-6 py-3 rounded-xl bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 text-sm font-bold hover:bg-brand-50 transition-colors shadow-lg">
            Convert to EU Format →
          </Link>
        </section>
      </div>
    </main>
  );
}