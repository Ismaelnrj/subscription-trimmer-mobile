/**
 * THE AGE POLICY, the owner's nine answers of 2026-12-12 (docs/history.md:
 * THE AGE POLICY, ROUND 1 ANSWERED, and the entries after it), pinned, with
 * Q5 changed on 2026-12-14: 13 to 15 are blocked like under 13.
 *
 * The decisions are run (lib/age-gate.ts). The launch gate is run against a
 * fake Play module, because the one failure that would hurt everybody is a
 * Play Store that never answers holding the app on its splash. The wiring that
 * cannot run here (the layout, sign out, the privacy copies) is read.
 */
const fs = require("fs");
const path = require("path");
const { outcomeFor, gateNeeded, afterSignOut, AGE_ANSWERS } = require("../lib/age-gate");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const code = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

describe("what the app does with Play's range (Q3, Q4, Q5, Q9)", () => {
  test("Play's default brackets", () => {
    expect(outcomeFor({ ageLower: 0, ageUpper: 12 })).toBe("under16");
    expect(outcomeFor({ ageLower: 13, ageUpper: 15 })).toBe("under16");
    expect(outcomeFor({ ageLower: 16, ageUpper: 17 })).toBe("allowed");
    expect(outcomeFor({ ageLower: 18, ageUpper: null })).toBe("allowed");
  });

  test("no range at all (declined, verification required, Play silent) is unknown", () => {
    expect(outcomeFor(null)).toBe("unknown");
    expect(outcomeFor({ ageLower: null, ageUpper: null })).toBe("unknown");
  });
});

describe("when launch stops at the age screen (Q1, Q2, Q3, Q6)", () => {
  test("only where Play says it is required, and only until answered", () => {
    expect(gateNeeded(null, true)).toBe(true);
    expect(gateNeeded(null, false)).toBe(false);
    for (const a of ["allowed", "declined"]) expect(gateNeeded(a, true)).toBe(false);
  });

  test("a blocked phone stays blocked wherever it is", () => {
    expect(gateNeeded("under16", false)).toBe(true);
  });

  test("signing out ends a declined answer and nothing else", () => {
    expect(afterSignOut("declined")).toBe(null);
    for (const a of ["allowed", "under16"]) expect(afterSignOut(a)).toBe(a);
    expect(afterSignOut(null)).toBe(null);
  });

  test("every answer the screen saves is one the store accepts", () => {
    const screen = read("app/age-check.tsx");
    const saved = [...screen.matchAll(/saveAgeAnswer\("(\w+)"\)/g)].map((m) => m[1]);
    expect(new Set(saved)).toEqual(new Set(AGE_ANSWERS));
  });
});

describe("launch never waits on Play for long", () => {
  let store;
  let native;
  beforeEach(() => {
    jest.resetModules();
    jest.useFakeTimers();
    store = {};
    native = null;
    jest.doMock("expo", () => ({ requireOptionalNativeModule: () => native }));
    jest.doMock("expo-secure-store", () => ({
      getItemAsync: async (k) => (k in store ? store[k] : null),
      setItemAsync: async (k, v) => { store[k] = v; },
      deleteItemAsync: async (k) => { delete store[k]; },
    }));
  });
  afterEach(() => jest.useRealTimers());

  test("a Play Store that never answers lets the person in after GATE_WAIT_MS", async () => {
    native = { applicableFeatures: () => new Promise(() => {}) };
    const { ageGateOnLaunch, GATE_WAIT_MS } = require("../lib/age-signals");
    const result = ageGateOnLaunch();
    await Promise.resolve();
    await Promise.resolve();
    jest.advanceTimersByTime(GATE_WAIT_MS);
    await expect(result).resolves.toBe(false);
    expect(GATE_WAIT_MS).toBeLessThanOrEqual(3000);
  });

  test("required here and unanswered stops at the screen", async () => {
    native = { applicableFeatures: async () => [1] };
    const { ageGateOnLaunch } = require("../lib/age-signals");
    await expect(ageGateOnLaunch()).resolves.toBe(true);
  });

  test("builds 40 and 41, without the module, are never stopped", async () => {
    const { ageGateOnLaunch } = require("../lib/age-signals");
    await expect(ageGateOnLaunch()).resolves.toBe(false);
  });

  test("a blocked phone is stopped without asking Play", async () => {
    store.age_answer = "under16";
    native = { applicableFeatures: () => { throw new Error("must not be called"); } };
    const { ageGateOnLaunch } = require("../lib/age-signals");
    await expect(ageGateOnLaunch()).resolves.toBe(true);
  });

  test("sign out clears a declined answer, so the next sign in asks again", async () => {
    store.age_answer = "declined";
    native = { applicableFeatures: async () => [1] };
    const { ageGateAfterSignOut } = require("../lib/age-signals");
    await expect(ageGateAfterSignOut()).resolves.toBe(true);
    expect(store.age_answer).toBeUndefined();
  });
});

describe("the wiring", () => {
  const layout = code(read("app/_layout.tsx"));

  test("the layout sends a gated launch to the age screen before any sign in route", () => {
    const gate = layout.indexOf('router.replace("/age-check")');
    const auth = layout.indexOf('router.replace(onboardingDone ? "/login" : "/onboarding")');
    expect(gate).toBeGreaterThan(-1);
    expect(gate).toBeLessThan(auth);
    expect(layout).toMatch(/ready=\{[^}]*ageGate !== null/);
  });

  test("sign out decides the gate before it signs out", () => {
    const auth = code(read("lib/auth-store.ts"));
    const logout = auth.slice(auth.indexOf("logout: async"));
    expect(logout.indexOf("ageGateAfterSignOut")).toBeGreaterThan(-1);
    expect(logout.indexOf("ageGateAfterSignOut")).toBeLessThan(logout.indexOf("isAuthenticated: false"));
  });

  test("nothing about age leaves the phone (Q7)", () => {
    for (const f of ["lib/age-gate.ts", "lib/age-signals.ts", "app/age-check.tsx"]) {
      const src = code(read(f));
      expect(src).not.toMatch(/analytics|\btrack\(|apiClient|lib\/api|Sentry|fetch\(/);
    }
  });

  test("the privacy policy says so in the app, on the website and in German (Q8)", () => {
    const en = "the app asks Google Play for your age range";
    expect(read("app/privacy-policy.tsx")).toContain(en);
    expect(read("backend/server.js")).toContain(en);
    expect(read("backend/legal-de.json")).toContain("Google Play nach deiner Altersgruppe");
  });

  test("no copy offers a parental consent route the app does not have (Q5, 2026-12-14)", () => {
    // A teen's own tap verifies nothing, so the policy and the Terms say 16, full stop.
    for (const f of ["app/privacy-policy.tsx", "app/terms-of-service.tsx", "backend/server.js"]) {
      expect(read(f)).not.toMatch(/verifiable parental consent|If you are younger/);
    }
    expect(read("backend/legal-de.json")).not.toMatch(/nachprüfbare Einwilligung|Bist du jünger/);
    expect(read("app/age-check.tsx")).not.toMatch(/parent/i);
  });
});
