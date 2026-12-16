/**
 * MOTION ON THE STILL SCREENS (2026-12-16, the owner: "use motions for the
 * static screens like the money ... make the app look expensive").
 *
 * Three movements, once each: the stage figure counts up, what sits under the
 * stage rises into place, bars draw in (components/Motion.tsx). What this pins:
 *  - the count never shows a number in a shape the screen would not have
 *    printed: every frame uses the final text's own separators, and the last
 *    frame IS the final text, so English and German money read right;
 *  - a screen reader is given the final value, not the frames;
 *  - Android's "Remove animations" puts everything in place at once;
 *  - nothing replays on a tab switch: only a mount or a new value moves.
 */
const fs = require("fs");
const path = require("path");
const { splitFigure, formatLike } = require("../lib/count-up");
const { formatMoney } = require("../lib/currencies");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const code = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const motion = code(read("components/Motion.tsx"));

describe("the count keeps the screen's own format", () => {
  const cases = [];
  for (const amount of [0, 3.99, 12.5, 139, 186.43, 1234.56, 24999.99, 1000000]) {
    cases.push(formatMoney(amount, "$", 2, "en"));
    cases.push(formatMoney(amount, "€", 2, "de"));
    cases.push(formatMoney(amount, "¥", 0, "en"));
    cases.push(formatMoney(amount, "€", 0, "de"));
  }

  test("every app format reads back to its own text at its own value", () => {
    for (const text of cases) {
      const f = splitFigure(text);
      expect(f).not.toBeNull();
      expect(formatLike(f, f.value)).toBe(text);
    }
  });

  test("the frames on the way have the same shape", () => {
    expect(formatLike(splitFigure("$1,234.56"), 0)).toBe("$0.00");
    expect(formatLike(splitFigure("$1,234.56"), 999.5)).toBe("$999.50");
    const de = formatMoney(1234.56, "€", 2, "de");
    expect(formatLike(splitFigure(de), 1000)).toBe(formatMoney(1000, "€", 2, "de"));
    expect(formatLike(splitFigure(de), 7.1)).toBe(formatMoney(7.1, "€", 2, "de"));
    expect(formatLike(splitFigure("CHF 12.90"), 3)).toBe("CHF 3.00");
  });

  test("a whole number's group separator is never read as a decimal point", () => {
    expect(splitFigure("$1,234").value).toBe(1234);
    expect(splitFigure(formatMoney(1234, "€", 0, "de")).value).toBe(1234);
    expect(formatLike(splitFigure("¥1,200"), 600)).toBe("¥600");
    expect(splitFigure("$12.5").value).toBe(12.5);
  });

  test("text with no single amount is left alone", () => {
    expect(splitFigure("3 of 5")).toBeNull();
    expect(splitFigure("Netflix")).toBeNull();
    expect(splitFigure("")).toBeNull();
  });
});

