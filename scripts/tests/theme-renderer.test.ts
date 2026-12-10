import assert from "node:assert/strict";
import test from "node:test";
import { THEMES } from "../../data/themes";
import { RESUME_THEME_IDS, renderThemeBody, renderThemeHtml } from "../../lib/theme-renderer";
import type { ParsedResume } from "../../types";

const fixture: ParsedResume = {
  contact: { name: "Aarav <Test>", email: "aarav@example.com" },
  summary: "Builds reliable web apps.",
  experience: [{ company: "Example Co", title: "Engineer", startDate: "2022-01", endDate: "Present", bullets: ["Improved performance by 30%."] }],
  education: [{ institution: "Example University", degree: "B.Tech", field: "CS", graduationYear: "2021" }],
  skills: ["React", "TypeScript"],
  sectionOrder: ["summary", "experience", "education", "skills"],
};

test("shared theme list and renderer registry stay in sync", () => {
  assert.equal(THEMES.length, 19);
  assert.equal(RESUME_THEME_IDS.length, THEMES.length);
  assert.equal(new Set(THEMES.map((theme) => theme.id)).size, THEMES.length);
  assert.deepEqual([...THEMES.map((theme) => theme.id)].sort(), [...RESUME_THEME_IDS].sort());
});

test("embedded resume markup cannot create extra H1 or main landmarks", () => {
  for (const theme of RESUME_THEME_IDS) {
    const html = renderThemeBody(fixture, theme);
    assert.ok(!html.includes("<h1"), theme);
    assert.ok(!html.includes("<main"), theme);
    assert.ok(html.includes("rcv-name"), theme);
    assert.ok(html.includes("Aarav &lt;Test&gt;"), `${theme} must escape user content`);
  }
});

test("standalone PDF HTML has exactly one main landmark", () => {
  for (const theme of RESUME_THEME_IDS) {
    const html = renderThemeHtml(fixture, theme);
    assert.equal((html.match(/<main\b/g) ?? []).length, 1, theme);
    assert.ok(!html.includes("<h1"), theme);
    assert.ok(html.includes("@page { size: 210mm 297mm; margin: 0; }"), theme);
  }
});
