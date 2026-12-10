import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ARTICLE_LIST, articlePublishedISO } from "@/data/articles";

export const metadata: Metadata = {
  title: "Career Guides & Resume Tips",
  description: "Practical resume, ATS, job-match, and career guides from rawcv. Learn actionable ways to improve your resume and job applications.",
  alternates: { canonical: "https://www.rawcv.com/blog" },
};

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
        <header className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center mb-12">
          <div className="md:col-span-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">rawcv Blog</p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Resume &amp; career guides</h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Practical advice to improve your resume, pass applicant filters, and make every job application more relevant.
            </p>
          </div>
          <div className="md:col-span-5 hidden md:block">
            <Image
              src="/blog_illustration.jpg"
              alt="Resume strategy guide illustration"
              width={1280}
              height={698}
              priority
              className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800"
            />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ARTICLE_LIST.map((post) => (
            <article key={post.slug} className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{post.category}</span>
                <time dateTime={articlePublishedISO(post.date)}>{post.date}</time>
              </div>
              <h2 className="mt-4 text-lg font-bold leading-snug">
                <Link href={`/blog/${post.slug}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{post.description}</p>
              <div className="mt-5 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">{post.readTime}</span>
                <Link href={`/blog/${post.slug}`} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline" aria-label={`Read ${post.title}`}>
                  Read guide →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
