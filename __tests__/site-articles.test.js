/* The two pages the website audit asked for (2026-12-27): Trimio vs Trimsub and
   "which tracker should I use on Android", generated from
   tools/site-articles.mjs into backend/articles/ and served by one fixed route
   each. Every claim about another app was read on its Google Play page on the
   checked date, so the pages go red six months later ON PURPOSE: read the
   listings again and move CHECKED, or take the pages down. Never freeze the
   clock. */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const { articles } = JSON.parse(read("backend", "articles", "manifest.json"));
const SERVER = read("backend", "server.js");
const page = (a, lang) => read("backend", "articles", lang, `${a.file}.html`);
const text = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

describe("comparison pages", () => {
  it("exist in both languages, name each other and stay out of nothing", () => {
    expect(articles.map((a) => a.file)).toEqual(["trimio-vs-trimsub", "best-subscription-tracker-android"]);
    for (const a of articles) for (const lang of ["en", "de"]) {
      const h = page(a, lang);
      expect(h).toContain(`<html lang="${lang}"`);
      expect(h).toContain(`<link rel="canonical" href="https://www.subtrimio.com${a.path[lang]}"`);
      for (const l of ["en", "de"]) expect(h).toContain(`hreflang="${l}" href="https://www.subtrimio.com${a.path[l]}"`);
      expect(h).not.toMatch(/noindex/);
    }
  });

  it("say who wrote them and when they were checked", () => {
    for (const a of articles) {
      expect(page(a, "en")).toContain("We make Trimio");
      expect(page(a, "de")).toContain("Trimio ist von uns");
      const day = new Date(`${a.lastmod}T00:00:00Z`);
      expect(page(a, "en")).toContain(day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }));
    }
  });

  it("were checked against the other apps' listings within six months", () => {
    for (const a of articles) {
      const days = (Date.now() - Date.parse(`${a.lastmod}T00:00:00Z`)) / 86400000;
      expect([a.file, days <= 183]).toEqual([a.file, true]);
    }
  });

  it("mark up exactly the questions a visitor can read", () => {
    for (const a of articles) for (const lang of ["en", "de"]) {
      const h = page(a, lang);
      const graph = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
      const faq = graph.find((x) => x["@type"] === "FAQPage").mainEntity.map((q) => [q.name, q.acceptedAnswer.text]);
      const seen = [...h.matchAll(/<div class="qa"><h3>([^<]*)<\/h3><p>([^<]*)<\/p>/g)].map((m) => [text(m[1]), text(m[2])]);
      expect(seen.length).toBeGreaterThanOrEqual(3);
      expect(faq).toEqual(seen);
    }
  });

  it("are served from the manifest by a route with no parameter in it", () => {
    const block = SERVER.slice(SERVER.indexOf("const ARTICLES = "), SERVER.indexOf("// The logo as vector."));
    expect(block).toMatch(/app\.get\(a\.path\[lang\], \(req, res\) =>/);
    expect(block).not.toMatch(/req\.(params|query|path|url)/);
    expect(SERVER).toMatch(/for \(const a of ARTICLES\) \{\s+const alts = pair\(a\.path\.en, a\.path\.de\);/);
    for (const a of articles) {
      expect(a.file).toMatch(/^[a-z0-9-]+$/);
      expect(a.path.en).toMatch(/^\/[a-z0-9/-]+$/);
      expect(a.path.de).toMatch(/^\/de\/[a-z0-9-]+$/);
    }
  });

  it("are linked from both landing pages", () => {
    for (const a of articles) {
      expect(read("backend", "landing.html")).toContain(`href="${a.path.en}"`);
      expect(read("backend", "landing-de.html")).toContain(`href="${a.path.de}"`);
    }
  });
});
