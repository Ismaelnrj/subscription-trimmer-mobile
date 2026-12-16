// Paywall Phase 1 (the owner's brief, 2026-12-15): yearly first with the other
// plans one tap away, and a line under the button naming exactly what Google
// Play charges and when. Prices, product ids, entitlements and the purchase
// path are unchanged. These cases are the brief's acceptance matrix, run
// against lib/paywall.ts with Play products built by hand: they prove the
// screen's decisions, not a real charge, which only the Play test track can.

const fs = require("fs");
const path = require("path");
const { visiblePlans, termsFor, PAYWALL_LAYOUT, ALL_PLANS } = require("../lib/paywall");

const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const SCREEN = strip(read("app/upgrade.tsx"));
const en = require("../locales/en.json").upgrade;
const de = require("../locales/de.json").upgrade;

const phase = (unit, value, formatted, cycles) => ({
  billingPeriod: { unit, value, iso8601: "" }, billingCycleCount: cycles ?? null, price: { formatted },
});
const pkg = (priceString, option) => ({ product: { priceString, defaultOption: option ?? null } });

describe("which plans are drawn", () => {
  it("ships annual first", () => {
    expect(PAYWALL_LAYOUT).toBe("annual-first");
  });
  it("shows only the yearly plan until somebody asks for the rest", () => {
    expect(visiblePlans("annual-first", false, true)).toEqual(["yearly"]);
    expect(visiblePlans("annual-first", true, true)).toEqual(ALL_PLANS);
  });
  it("keeps the yearly row, with its placeholder, while Play has not answered", () => {
    expect(visiblePlans("annual-first", false, null)).toEqual(["yearly"]);
  });
  it("shows every plan when Play has no yearly plan, so something is always buyable", () => {
    expect(visiblePlans("annual-first", false, false)).toEqual(ALL_PLANS);
  });
  it("rolls back to every plan with one word", () => {
    expect(visiblePlans("all-plans", false, true)).toEqual(ALL_PLANS);
  });
});

describe("the line under the button", () => {
  it("says nothing that looks like money when Play gave no product", () => {
    for (const plan of ALL_PLANS) expect(termsFor(plan, undefined)).toBeNull();
  });
  it("names the yearly and monthly charge and cadence when there is no trial", () => {
    expect(termsFor("yearly", pkg("24,99 €"))).toEqual({ kind: "recurring", plan: "yearly", price: "24,99 €" });
    expect(termsFor("monthly", pkg("3,99 €"))).toEqual({ kind: "recurring", plan: "monthly", price: "3,99 €" });
  });
  it("treats lifetime as one payment, never as something to cancel", () => {
    expect(termsFor("lifetime", pkg("59,99 €"))).toEqual({ kind: "lifetime", price: "59,99 €" });
    expect(en.termsLifetime).not.toMatch(/cancel|renew(?!s\.)|every/i);
    expect(de.termsLifetime).not.toMatch(/kündig|jedes|jeden/i);
  });
  it("describes a trial Play attaches to this account's offer, with the renewal price", () => {
    const option = { freePhase: phase("DAY", 7, "Free"), fullPricePhase: phase("YEAR", 1, "24,99 €") };
    expect(termsFor("yearly", pkg("24,99 €", option))).toEqual({
      kind: "trial", plan: "yearly", price: "24,99 €", free: { unit: "DAY", count: 7 },
    });
  });
  it("promises no trial to an account Play gives none", () => {
    const option = { freePhase: null, fullPricePhase: phase("YEAR", 1, "24,99 €") };
    expect(termsFor("yearly", pkg("24,99 €", option)).kind).toBe("recurring");
  });
  it("falls back to the plain price for a period it cannot word, never a guess", () => {
    const option = { freePhase: phase("UNKNOWN", 7, "Free"), fullPricePhase: phase("YEAR", 1, "24,99 €") };
    expect(termsFor("yearly", pkg("24,99 €", option)).kind).toBe("recurring");
  });
  it("words an introductory price over all its cycles", () => {
    const option = { introPhase: phase("MONTH", 1, "0,99 €", 3), fullPricePhase: phase("MONTH", 1, "3,99 €") };
    expect(termsFor("monthly", pkg("3,99 €", option))).toEqual({
      kind: "intro", plan: "monthly", price: "3,99 €", intro: "0,99 €", span: { unit: "MONTH", count: 3 },
    });
  });
});

describe("the strings, in both languages", () => {
  const keys = ["viewAllPlans", "manageInPlay", "startTrialButton", "termsYearly", "termsMonthly", "termsLifetime",
    "termsTrialYearly", "termsTrialMonthly", "termsIntroYearly", "termsIntroMonthly"];
  it("exist in English and German", () => {
    for (const k of keys) { expect([k, typeof en[k]]).toEqual([k, "string"]); expect([k, typeof de[k]]).toEqual([k, "string"]); }
    for (const unit of ["DAY", "WEEK", "MONTH", "YEAR"]) for (const form of ["one", "other"]) {
      expect(en[`span_${unit}_${form}`]).toBeTruthy();
      expect(de[`span_${unit}_${form}`]).toBeTruthy();
    }
  });
  it("say when the money moves and that it repeats until cancelled", () => {
    expect(en.termsYearly).toMatch(/today.*every year.*until you cancel/);
    expect(de.termsYearly).toMatch(/heute.*jedes Jahr.*bis du kündigst/);
    expect(en.termsTrialYearly).toMatch(/before the trial ends and you pay nothing/);
    expect(de.termsTrialYearly).toMatch(/Testphase/);
  });
});

