import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sanitizeHtml from "sanitize-html";

describe("Frontend Security & i18n Quality", () => {
  it("sanitize-html strips scripts and event handlers while keeping bilingual sections", () => {
    const dirty =
      '<section class="lang-en"><h2>Intro</h2><script>alert(1)</script><img src="/images/a.png" onerror="alert(2)" /></section>';
    const clean = sanitizeHtml(dirty, {
      allowedTags: ["section", "h2", "img"],
      allowedAttributes: {
        section: ["class"],
        img: ["src", "alt"],
      },
      allowedSchemes: ["http", "https", "mailto"],
      allowProtocolRelative: false,
    });
    assert.ok(clean.includes('class="lang-en"'));
    assert.ok(clean.includes("<h2>Intro</h2>"));
    assert.ok(!clean.includes("<script"));
    assert.ok(!clean.includes("onerror"));
  });

  it("i18n dictionary defines both vi and en locales", () => {
    const dictPath = path.join(process.cwd(), "src", "lib", "i18n", "dictionary.ts");
    const src = fs.readFileSync(dictPath, "utf8");
    assert.ok(src.includes("vi: {") || src.includes("vi = {"));
    assert.ok(src.includes("en: {") || src.includes("en = {"));
  });
});
