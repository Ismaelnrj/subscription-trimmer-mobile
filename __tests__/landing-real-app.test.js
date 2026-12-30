/**
 * THE SITE SHOWS THE REAL APP (tools/build-landing.py, pass 20, 2026-12-16).
 *
 * The owner found subtrimio.com looked bad. On screen it showed an iPhone with
 * a notch (Trimio is Android only) drawing an invented screen, grey skeleton
 * boxes where pictures belong, glyph "icons" and a made up chart. The pass
 * replaced them with real screenshots of the app, served from backend/site by
 * an allowlisted route. This pins that the drawings stay gone, that each page
 * shows its own language, and that every picture a page names is a file the
 * server will actually serve.
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const en = read("backend/landing.html");
const de = read("backend/landing-de.html");
const server = read("backend/server.js");

describe("the site shows the real app", () => {
  test("no drawn phone, skeleton art, made up chart or glyph icons", () => {
    for (const page of [en, de]) {
      expect(page).not.toMatch(/class="phone-frame"|class="phone-top"|class="spend-card"/);
      expect(page).not.toMatch(/class="mini-visual/);
      expect(page).not.toMatch(/<div class="chart">/);
      expect(page).not.toMatch(/<span class="feature-icon">[^<]/);
      expect((page.match(/<span class="feature-icon"><svg /g) || []).length).toBe(7);
    }
  });

  test("the hero is a real screenshot in an Android frame, in the page's language", () => {
    expect(en).toMatch(/<div class="device">[\s\S]*?<img class="device-screen" src="\/site\/app-dashboard-en\.webp\?v=\d+" width="390" height="844"/);
    expect(de).toMatch(/<img class="device-screen" src="\/site\/app-dashboard-de\.webp\?v=\d+"/);
    expect(en).toMatch(/src="\/site\/app-stats-en\.webp\?v=\d+"/);
    expect(de).toMatch(/src="\/site\/app-stats-de\.webp\?v=\d+"/);
    expect(de).not.toMatch(/app-(dashboard|stats)-en\.webp/);
  });

  test("every picture a page names exists and the server's allowlist serves it", () => {
    const route = server.match(/app\.get\('\/site\/:file'[\s\S]*?if \(!(\/[^\n]+?\/)\.test\(req\.params\.file\)\)/);
    expect(route).not.toBeNull();
    const allow = eval(route[1]);
    const named = [...new Set([...en.matchAll(/\/site\/([\w.-]+)/g), ...de.matchAll(/\/site\/([\w.-]+)/g)].map((m) => m[1]))];
    expect(named.sort()).toEqual(["app-dashboard-de.webp", "app-dashboard-en.webp", "app-stats-de.webp", "app-stats-en.webp"]);
    for (const f of named) {
      expect([f, allow.test(f)]).toEqual([f, true]);
      expect([f, fs.existsSync(path.join(root, "backend/site", f))]).toEqual([f, true]);
    }
    expect(allow.test("../server.js")).toBe(false);
    expect(allow.test("app-dashboard-en.webp.map")).toBe(false);
  });

  test("the trust line uses ticks, not middle dots", () => {
    expect(en).toMatch(/\.trust-row span::before \{ background: none;[^}]*transform: rotate\(45deg\)/);
  });
});