describe("the screen", () => {
  it("draws only the plans lib/paywall.ts picked, and offers the rest behind a 48dp link", () => {
    expect(SCREEN).toMatch(/PLANS\.filter\(\(plan\) => shownPlans\.includes\(plan\.key\)\)/);
    expect(SCREEN).toMatch(/shownPlans\.length < PLANS\.length && \(\s*<TouchableOpacity style=\{styles\.linkButton\} onPress=\{openAllPlans\}/);
    expect(read("app/upgrade.tsx")).toMatch(/linkButton: \{ minHeight: 48/);
  });
  it("puts the charge line straight under the button, in ink", () => {
    expect(SCREEN.indexOf("styles.termsLine")).toBeGreaterThan(SCREEN.indexOf("handleBuy"));
    expect(SCREEN.indexOf("styles.termsLine")).toBeLessThan(SCREEN.indexOf("styles.legalNote}"));
    expect(read("app/upgrade.tsx")).toMatch(/termsLine: \{ \.\.\.typeScale\.caption, color: c\.text,/);
  });
  it("offers Play's cancel page for a subscription and not for lifetime", () => {
    expect(SCREEN).toMatch(/selectedPlan !== "lifetime" && \(\s*<TouchableOpacity[\s\S]*?play\.google\.com\/store\/account\/subscriptions\?package=com\.trimio\.app/);
  });
  it("links the terms and the privacy policy", () => {
    expect(SCREEN).toContain('router.push("/terms-of-service")');
    expect(SCREEN).toContain('router.push("/privacy-policy")');
  });
  it("still refuses a second tap and an amount it could not name", () => {
    expect(SCREEN).toMatch(/const handleBuy = async \(\) => \{\s*if \(loading \|\| restoring\) return;/);
    expect(SCREEN).toContain("disabled={loading || !selectedPlanInfo.price.real}");
  });
  it("counts a purchase only on the server's verdict, and reports failures as a category", () => {
    expect(SCREEN).toMatch(/if \(applyServerVerdict\(sync\) === true\) \{\s*track\("upgrade_completed"/);
    const failures = SCREEN.match(/track\("billing_flow_failed", \{[^}]*\}/g) || [];
    expect(failures.length).toBe(3);
    for (const f of failures) {
      expect(f).toMatch(/category: "[a-z_]+"/);
      expect(f).not.toMatch(/message|\be\b|error:/);
    }
  });
  it("tags every paywall event with the layout, so a later read can split them", () => {
    for (const ev of ["paywall_viewed", "paywall_all_plans_opened", "paywall_plan_selected", "paywall_cta_tapped", "upgrade_completed"]) {
      expect([ev, new RegExp(`track\\("${ev}", \\{[^}]*layout: PAYWALL_LAYOUT`).test(SCREEN)]).toEqual([ev, true]);
    }
  });
});

/**
 * THE YEARLY PLAN IN MONEY (2026-12-16, the owner on build 44's purchase
 * screen: "Save 58%" alone; what people pay and save should be shown).
 * The first fixture is the owner's own Play prices, read off their screenshot:
 * yearly £17.99, monthly £3.59.
 */
describe("yearlyValue: per month and the saving, in Play's own format", () => {
  const { yearlyValue } = require("../lib/paywall");
  const P = (price, priceString) => ({ price, priceString });

  test("the owner's UK prices", () => {
    expect(yearlyValue(P(17.99, "£17.99"), P(3.59, "£3.59"))).toEqual({ perMonth: "£1.50", saved: "£25.09" });
  });

  test("German format, read off Play's string", () => {
    expect(yearlyValue(P(24.99, "24,99 €"), P(3.99, "3,99 €"))).toEqual({ perMonth: "2,09 €", saved: "22,89 €" });
  });

  test("the month rounds up, the saving never rounds up", () => {
    // 17.99 / 12 = 1.4991...: never shown as £1.49.
    expect(yearlyValue(P(17.99, "£17.99"), undefined).perMonth).toBe("£1.50");
    expect(yearlyValue(P(12, "$12.00"), undefined).perMonth).toBe("$1.00");
    // No float drift: 3.59 x 12 - 17.99 is exactly 25.09.
    expect(yearlyValue(P(17.99, "£17.99"), P(3.59, "£3.59")).saved).toBe("£25.09");
    expect(yearlyValue(P(4800, "¥4,800"), P(500, "¥500"))).toEqual({ perMonth: "¥400", saved: "¥1,200" });
  });

  test("claims nothing it cannot work out", () => {
    expect(yearlyValue(undefined, P(3.59, "£3.59"))).toEqual({ perMonth: null, saved: null });
    expect(yearlyValue(P(17.99, "Preis"), P(3.59, "£3.59"))).toEqual({ perMonth: null, saved: null });
    expect(yearlyValue(P(17.99, "£17.99"), undefined).saved).toBeNull();
    // No saving when the year costs as much as twelve months.
    expect(yearlyValue(P(43.08, "£43.08"), P(3.59, "£3.59")).saved).toBeNull();
  });

  test("the yearly card reads it: money badge first, the percentage only as a fallback", () => {
    const src = require("fs").readFileSync(require("path").join(__dirname, "..", "app/upgrade.tsx"), "utf8");
    expect(src).toMatch(/const yearlyBadge = value\.saved\s*\? t\("upgrade\.saveAmount", \{ amount: value\.saved \}\)/);
    expect(src).toMatch(/sub: value\.perMonth \? t\("upgrade\.perYearMonthly", \{ amount: value\.perMonth \}\) : t\("upgrade\.perYear"\), badge: yearlyBadge/);
    for (const lang of ["en", "de"]) {
      const up = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", `locales/${lang}.json`), "utf8")).upgrade;
      expect(up.saveAmount).toContain("{{amount}}");
      expect(up.perYearMonthly).toContain("{{amount}}");
    }
  });
});
