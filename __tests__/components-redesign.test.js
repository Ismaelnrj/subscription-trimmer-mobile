/* Shared pieces redone 2026-11-07, after every screen around them was:
   - the first-run card, the dashboard every new account sees, was a navy
     gradient with a mint trim tab, an eyebrow pill and an ExtraBold title,
     a different app from the dashboard that replaces it;
   - the reminder primer and the update modal put white on c.primary,
     4.02:1 in dark mode, under the text floor;
   - the legal screens set an italic intro and sub-floor sizes. */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const code = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");
const stylesOf = (src) => src.slice(src.indexOf("function makeStyles"));

describe("the first-run card", () => {
  const src = code("components/FirstRunCard.tsx");
  it("has no gradient, fixed hex, trim tab or eyebrow pill", () => {
    expect(src).not.toContain("LinearGradient");
    expect(src).not.toMatch(/#[0-9A-Fa-f]{6}/);
    expect(src).not.toMatch(/\btrim\b|styles\.eyebrowText/);
  });
  it("sets text on the type scale", () => {
    expect(stylesOf(src).replace(/title: \{[^}]*\}/, "")).not.toMatch(/fontSize|fontWeight/);
  });
});

describe.each(["components/ReminderPrimer.tsx", "components/UpdateAvailableModal.tsx"])("%s", (f) => {
  const src = code(f);
  it("uses an action button, never white on primary", () => {
    expect(src).not.toMatch(/c\.primary\b|"#fff"|"#FFFFFF"/);
    expect(stylesOf(src)).toMatch(/backgroundColor: c\.action/);
  });
  it("sets text on the type scale", () => {
    expect(stylesOf(src)).not.toMatch(/fontSize|fontWeight/);
  });
});

describe.each(["app/terms-of-service.tsx", "app/privacy-policy.tsx"])("%s", (f) => {
  it("reads at body size with no italic intro", () => {
    const styles = stylesOf(code(f));
    expect(styles).not.toMatch(/fontStyle: "italic"|fontSize: 1[23]\b/);
    expect(styles).toMatch(/sectionBody: \{ \.\.\.typeScale\.reading/);
  });
});

describe("the title bars", () => {
  it("are the navy stage on the stack, and absent on the tabs", () => {
    const tabs = fs.readFileSync(path.join(ROOT, "app", "(tabs)", "_layout.tsx"), "utf8");
    const stack = fs.readFileSync(path.join(ROOT, "app", "_layout.tsx"), "utf8");
    // The tabs open on the navy stage, which carries their names (2026-11-28).
    expect(tabs).toMatch(/screenOptions=\{\{ headerShown: false \}\}/);
    // The inner screens' title bar is the compact stage (2026-11-28), whose
    // title is set in the type scale and whose arrow is the stage's light ink.
    expect(stack).toMatch(/header: \(props\) => <StageHeader \{\.\.\.props\} \/>/);
    const stage = fs.readFileSync(path.join(ROOT, "components", "ScreenStage.tsx"), "utf8");
    expect(stage).toMatch(/title: \{ \.\.\.typeScale\.title, color: STAGE\.ink/);
    expect(stage).toMatch(/name="arrow-left" size=\{24\} color=\{STAGE\.ink\}/);
  });
});
