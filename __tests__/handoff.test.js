/**
 * THE SESSION HANDOFF (the owner, 2026-12-06), one for each chat since 2027-01-01:
 * docs/handoff.md (app) and docs/handoff-videos.md (videos, posts) are what the next
 * session reads right after CLAUDE.md to pick the work up. A handoff missing a
 * section, or with no date to judge its age by, quietly stops doing its job, so
 * this pins the six sections, in order, and the date line, and that CLAUDE.md
 * still points at both.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

const SECTIONS = ["The goal", "Current state", "Active files", "Changes made", "What failed + why", "Next step"];

for (const file of ["docs/handoff.md", "docs/handoff-videos.md"]) describe(file, () => {
  const handoff = read(file);

  test("has the six sections, numbered and in order", () => {
    const found = [...handoff.matchAll(/^## (\d)\. (.+)$/gm)].map((m) => [Number(m[1]), m[2].trim()]);
    expect(found).toEqual(SECTIONS.map((s, i) => [i + 1, s]));
  });

  test("says when it was written, so its age can be judged", () => {
    expect(handoff).toMatch(/^Written: \d{4}-\d{2}-\d{2}/m);
  });

  test("every section has something in it", () => {
    const bodies = handoff.split(/^## \d\. .+$/m).slice(1);
    expect(bodies).toHaveLength(6);
    bodies.forEach((b) => expect(b.trim().length).toBeGreaterThan(20));
  });

  test("CLAUDE.md tells the next session to read it", () => {
    expect(read("CLAUDE.md")).toContain("`" + file + "`");
  });
});

// TWO CHATS, ONE HISTORY FILE (2027-01-01): both appended to the log on one day, and the
// conflict ended in a force push. The log joins both entries; landing is one script.
test("two chats can land work the same day without a force push", () => {
  expect(read(".gitattributes")).toMatch(/^docs\/history\.md merge=union$/m);
  expect(read("CLAUDE.md")).toMatch(/bash tools\/land\.sh/);
  const pushes = read("tools/land.sh").split("\n").filter((l) => /^\s*git push/.test(l));
  expect(pushes.length).toBeGreaterThan(0);
  pushes.forEach((l) => expect(l).not.toMatch(/--force|\s-f\b|\s\+/));
});
