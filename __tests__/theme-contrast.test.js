/* Every theme token that carries text must clear its WCAG floor, in BOTH
 * themes, against the ground it actually renders on.
 *
 * This exists because the quiet grey failed everywhere for months and nobody
 * saw it. `textMuted`, `placeholder` and `tabBarInactive` shared one hex per
 * theme, and all six pairings were under 4.5:1: the light one, #8B949C, was
 * under even the 3:1 large-text floor at 2.85:1 on the ground. It was used in
 * 27 text styles and 12 icons across 19 files. Contrast is not intuitable, so
 * looking at the app could never have found it and looking at the app is all
 * that was ever done.
 *
 * The light `danger` was worse in kind: 3.93:1 on `dangerLight`, which is
 * exactly where an error message sits, and 4.45:1 under white at the 11 call
 * sites that use it as a fill. Error text is the text a user most needs to
 * read.
 *
 * THE RATIOS ARE COMPUTED FROM lib/theme.ts, not restated here, so this fails
 * on a future edit rather than agreeing with a stale copy of the numbers.
 */

const fs = require("fs");
const path = require("path");

const SRC = fs.readFileSync(path.join(__dirname, "..", "lib", "theme.ts"), "utf8");

/** The hex tokens of one exported theme object. */
function theme(name) {
  const at = SRC.indexOf(`export const ${name} = {`);
  // Empty rather than a throw: a renamed export IS a regression, and throwing
  // at module load replaces the failing assertion's name with a stack trace.
  if (at === -1) return {};
  const end = SRC.indexOf("} as const;", at);
  const out = {};
  for (const m of SRC.slice(at, end).matchAll(/(\w+):\s*"(#[0-9A-Fa-f]{6})"/g)) out[m[1]] = m[2];
  return out;
}

/** WCAG 2.x relative luminance, then the contrast ratio. Twelve lines of
 *  arithmetic beats a dependency, and the design skill's check_contrast.py
 *  agrees with it to two decimals on every pairing below. */
