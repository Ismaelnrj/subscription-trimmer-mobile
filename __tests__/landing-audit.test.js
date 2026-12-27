/* What the website audit of 2026-12-27 changed on the landing pages, pinned so a
   rebuild cannot lose it. Prices, updates, questions and proof all come from
   tools/site-content.json: an empty slot there means the block is absent, never
   an empty box and never an invented number. */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const content = JSON.parse(read("tools", "site-content.json"));
const pages = { en: read("backend", "landing.html"), de: read("backend", "landing-de.html") };
const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x?27;|&#39;/g, "'").replace(/\s+/g, " ").trim();
const schema = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => { const j = JSON.parse(m[1]); return j["@graph"] || [j]; });

describe.each(["en", "de"])("landing page after the audit, %s", (lang) => {
  const h = pages[lang];

  it("leads with the install button, and it is the bright one", () => {
    const hero = h.slice(h.indexOf('class="hero-actions"'));
    const first = hero.match(/<a [^>]*class="([^"]*)"[^>]*>/);
    expect(first[0]).toContain("play.google.com");
    expect(first[1]).toContain("button-action");
  });

  it("marks up exactly the questions a visitor can read", () => {
    const faq = schema(h).find((x) => x["@type"] === "FAQPage").mainEntity.map((q) => [plain(q.name), plain(q.acceptedAnswer.text)]);
    expect(faq).toEqual(content.faq.map((q) => q[lang].map(plain)));
    const visible = plain(h.slice(h.indexOf('id="faq"')));
    for (const [q, a] of faq) { expect(visible).toContain(q); expect(visible).toContain(a); }
  });

  it("shows a price only once one is set, and then the same one everywhere", () => {
    const { yearly, monthly } = content.prices;
    const paid = schema(h).find((x) => /Application$/.test(x["@type"])).offers.filter((o) => o.price !== "0").map((o) => o.price);
    expect(paid).toEqual(yearly ? [yearly, ...(monthly ? [monthly] : [])] : []);
    expect(h.includes('id="pricing"')).toBe(Boolean(yearly));
    expect(h.includes('href="#pricing"')).toBe(Boolean(yearly));
  });

  it("leaves out proof nobody has collected yet", () => {
    expect(h).not.toMatch(/<!--[A-Z-]+-->/);
    expect(h.includes("quote-grid\"")).toBe(content.testimonials.length >= 3);
    expect(h).toMatch(/<img class="device-screen"[^>]* alt="[^"]{20,}"/);
  });

  it("dates its latest update, on the page and for search engines", () => {
    const latest = content.updates[0].date;
    expect(schema(h).some((x) => x.dateModified === latest)).toBe(true);
    expect(content.updates.map((u) => u.date)).toEqual([...content.updates.map((u) => u.date)].sort().reverse());
  });
});

it("llms.txt is served as text and answers the same questions", () => {
  const t = read("backend", "llms.txt");
  for (const q of content.faq) expect(t).toContain(q.en[0]);
  expect(read("backend", "server.js")).toMatch(/app\.get\('\/llms\.txt'/);
});
