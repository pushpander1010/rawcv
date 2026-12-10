import assert from "node:assert/strict";
import test from "node:test";
import type { Metadata } from "next";
import { metadata as home } from "../../app/page";
import { metadata as build } from "../../app/build/page";
import { metadata as analyze } from "../../app/analyze/layout";
import { metadata as coverLetter } from "../../app/cover-letter/layout";
import { metadata as templates } from "../../app/resume-templates/page";
import { metadata as formats } from "../../app/resume-formats/page";
import { metadata as international } from "../../app/international/layout";
import { metadata as eu } from "../../app/international/eu/page";
import { metadata as us } from "../../app/international/us/page";
import { metadata as about } from "../../app/about/page";
import { metadata as privacy } from "../../app/privacy/page";
import { metadata as terms } from "../../app/terms/page";

const pages: Array<[string, Metadata, boolean?]> = [
  ["/", home], ["/build", build], ["/analyze", analyze], ["/cover-letter", coverLetter],
  ["/resume-templates", templates], ["/resume-formats", formats], ["/international", international],
  ["/international/eu", eu, false], ["/international/us", us, false], ["/about", about],
  ["/privacy", privacy], ["/terms", terms],
];

test("static page titles and descriptions fit search-result limits", () => {
  for (const [path, metadata, rootTitleTemplate = true] of pages) {
    const rawTitle = metadata.title;
    const title = typeof rawTitle === "string"
      ? `${rawTitle}${rootTitleTemplate ? " | rawcv" : ""}`
      : rawTitle && "absolute" in rawTitle && rawTitle.absolute
        ? rawTitle.absolute
        : "";
    const description = typeof metadata.description === "string" ? metadata.description : "";
    assert.ok(title.length > 0 && title.length <= 60, `${path}: title length ${title.length}`);
    assert.ok(description.length >= 70 && description.length <= 160, `${path}: description length ${description.length}`);
  }
});
