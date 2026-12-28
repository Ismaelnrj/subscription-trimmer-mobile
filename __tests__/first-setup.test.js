/* THE FOUR QUESTIONS BEFORE SIGN UP, AND WHAT BECOMES OF THE ANSWERS.
   The owner, 2026-12-28: "create more questions than it does now, and depending
   on their answer will be X or Y". The expensive mistakes are all in the hand
   over: a list saved twice, saved into an account that already had one, or lost
   between the questions and the account. */
const fs = require("fs");
const path = require("path");
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const code = (p) => read(p).replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "").replace(/^\s*\/\/.*$/gm, "");

const mockDisk = new Map();
jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: async (k) => (mockDisk.has(k) ? mockDisk.get(k) : null),
    setItem: async (k, v) => { mockDisk.set(k, v); },
    removeItem: async (k) => { mockDisk.delete(k); },
  },
}));
const mockPost = jest.fn();
jest.mock("../lib/api", () => ({ __esModule: true, default: { post: (...a) => mockPost(...a) } }));
const mockSetCurrency = jest.fn();
jest.mock("../lib/currency-store", () => ({ useCurrencyStore: { getState: () => ({ setCurrency: mockSetCurrency }) } }));
const mockLocales = jest.fn();
jest.mock("expo-localization", () => ({ getLocales: () => mockLocales() }));

const S = require("../lib/first-setup");
const P = require("../lib/pending-subscriptions");
const KEY = "trimio.firstSetup";
const tick = () => new Promise((r) => setTimeout(r, 5));

const row = (name, extra = {}) => ({
  name, price: 10, billingCycle: "monthly", category: "streaming", currency: "EUR", force: false, trialEndDate: null, clientRef: `ref-${name}-1`, ...extra,
});
const answers = (extra = {}) => ({ reason: "total", currency: "EUR", leadDays: 7, cancelFirst: null, rows: [row("Netflix"), row("Spotify")], ...extra });
const waiting = () => P.usePendingStore.getState().items.map((i) => i.payload.name);

beforeEach(async () => {
  await P.forgetPending();
  mockDisk.clear();
  S.useSetup.setState({ setup: null, welcome: null });
  mockPost.mockReset().mockResolvedValue({ data: {} });
  mockSetCurrency.mockReset();
});

afterAll(async () => {
  // The queue's retry timer and the cache's own would keep jest alive.
  await P.forgetPending();
  require("../lib/query-client").queryClient.clear();
});

describe("the order of the questions", () => {
  it("is four long whatever the answer", () => {
    for (const reason of ["trial", "total", "cancel", null]) for (const n of [0, 1, 4]) expect(S.stepsFor(reason, n)).toHaveLength(4);
  });
  it("asks about the trial first when a trial brought them", () => {
    expect(S.stepsFor("trial", 0)).toEqual(["reason", "trial", "services", "warning"]);
  });
  it("asks which one to cancel only when there is a choice", () => {
    expect(S.stepsFor("cancel", 2)).toEqual(["reason", "services", "which", "warning"]);
    expect(S.stepsFor("cancel", 1)).toContain("trial");
    expect(S.stepsFor("total", 5)).toContain("trial");
  });
});

describe("the dates", () => {
  const on = (y, m, d) => new Date(y, m - 1, d, 15, 30);
  it("a charge day later this month, today, or next month", () => {
    expect(S.nextMonthlyDate(30, on(2026, 12, 28))).toBe("2026-12-30");
    expect(S.nextMonthlyDate(28, on(2026, 12, 28))).toBe("2026-12-28");
    expect(S.nextMonthlyDate(12, on(2026, 12, 28))).toBe("2027-01-12");
  });
  it("the 31st of a shorter month is its last day, never the 3rd of the next", () => {
    expect(S.nextMonthlyDate(31, on(2027, 2, 1))).toBe("2027-02-28");
    expect(S.nextMonthlyDate(30, on(2027, 1, 31))).toBe("2027-02-28");
  });
  it("nothing for an empty field or a day no month has", () => {
    for (const d of [0, 32, NaN, 1.5]) expect(S.nextMonthlyDate(d)).toBeNull();
  });
  it("a trial's end counts calendar days across a year and a clock change", () => {
    expect(S.dayFromToday(7, on(2026, 12, 28))).toBe("2027-01-04");
    expect(S.dayFromToday(30, on(2027, 3, 1))).toBe("2027-03-31");
  });
});