describe("timed to the launch screen", () => {
  const launch = () => {
    let mod;
    jest.isolateModules(() => { mod = require("../lib/launch"); });
    return mod;
  };

  test("motion starts when the screen underneath is mostly visible", () => {
    const l = launch();
    expect(l.untilVisible()).toBe(0);
    const t0 = Date.now();
    l.markLaunchShown(320);
    const wait = l.untilVisible(t0);
    expect(wait).toBeGreaterThanOrEqual(240);
    expect(wait).toBeLessThan(260);
    expect(l.untilVisible(t0 + 1000)).toBe(0);
    // Marked once: the safety path at the end of the fade changes nothing.
    l.markLaunchShown(0);
    expect(l.untilVisible(t0)).toBe(wait);
  });

  test("the launch screen passes its own fade length", () => {
    const splash = code(read("components/AnimatedSplash.tsx"));
    expect(splash).toMatch(/markLaunchShown\(FADE_OUT_MS\);\s*containerOpacity\.value = withTiming\(0/);
  });

  test("a waiting screen resets while covered, then counts once visible", () => {
    expect(motion).toMatch(/const wait = untilVisible\(\);/);
    expect(motion).toMatch(/if \(wait > 0\) setShown\(formatLike\(target, from\)\);/);
    for (const v of ["p, 1", "w, clamped", "w, 100"]) expect(motion).toContain(`settleLater(${v},`);
  });
});

describe("the movements", () => {
  test("the stage figure counts, and says only the final value", () => {
    const stage = code(read("components/ScreenStage.tsx"));
    expect(stage).toMatch(/<CountUpText text=\{figure\} style=\{styles\.figure\}[^>]*adjustsFontSizeToFit/);
    expect(motion).toMatch(/<Text accessibilityLabel=\{text\} \{\.\.\.props\}>/);
    // The last frame is the screen's own string, not a rounded float.
    expect(motion).toMatch(/at\.current = target\.value;\s*setShown\(text\);/);
  });

  test("Remove animations puts everything in place at once", () => {
    expect(motion).toMatch(/const reduce = useReducedMotion\(\);\s*return shown && !reduce;/);
    for (const fn of ["CountUpText", "Rise", "FillBar", "RevealBar"]) {
      const body = motion.slice(motion.indexOf(`export function ${fn}`));
      expect(body.slice(0, 260)).toMatch(/const allowed = useMotionAllowed\(\);/);
    }
  });

  test("nothing moves under the launch screen, and without its signal nothing is hidden", () => {
    // Before the signal every piece starts in its final state.
    expect(motion).toMatch(/useState\(\(\) => \(allowed && first \? formatLike\(first, 0\) : text\)\)/);
    expect(motion).toMatch(/const p = useSharedValue\(allowed \? 0 : 1\);/);
    expect(motion).toMatch(/const w = useSharedValue\(allowed \? 0 : clamped\);/);
    expect(motion).toMatch(/const w = useSharedValue\(allowed \? 0 : 100\);/);
    const splash = code(read("components/AnimatedSplash.tsx"));
    expect(splash).toMatch(/const timer = setTimeout\(\(\) => \{\s*markLaunchShown\(FADE_OUT_MS\);/);
    expect(splash).toMatch(/finished\.current = true;\s*markLaunchShown\(\);/);
  });

  test("only a mount or a new value moves anything", () => {
    expect(motion).toMatch(/\}, \[text, allowed\]\);/);
    expect(motion).not.toMatch(/useFocusEffect|useIsFocused/);
  });

  test("restrained: one short rise, capped steps", () => {
    const { MOTION } = { MOTION: eval("(" + motion.match(/export const MOTION = (\{[\s\S]*?\});/)[1] + ")") };
    expect(MOTION.risePx).toBeLessThanOrEqual(12);
    expect(MOTION.riseMs).toBeLessThanOrEqual(400);
    expect(MOTION.figureMs).toBeLessThanOrEqual(900);
    expect(MOTION.maxSteps * MOTION.stepMs).toBeLessThanOrEqual(400);
  });

  test("a single price stays still; totals count", () => {
    expect(code(read("app/subscription-details.tsx"))).toMatch(/figure=\{fmtC\(sub\.price, sub\.currency\)\}\s*countUp=\{false\}/);
    for (const f of ["app/(tabs)/index.tsx", "app/(tabs)/analytics.tsx", "app/(tabs)/subscriptions.tsx", "app/(tabs)/calendar.tsx"]) {
      expect(code(read(f))).not.toMatch(/countUp=\{false\}/);
    }
  });

  test("where it is used", () => {
    expect(code(read("app/(tabs)/index.tsx"))).toMatch(/<Rise index=\{2\} style=\{styles\.scrollContent\}>/);
    expect(code(read("app/(tabs)/index.tsx"))).toMatch(/<FillBar pct=\{budgetPct\}/);
    expect(code(read("app/(tabs)/analytics.tsx"))).toMatch(/<Rise index=\{2\} style=\{styles\.scrollContent\}>/);
    expect(code(read("app/(tabs)/analytics.tsx"))).toMatch(/<RevealBar style=\{styles\.splitBar\}>/);
    expect(code(read("app/(tabs)/subscriptions.tsx"))).toMatch(/<Rise key=\{sub\.id\} index=\{i \+ 1\}>/);
  });
});
