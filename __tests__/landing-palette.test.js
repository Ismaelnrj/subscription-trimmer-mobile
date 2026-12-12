/* One brand system on the website (2026-12-12, the owner's design references:
   "Build a consistent brand system"). The app left the cream ground #F7F6F1
   on 2026-11-12 because it read as AI made, and tools/build-landing.py's
   palette pass swapped the site's ground the same day, but the sticky nav set
   the cream as a literal rgba, so the bar over every scroll stayed cream for a
   month. The builder now swaps the source's cream itself; this keeps the
   generated pages free of it in any spelling. Fix it in tools/build-landing.py,
   never in the generated HTML. */
const fs = require("fs");
const path = require("path");

const CREAM = [/#F7F6F1/i, /rgba?\(\s*247\s*,\s*246\s*,\s*241/];

describe.each(["landing.html", "landing-de.html"])("backend/%s", (file) => {
  const html = fs.readFileSync(path.join(__dirname, "..", "backend", file), "utf8");
  test.each(CREAM.map((re) => [String(re), re]))("carries no retired cream: %s", (_name, re) => {
    expect(html).not.toMatch(re);
  });
  test("its ground is the app's grey", () => {
    expect(html).toMatch(/--warm:\s*#F3F5F6/i);
    expect(html).toMatch(/<meta name="theme-color" content="#F3F5F6"/);
  });
});
