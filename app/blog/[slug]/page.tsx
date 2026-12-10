import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import {
  ARTICLES,
  ARTICLE_LIST,
  ARTICLE_SEO_TITLES,
  articleModifiedISO,
  articlePublishedISO,
} from "@/data/articles";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return Object.keys(ARTICLES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES[slug];
  if (!article) return {};

  const url = `https://www.rawcv.com/blog/${slug}`;
  const title = ARTICLE_SEO_TITLES[slug] ?? article.title;
  const image = `${url}/opengraph-image`;

  return {
    title,
    description: article.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description: article.description,
      publishedTime: articlePublishedISO(article.date),
      modifiedTime: articleModifiedISO(slug),
      images: [{ url: image, width: 1200, height: 630, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: article.description,
      images: [image],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = ARTICLES[slug];
  if (!article) notFound();

  const url = `https://www.rawcv.com/blog/${slug}`;
  const published = articlePublishedISO(article.date);
  const modified = articleModifiedISO(slug);
  const related = ARTICLE_LIST.filter(
    (post) => post.slug !== slug && post.category === article.category
  ).slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: { "@id": "https://www.rawcv.com/#organization" },
    publisher: { "@id": "https://www.rawcv.com/#organization" },
    datePublished: published,
    dateModified: modified,
    image: {
      "@type": "ImageObject",
      url: `${url}/opengraph-image`,
      width: 1200,
      height: 630,
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
            { label: article.title, href: `/blog/${slug}` },
          ]}
        />

        <header className="mb-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1 font-semibold text-slate-700 dark:text-slate-200">
              {article.category}
            </span>
            <time dateTime={published}>{article.date}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            {article.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {article.description}
          </p>

          <Image
            src={`/blog/${slug}/opengraph-image`}
            alt={article.title}
            width={1200}
            height={630}
            priority
            unoptimized
            className="mt-8 w-full rounded-xl border border-slate-200 dark:border-slate-800"
          />
        </header>

        <div className="font-serif prose prose-gray max-w-none text-base leading-relaxed space-y-6 text-slate-700 dark:text-slate-300">
          {article.content}
        </div>

        <section className="mt-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8" aria-labelledby="article-cta">
          <h2 id="article-cta" className="text-xl font-bold">Put these tips into action</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Build a clean resume, check its ATS score, and match it against a job description for free.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <Link href="/build" className="inline-flex items-center justify-center rounded-lg bg-slate-900 dark:bg-white px-5 py-3 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors">
              Start free builder
            </Link>
            <Link href="/analyze" className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              Upload &amp; analyze
            </Link>
          </div>
        </section>

        {related.length > 0 && (
          <nav className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-8" aria-label="Related articles">
            <h2 className="text-lg font-bold">Related guides</h2>
            <div className="mt-4 space-y-3">
              {related.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
                  <span className="font-semibold text-sm">{post.title}</span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{post.readTime}</span>
                </Link>
              ))}
            </div>
          </nav>
        )}
      </article>
    </main>
  );
}
