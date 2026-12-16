/**
 * BUILD INFO AS TEXT, NOT A PICTURE (the owner, 2026-11-29: read screenshots
 * with fewer tokens). A shared Build Info costs about 150 tokens where a
 * screenshot costs about 1,500, and tools/read-image.py turns either into a
 * verdict against the update CLAUDE.md records. These pin the verdicts, the
 * reading of noisy OCR, and that the app shares exactly what the panel shows.
 */
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const TOOL = path.join(ROOT, "tools", "read-image.py");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const run = (text, ...args) =>
  spawnSync("python3", [TOOL, "--build-info", "-", ...args], { input: text, encoding: "utf8" }).stdout;

// What CLAUDE.md records, read the way the tool reads it.
const chunk = (() => {
  const md = read("CLAUDE.md");
  return md.slice(md.indexOf("PHONES run the update published")).slice(0, 400).replace(/\s+/g, " ");
})();
const REC_ID = chunk.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/)[0];
const REC_TIME = chunk.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/)[0];

const shared = ({ id, at, embedded = false }) =>
  [
    "App version: 1.0.5",
    "Native build: 42",
    "Channel: production",
    "Runtime version: 1.0.1",
    `Embedded launch (no OTA applied): ${embedded}`,
    `Update ID: ${id}`,
    `Update published: ${at}`,
    "Age signals: not required here",
  ].join("\n");

describe("tools/read-image.py --build-info", () => {
  test("the recorded update reads SAME", () => {
    const out = run(shared({ id: REC_ID, at: REC_TIME }));
    expect(out).toContain(`update_id: ${REC_ID}`);
    expect(out).toMatch(/^SAME:/m);
  });

  test("a later, different update reads NEW", () => {
    const out = run(shared({ id: "01a2ffff-0000-7000-8000-000000000001", at: "2099-01-01T00:00:00.000Z" }));
    expect(out).toMatch(/^NEW: 01a2ffff-0000-7000-8000-000000000001/m);
  });

  test("an earlier one reads OLDER, and an embedded launch says so", () => {
    expect(run(shared({ id: "01a2ffff-0000-7000-8000-000000000002", at: "2020-01-01T00:00:00.000Z" }))).toMatch(/^OLDER:/m);
    expect(run(shared({ id: "none", at: "n/a", embedded: true }))).toMatch(/^EMBEDDED:/m);
  });

  test("reads an id through OCR noise: a stray mark, a line break, O for 0 and l for 1", () => {
    const noisy = shared({ id: "a\n01a22l89-acd0-7fO1-a641-3a8b9277e6f6 w.", at: "2026-11-28T09:43:20.528Z" });
    expect(run(noisy)).toContain("update_id: 01a22189-acd0-7f01-a641-3a8b9277e6f6");
  });

  test("reads a publish time whose T the OCR dropped, and a stray dash before it", () => {
    // Tesseract's own read of the owner's 2026-12-10 screenshot.
    const out = run(shared({ id: "01a2ffff-0000-7000-8000-000000000003", at: "-2026-12-1019:21:31.715Z" }));
    expect(out).toContain("published: 2026-12-10T19:21:31.715Z");
  });

  test("reads a publish time whose T the OCR read as a 1", () => {
    // Tesseract's own read of the owner's 2026-12-16 screenshot (build 44).
    const out = run(shared({ id: "01a2ffff-0000-7000-8000-000000000004", at: "2026-12-16117:10:15.267Z" }));
    expect(out).toContain("published: 2026-12-16T17:10:15.267Z");
  });

  test("never invents a time it could not read", () => {
    // Another read of the same line, with digits lost: no repair may fill them.
    const out = run(shared({ id: "01a2ffff-0000-7000-8000-000000000004", at: "02612-10112:2123127152" }));
    expect(out).not.toContain("published:");
    expect(out).toMatch(/^UNREAD:/m);
  });

  test("never invents an id it could not read", () => {
    const out = run(shared({ id: "01a22189-acd0-7f01-a641-3a8b9277e6T6", at: "2026-11-28T09:43:20.528Z" }));
    expect(out).not.toContain("update_id:");
    expect(out).toMatch(/^UNREAD:/m);
  });
});

describe("the app shares exactly what the panel shows", () => {
  const src = read("app/help-support.tsx");
  const shown = [...src.matchAll(/<Text style=\{styles\.debugText\}>\s*([A-Z][^:{<]*):/g)].map((m) => m[1].trim());
  const sharedBlock = src.slice(src.indexOf("const buildInfoText"), src.indexOf('].join("\\n")'));
  const sharedLabels = [...sharedBlock.matchAll(/`([A-Z][^:`$]*):/g)].map((m) => m[1].trim());

  test("every label in both, in the same order", () => {
    expect(shown.length).toBeGreaterThanOrEqual(12);
    expect(sharedLabels).toEqual(shown);
  });

  test("the button shares that text through Android's own sheet, no native module", () => {
    expect(src).toMatch(/Share\.share\(\{ message: buildInfoText\(\) \}\)/);
    expect(src).not.toMatch(/expo-clipboard/);
  });
});
