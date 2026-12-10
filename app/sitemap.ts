import type { MetadataRoute } from "next";
import { ARTICLE_LIST, articleModifiedISO } from "@/data/articles";
import { ROLE_LIST, ROLE_CONTENT_UPDATED_AT } from "@/data/roles";

const SITE_UPDATED_AT = "2026-12-10";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.rawcv.com";
  const u = (
    path: string,
    priority: number,
    lastModified = SITE_UPDATED_AT,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly"
  ) => ({ url: `${base}${path}`, lastModified, changeFrequency, priority });

  return [
    u("/", 1.0, SITE_UPDATED_AT, "weekly"),
    u("/build", 0.95, SITE_UPDATED_AT, "weekly"),
    u("/analyze", 0.95, SITE_UPDATED_AT, "weekly"),
    u("/tailor", 0.9, SITE_UPDATED_AT, "weekly"),
    u("/chat", 0.9, SITE_UPDATED_AT, "weekly"),
    u("/cover-letter", 0.9, SITE_UPDATED_AT, "weekly"),
    u("/resume-templates", 0.85),
    u("/resume-examples", 0.85),
    ...ROLE_LIST.map((role) => u(`/resume-examples/${role.slug}`, 0.75, ROLE_CONTENT_UPDATED_AT)),
    u("/resume-formats", 0.85),
    u("/how-to", 0.9),
    u("/international", 0.9),
    u("/international/eu", 0.85),
    u("/international/canada", 0.85),
    u("/international/us", 0.85),
    u("/blog", 0.8, SITE_UPDATED_AT, "weekly"),
    ...ARTICLE_LIST.map((article) => u(`/blog/${article.slug}`, 0.7, articleModifiedISO(article.slug))),
    u("/about", 0.7),
    u("/contact", 0.7),
    u("/privacy", 0.3, SITE_UPDATED_AT, "yearly"),
    u("/terms", 0.3, SITE_UPDATED_AT, "yearly"),
  ];
}