function luminance(hex) {
  const ch = [1, 3, 5]
    .map(i => parseInt(hex.substr(i, 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function ratio(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

const LIGHT = theme("LIGHT");
const DARK = theme("DARK");

const NORMAL_TEXT = 4.5;
const LARGE_TEXT = 3.0;

/* Every pairing that puts text on a surface. The ground matters: `placeholder`
   renders on `inputBg` and not on `card`, and the tab bar has its own. */
const PAIRS = [
  ["text", "bg"], ["text", "card"],
  ["textSecondary", "bg"], ["textSecondary", "card"],
  ["textMuted", "bg"], ["textMuted", "card"],
  ["placeholder", "inputBg"],
  ["tabBarInactive", "tabBar"], ["tabBarActive", "tabBar"],
  ["success", "bg"], ["success", "card"],
  // The label on the button a screen wants pressed: navy on apricot, 8.4:1.
  ["onAction", "action"],
  ["danger", "bg"], ["danger", "card"], ["danger", "dangerLight"],
  // The quiet notices that used to be amber (verify your email, blocked reminders).
  ["text", "primaryLight"],
];

for (const [name, palette] of [["LIGHT", LIGHT], ["DARK", DARK]]) {
  describe(`${name} theme clears the text contrast floor`, () => {
    it.each(PAIRS)(`%s on %s`, (fg, bg) => {
      expect(ratio(palette[fg], palette[bg])).toBeGreaterThanOrEqual(NORMAL_TEXT);
    });
  });
}

it("the coral bell on the blocked reminders notice clears 3:1, the floor for an icon", () => {
  for (const p of [LIGHT, DARK]) expect(ratio(p.danger, p.primaryLight)).toBeGreaterThanOrEqual(LARGE_TEXT);
});

describe("white on a primary fill, which no call site uses since 2026-11-08", () => {
  it("passes normal text in the light theme", () => {
    expect(ratio("#FFFFFF", LIGHT.primary)).toBeGreaterThanOrEqual(NORMAL_TEXT);
  });

  it("is ink in the dark theme too, so the known gap is gone rather than hidden", () => {
    // Until 2026-11-12 dark primary was the mint #2F8E71, 4.02:1 under white,
    // asserted here as a visible known gap. Since then primary is the same
    // light ink as text, because mint marks only good news
    // (mint-only-for-good-news.test.js). Nothing puts white on it
    // (dark-mode-fills.test.js), and as a non-text mark on the card it clears
    // the 3:1 floor by a wide margin.
    expect(DARK.primary).toBe(DARK.text);
    expect(DARK.tabBarActive).toBe(DARK.text);
    expect(ratio(DARK.primary, DARK.card)).toBeGreaterThanOrEqual(LARGE_TEXT);
  });

  it("does not let dark primary become the bright mint", () => {
    // #55C6A3 under white is 2.1:1. No call site puts white on primary now,
    // but this stays as a second guard in case a primary fill comes back.
    expect(DARK.primary).not.toBe("#55C6A3");
  });
});

/* On and off must look different, not only sit in different places. When "on"
   moved from green to ink on 2026-11-12 the off track stayed textSecondary, and
   the two tracks were 2.28:1 apart in light and 2.30:1 in dark; in dark the
   knob was also the card's own colour, so the part Android draws over the card
   disappeared. */
describe("a switch reads as on or off at a glance", () => {
  for (const [name, p] of [["LIGHT", LIGHT], ["DARK", DARK]]) {
    it(`${name}: on and off tracks are clearly apart`, () => {
      expect(ratio(p.switchOn, p.switchOff)).toBeGreaterThanOrEqual(LARGE_TEXT);
    });
    it(`${name}: the switch is visible on the card in both states`, () => {
      // The knob or the track must carry it: Android's white knob relies on a
      // drawn shadow in light, so there the track has to clear 3:1 itself.
      for (const track of [p.switchOn, p.switchOff]) {
        expect(Math.max(ratio(track, p.card), ratio(p.switchThumb, p.card))).toBeGreaterThanOrEqual(LARGE_TEXT);
      }
      if (name === "LIGHT") expect(ratio(p.switchOff, p.card)).toBeGreaterThanOrEqual(LARGE_TEXT);
      // In dark no shadow outlines the knob, and the part of it Android draws
      // over the card vanishes when the two are close: the bitten pill.
      if (name === "DARK") expect(ratio(p.switchThumb, p.card)).toBeGreaterThanOrEqual(LARGE_TEXT);
    });
    it(`${name}: the knob shows against the track it sits on`, () => {
      expect(ratio(p.switchThumb, p.switchOn)).toBeGreaterThanOrEqual(2);
      expect(ratio(p.switchThumb, p.switchOff)).toBeGreaterThanOrEqual(LARGE_TEXT);
    });
  }

  it("every Switch in the app uses the switch tokens", () => {
    const files = [];
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f); else if (/\.tsx$/.test(e.name)) files.push(f);
    });
    ["app", "components"].forEach(d => walk(path.join(__dirname, "..", d)));
    const tracks = [];
    const thumbs = [];
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8");
      if (!/<Switch\b/.test(src)) continue;
      const rel = path.relative(path.join(__dirname, ".."), f);
      for (const m of src.matchAll(/\{\s*false:\s*([\w.]+),\s*true:\s*([\w.]+)\s*\}/g)) tracks.push(`${rel}: ${m[1]} / ${m[2]}`);
      for (const m of src.matchAll(/thumbColor=\{?([^}\s]+)\}?/g)) thumbs.push(`${rel}: ${m[1]}`);
    }
    expect(tracks.length).toBeGreaterThanOrEqual(2);
    expect(thumbs.length).toBeGreaterThanOrEqual(4);
    for (const t of tracks) expect(t).toMatch(/: c\.switchOff \/ c\.switchOn$/);
    for (const t of thumbs) expect(t).toMatch(/: c\.switchThumb$/);
  });
});