describe("the phone's currency", () => {
  it.each([
    [[{ currencyCode: "EUR", languageCode: "en" }], "EUR"],
    [[{ currencyCode: "GBP", languageCode: "en" }], "GBP"],
    [[{ currencyCode: "CHF", languageCode: "de" }], "EUR"],
    [[{ currencyCode: null, languageCode: "fr" }], "USD"],
    [[], "USD"],
  ])("%j gives %s", (locales, expected) => {
    mockLocales.mockReturnValue(locales);
    expect(S.phoneCurrency()).toBe(expected);
  });
  it("falls back when the phone cannot say", () => {
    mockLocales.mockImplementation(() => { throw new Error("no module"); });
    expect(S.phoneCurrency()).toBe("USD");
  });
});

describe("handing the answers to the account", () => {
  it("a new account gets the list, the warning and the currency, once", async () => {
    await S.saveSetup(answers());
    const done = await S.applySetup(7, true);
    expect(done.reason).toBe("total");
    expect(waiting()).toEqual(["Netflix", "Spotify"]);
    expect(mockSetCurrency).toHaveBeenCalledWith(expect.objectContaining({ code: "EUR" }));
    await tick();
    // Both endpoints are partial: only the field that was answered is sent.
    expect(mockPost.mock.calls).toEqual([
      ["/trpc/notifications.updatePreferences", { renewalAlertDays: 7 }],
      ["/trpc/settings.update", { currency: "EUR", currencySymbol: "€" }],
    ]);
    expect(S.useSetup.getState().setup).toBeNull();
    expect(mockDisk.has(KEY)).toBe(false);
    expect(await S.applySetup(7, false)).toBeNull();
    expect(waiting()).toHaveLength(2);
  });

  it("an account that already has a list keeps it, untouched", async () => {
    await S.saveSetup(answers());
    expect(await S.applySetup(7, false)).toBeNull();
    await tick();
    expect(waiting()).toEqual([]);
    expect(mockPost).not.toHaveBeenCalled();
    expect(mockSetCurrency).not.toHaveBeenCalled();
    expect(mockDisk.has(KEY)).toBe(false);
  });

  it("two renders at once apply it once", async () => {
    await S.saveSetup(answers());
    const both = await Promise.all([S.applySetup(7, true), S.applySetup(7, true)]);
    expect(both.filter(Boolean)).toHaveLength(1);
    expect(waiting()).toHaveLength(2);
  });

  it("no connection: the list is kept once, and the warning is tried again later", async () => {
    mockPost.mockRejectedValue(new Error("Network Error"));
    await S.saveSetup(answers());
    await S.applySetup(7, true);
    await tick();
    expect(JSON.parse(mockDisk.get(KEY))).toMatchObject({ userId: 7, rows: [], leadDays: 7 });
    mockPost.mockResolvedValue({ data: {} });
    expect(await S.applySetup(7, false)).toBeNull(); // no second offer
    await tick();
    expect(mockPost).toHaveBeenCalledWith("/trpc/notifications.updatePreferences", { renewalAlertDays: 7 });
    expect(mockDisk.has(KEY)).toBe(false);
    expect(waiting()).toHaveLength(2);
  });

  it("a choice made in Settings since then is not undone by the retry", async () => {
    mockPost.mockRejectedValue(new Error("Network Error"));
    await S.saveSetup(answers());
    await S.applySetup(7, true);
    await tick();
    await S.forgetAnswer("leadDays");
    mockPost.mockReset().mockResolvedValue({ data: {} });
    await S.applySetup(7, false);
    await tick();
    expect(mockPost.mock.calls.map((c) => c[0])).toEqual(["/trpc/settings.update"]);
    expect(mockDisk.has(KEY)).toBe(false);
    expect(code("app/notification-preferences.tsx")).toMatch(/if \("renewalAlertDays" in sent\) forgetAnswer\("leadDays"\)/);
    expect(code("app/account-settings.tsx")).toMatch(/if \("currency" in sent\) forgetAnswer\("currency"\)/);
  });

  it("Settings never touches answers that have no account yet", async () => {
    await S.saveSetup(answers());
    await S.forgetAnswer("currency");
    expect(S.useSetup.getState().setup).toEqual(answers());
  });

  it("what was left waiting never reaches another account", async () => {
    mockPost.mockRejectedValue(new Error("Network Error"));
    await S.saveSetup(answers());
    await S.applySetup(7, true);
    await tick();
    mockPost.mockReset().mockResolvedValue({ data: {} });
    expect(await S.applySetup(8, true)).toBeNull();
    await tick();
    expect(mockPost).not.toHaveBeenCalled();
    expect(mockDisk.has(KEY)).toBe(false);
  });

  it("somebody who skipped still meets the offer, and nothing is written", async () => {
    await S.saveSetup(answers({ reason: null, currency: null, leadDays: null, rows: [] }));
    expect(await S.applySetup(7, true)).toMatchObject({ reason: null });
    await tick();
    expect(mockPost).not.toHaveBeenCalled();
    expect(mockSetCurrency).not.toHaveBeenCalled();
  });

  it("survives the app closing before the account exists", async () => {
    await S.saveSetup(answers());
    S.useSetup.setState({ setup: null });
    await S.loadSetup();
    expect(S.useSetup.getState().setup).toEqual(answers());
    mockDisk.set(KEY, "{not json");
    S.useSetup.setState({ setup: null });
    await S.loadSetup();
    expect(S.useSetup.getState().setup).toBeNull();
  });
});

