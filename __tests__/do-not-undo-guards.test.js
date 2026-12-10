/* THREE "DO NOT UNDO" RULES THAT WERE ONLY PROSE, NOW CHECKS (2026-12-09).

   From pstack's no-prose (cursor/plugins, MIT): a rule a test can enforce
   belongs in a test, not in CLAUDE.md, which every session reads whole. These
   three had no test anywhere. Each failure message carries the reason and the
   phrase to grep in docs/history.md, so deleting the prose loses nothing. */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

function walk(dir, out = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  for (const name of fs.readdirSync(abs)) {
    const rel = path.join(dir, name);
    if (fs.statSync(path.join(ROOT, rel)).isDirectory()) walk(rel, out);
    else out.push(rel);
  }
  return out;
}

describe("do not undo", () => {
  it("keeps fallbackToCacheTimeout at 0", () => {
    const updates = JSON.parse(read("app.json")).expo.updates;
    // A non-zero value makes every launch wait on the network for an update
    // before showing the app. history.md: "WAS CONSIDERED AND REJECTED. It would make an"
    expect(updates.fallbackToCacheTimeout).toBe(0);
  });

  it("never loads Google Fonts on the site", () => {
    const files = [
      ...walk("backend").filter((f) => /\.(html|js|json)$/.test(f) && !f.includes("node_modules")),
      ...walk("tools").filter((f) => /landing|guide/.test(f) && /\.(html|py|mjs|json)$/.test(f)),
    ];
    expect(files.length).toBeGreaterThan(5);
    const offenders = files.filter((f) => /fonts\.(googleapis|gstatic)\.com/.test(read(f)));
    // The site self hosts Montserrat from backend/fonts: Google Fonts sends
    // every visitor's IP to Google. history.md: "NEVER GOOGLE FONTS"
    expect(offenders).toEqual([]);
  });

  it("keeps Fix 9, native Sentry auto-init, in fix-gradle.sh", () => {
    const sh = read("fix-gradle.sh");
    // Without it a crash before the JS bundle loads is never reported.
    // history.md: "only ever visible because of Fix 9"
    expect(sh).toMatch(/Fix 9: Native Sentry auto-init/);
    expect(sh).toContain('android:name="io.sentry.auto-init" android:value="true"');
  });
});