describe("the category palette is left alone on purpose", () => {
  it("keeps #8B949C as the other category, which is a dot and not text", () => {
    // The old failing grey still lives here legitimately. It belongs to a
    // categorical palette validated on its own adjacency pairlist, the calendar
    // legend answers its 2.98:1 by naming the category beside the swatch, and
    // changing it needs that adjacency check re-run rather than a contrast one.
    const cats = fs.readFileSync(
      path.join(__dirname, "..", "lib", "categories.ts"), "utf8");
    expect(cats).toMatch(/other:\s*\{[^}]*#8B949C/);
  });
});

describe("the greys that failed cannot come back", () => {
  it.each([["#8B949C"], ["#6E7E88"], ["#C4544A"]])("%s is gone from theme.ts values", hex => {
    // Scoped to VALUES, since the header comment names all three while
    // explaining why they went. A bare indexOf over the file would match the
    // documentation and report the fix as the defect.
    const values = [...SRC.matchAll(/\w+:\s*"(#[0-9A-Fa-f]{6})"/g)].map(m => m[1]);
    expect(values).not.toContain(hex);
  });
});

/* The navy stage carries a glow in its corner and frosted panels (2026-12-27).
   Neither has one ground, so the ratios are taken at the worst point: the glow
   at full strength on the stage's lightest colour. */
describe("text on the stage's glow and glass", () => {
  const at = SRC.indexOf("export const STAGE = {");
  const block = SRC.slice(at, SRC.indexOf("} as const;", at));
  const rgba = (key) => {
    const m = new RegExp(`${key}: \\[?"rgba\\((\\d+),(\\d+),(\\d+),([\\d.]+)\\)"`).exec(block);
    return { c: [m[1], m[2], m[3]].map(Number), a: Number(m[4]) };
  };
  const over = ({ c, a }, hex) =>
    "#" + [1, 3, 5].map((i, n) => Math.round(c[n] * a + parseInt(hex.substr(i, 2), 16) * (1 - a)).toString(16).padStart(2, "0")).join("");
  const S = theme("STAGE");
  const lit = over(rgba("glow"), S.bottom);

  it("the glow starts at its strongest and ends clear", () => {
    const steps = [...block.slice(block.indexOf("glow: [")).split("]")[0].matchAll(/,([\d.]+)\)"/g)].map((m) => Number(m[1]));
    expect(steps.length).toBe(5);
    expect(steps).toEqual([...steps].sort((a, b) => b - a));
    expect(steps.slice(-2)).toEqual([0, 0]);
  });

  it("ink and lead clear the floor on the glow", () => {
    expect(ratio(S.ink, lit)).toBeGreaterThanOrEqual(NORMAL_TEXT);
    expect(ratio(S.lead, lit)).toBeGreaterThanOrEqual(NORMAL_TEXT);
  });

  it("ink clears it on glass over the glow, and only ink is set there", () => {
    expect(ratio(S.ink, over(rgba("glass"), lit))).toBeGreaterThanOrEqual(NORMAL_TEXT);
    const stage = fs.readFileSync(path.join(__dirname, "..", "components", "ScreenStage.tsx"), "utf8");
    expect(stage).toMatch(/style=\{styles\.glass\}><Text style=\{styles\.meta\}/);
    expect(stage).toMatch(/meta: \{[^}]*color: STAGE\.ink/);
  });

  it("glass stays on the stage: over a list nobody can measure what is behind it", () => {
    const users = [];
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) return walk(p);
      if (e.name.endsWith(".tsx") && /STAGE\.glass/.test(fs.readFileSync(p, "utf8"))) users.push(e.name);
    });
    walk(path.join(__dirname, "..", "app"));
    walk(path.join(__dirname, "..", "components"));
    expect(users).toEqual(["ScreenStage.tsx"]);
  });
});