describe("somebody who closed the app before signing up", () => {
  it("comes back to sign up while the answers wait, and to sign in once an account has them", async () => {
    expect(S.signUpWaiting()).toBe(false);
    await S.saveSetup(answers({ rows: [] }));
    expect(S.signUpWaiting()).toBe(true);
    mockPost.mockRejectedValue(new Error("offline"));
    await S.applySetup(5, true);
    await tick();
    // Only the warning still waits for a connection; the account exists.
    expect(S.useSetup.getState().setup).toMatchObject({ userId: 5 });
    expect(S.signUpWaiting()).toBe(false);
  });
  it("the launch file asks", () => {
    const layout = code("app/_layout.tsx");
    expect(layout).toMatch(/!onboardingDone \? "\/onboarding" : signUpWaiting\(\) \? "\/register" : "\/login"/);
    expect(layout.match(/signedOutHome\(onboardingDone\)/g)).toHaveLength(2);
  });
});

describe("the offer after sign up", () => {
  const UP = code("app/upgrade.tsx");
  const DASH = code("app/(tabs)/index.tsx");

  it("names the yearly total without the trial, which is not paid for yet", () => {
    const w = S.welcomeFor(answers({ rows: [row("Netflix"), row("Disney+", { trialEndDate: "2027-01-04" })] }), "de");
    expect(w).toEqual({ reason: "total", yearly: "120\u00a0€" });
    expect(S.welcomeFor(answers({ rows: [] }), "en").yearly).toBeNull();
  });

  it("always shows the way on without paying, outside the part that scrolls", () => {
    const bar = UP.indexOf("{welcome && !isPremium && (");
    expect(bar).toBeGreaterThan(UP.indexOf("</ScrollView>"));
    expect(UP).toMatch(/style=\{styles\.continueButton\} onPress=\{continueFree\}/);
    // The days come from the account, never a number written here.
    expect(UP).toMatch(/daysUntil\(freeUntil\)/);
    for (const l of ["en", "de"]) {
      const u = JSON.parse(read(`locales/${l}.json`)).upgrade;
      for (const k of ["continueFree_one", "continueFree_other"]) expect(u[k]).toMatch(/\{\{count\}\}/);
    }
  });

  it("is shown once, and never to somebody who already pays", () => {
    expect(UP).toMatch(/useSetup\.setState\(\{ welcome: null \}\)/);
    expect(DASH.indexOf("if (hasPaidPlan(user))")).toBeGreaterThan(-1);
    expect(DASH.indexOf("if (hasPaidPlan(user))")).toBeLessThan(DASH.indexOf("welcomeFor(done"));
  });

  it("waits for the account's real list, not a cached or failed one", () => {
    expect(DASH).toMatch(/if \(!setup \|\| !user \|\| !subsLoaded \|\| subsFetching\) return;/);
    expect(DASH).toMatch(/const settingUp = !!setup && setup\.userId === undefined && !subsError;/);
  });
});

