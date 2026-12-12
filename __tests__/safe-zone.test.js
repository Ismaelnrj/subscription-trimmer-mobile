/**
 * ON SCREEN WORDS STAY WHERE REELS AND SHORTS DRAW NOTHING (2026-12-12).
 * .claude/skills/trimio-social/scripts/safe_zone.py reads a video's words and
 * fails any line outside 288 to 1248 px down and 65 to 888 px across on a
 * 1080x1920 frame: HyperFrames' Reels and Shorts ad guides, intersected. These
 * pin the geometry through --boxes, so they need no tesseract. Written against
 * the looser rule the skill carried before (bottom 20%, right 15%), which
 * passes the 1300 and 900 lines below and so fails this file.
 */
const { spawnSync } = require("child_process");
const path = require("path");

const TOOL = path.join(__dirname, "..", ".claude", "skills", "trimio-social", "scripts", "safe_zone.py");

function run(lines, width = 1080, height = 1920) {
  const r = spawnSync("python3", [TOOL, "--boxes", "-"], {
    input: JSON.stringify({ width, height, lines }),
    encoding: "utf8",
  });
  return { code: r.status, out: r.stdout };
}

const line = (text, left, top, width = 400, height = 60) => ({ text, left, top, width, height });

describe("safe_zone.py", () => {
  test("a caption in the middle of the frame passes", () => {
    const r = run([line("Free for 7 days.", 120, 600, 700, 90)]);
    expect(r.code).toBe(0);
    expect(r.out).toContain("PASS");
  });

  test("text right up to each edge passes", () => {
    expect(run([line("touching all four", 65, 288, 823, 960)]).code).toBe(0);
  });

  test("the band Reels and Shorts cover at the bottom fails", () => {
    const r = run([line("Comment TRIAL", 120, 1300)]);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/bottom\s+x 120\.\.520, y 1300\.\.1360/);
  });

  test("the action rail on the right fails", () => {
    const r = run([line("need your card?", 500, 800, 400)]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("right");
  });

  test("the header band at the top and the left margin fail", () => {
    const r = run([line("Free for days.", 79, 195), line("edge", 40, 700)]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("top");
    expect(r.out).toContain("left");
  });

  test("a smaller 9:16 frame is judged in proportion", () => {
    // 720x1280: the bottom edge is 1248 * 2/3 = 832.
    expect(run([line("inside", 60, 770, 400, 60)], 720, 1280).code).toBe(0);
    expect(run([line("below", 60, 800, 400, 60)], 720, 1280).code).toBe(1);
  });

  test("the same text in many frames is reported once", () => {
    const r = run([line("Feels harmless.", 77, 1464), line("Feels harmless.", 77, 1466)]);
    expect(r.out).toContain("1 line(s)");
  });
});
