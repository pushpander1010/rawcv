import assert from "node:assert/strict";
import test from "node:test";
import { ARTICLE_LIST, ARTICLE_SEO_TITLES } from "../../data/articles";
import { ROLE_LIST } from "../../data/roles";
import { generateMetadata as articleMetadata } from "../../app/blog/[slug]/page";
import { generateMetadata as roleMetadata } from "../../app/resume-examples/[role]/page";
import { metadata as contactMetadata } from "../../app/contact/layout";
import sitemap from "../../app/sitemap";

test("every article has a unique self-canonical and concise title", async () => {
  for (const article of ARTICLE_LIST) {
    const metadata = await articleMetadata({ params: Promise.resolve({ slug: article.slug }) });
    const expected = `https://www.rawcv.com/blog/${article.slug}`;
    assert.equal(metadata.alternates?.canonical, expected, article.slug);
    const title = ARTICLE_SEO_TITLES[article.slug] ?? article.title;
    assert.equal(metadata.title, title);
    assert.ok(!title.includes("| rawcv"), `${article.slug} duplicates the brand template`);
    assert.ok(title.length + " | rawcv".length <= 60, `${article.slug} title is too long`);
    const og = metadata.openGraph as { images?: Array<{ url?: string }>; modifiedTime?: string };
    assert.equal(og.images?.[0]?.url, `${expected}/opengraph-image`);
    assert.match(og.modifiedTime ?? "", /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("every role example has a self-canonical and concise title", async () => {
  for (const role of ROLE_LIST) {
    const metadata = await roleMetadata({ params: Promise.resolve({ role: role.slug }) });
    assert.equal(metadata.alternates?.canonical, `https://www.rawcv.com/resume-examples/${role.slug}`);
    assert.equal(metadata.title, `${role.title} Resume Example`);
    assert.ok((role.title.length + " Resume Example | rawcv".length) <= 60);
  }
});

test("contact no longer inherits the homepage canonical", () => {
  assert.equal(contactMetadata.alternates?.canonical, "https://www.rawcv.com/contact");
});

test("sitemap is unique, complete, and has no obsolete account URLs", () => {
  const entries = sitemap();
  const urls = entries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes("https://www.rawcv.com/resume-examples"));
  for (const role of ROLE_LIST) assert.ok(urls.includes(`https://www.rawcv.com/resume-examples/${role.slug}`));
  for (const article of ARTICLE_LIST) assert.ok(urls.includes(`https://www.rawcv.com/blog/${article.slug}`));
  for (const url of urls) {
    assert.ok(!/\/(register|login|credits|forgot-password)(\/|$)/.test(url), url);
    assert.ok(!url.includes("/api/"), url);
  }
  assert.ok(new Set(entries.map((entry) => entry.lastModified)).size > 1, "sitemap dates should reflect content updates");
});