describe("the day free Premium has ended", () => {
  const UP = code("app/upgrade.tsx");
  const DASH = code("app/(tabs)/index.tsx");
  const block = DASH.slice(DASH.indexOf("const ended ="), DASH.indexOf("const isLoading ="));

  it("is said once, over a list, and only while somebody looks at it", () => {
    expect(block).toMatch(/subsLoaded && subscriptions\.length > 0 && !setup \? freePremiumEnded\(user\) : null/);
    expect(block).toMatch(/useFocusEffect\(/);
    expect(block).toMatch(/!here \|\| seen === ended \|\| endedSaid\.current === ended/);
    expect(block.indexOf("setItemAsync(ENDED_SEEN_KEY")).toBeLessThan(block.indexOf('router.push("/upgrade")'));
  });

  it("never counts as one of the new accounts that saw the offer", () => {
    expect(UP).toMatch(/if \(welcome && !welcome\.ended\) track\("welcome_offer_viewed"/);
    expect(UP).toMatch(/if \(!welcome\?\.ended\) track\("welcome_offer_continued"/);
  });

  it("says what stays, with the limit from the server", () => {
    expect(UP).toMatch(/t\("upgrade\.endedBody", \{ count: freeLimit \}\)/);
    for (const l of ["en", "de"]) {
      const u = JSON.parse(read(`locales/${l}.json`)).upgrade;
      expect(u.endedBody).toMatch(/\{\{count\}\}/);
      // A referral's free time ends the same way, so no number of days here.
      expect(u.endedTitle).not.toMatch(/\d/);
    }
  });
});

describe("the questions on screen", () => {
  const ONB = code("app/onboarding.tsx");

  it("analytics gets counts and the reason, never a service or a price", () => {
    const calls = ONB.match(/track\([\s\S]*?\);/g);
    expect(calls.length).toBeGreaterThanOrEqual(4);
    for (const call of calls) expect(call).not.toMatch(/name|price|yearly|picks|cancelFirst|which|code/);
  });

  it("offers only the lead times the server accepts", () => {
    expect(ONB).toMatch(/const LEAD_DAYS = \[1, 3, 7\];/);
  });

  it("uses a catalogue price only in the currency it is a price in", () => {
    // And only a price for a month: Nintendo's 34.99 a year is not 34.99 a month.
    expect(ONB).toMatch(/tpl\?\.currency === code && tpl\.billingCycle === "monthly" \? tpl\.defaultPrice\.toFixed\(2\) : ""/);
  });

  it("the trial is never added to the services paid for", () => {
    expect(ONB).toMatch(/reason === "trial" \? popular\.filter\(/);
    expect(ONB.match(/setPicks\(/g)).toHaveLength(2); // None of these, and a tap on a tile.
  });

  it("sends the chosen day beside the date, for the 31st of a shorter month", () => {
    expect(ONB).toMatch(/billingDay: r\.isTrial \? undefined : Number\(days\[r\.name\]\) \|\| undefined/);
  });
});
