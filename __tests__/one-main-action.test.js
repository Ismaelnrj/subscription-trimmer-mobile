/* One main action per screen (the owner's design pass, 2026-12-27), and it is
   the bright one: "the call to action should be more clear", in 60-30-10. The
   ground and cards are the 60, navy the 30, and `action` (Soft Mint under a
   navy label) the 10. Bright on everything would say nothing again, so what is
   pinned here is what may be bright and what used to compete. */
const fs = require("fs");
const path = require("path");
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8").replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");

it("adding floats on the calendar only; the dashboard has it in the header, in every state", () => {
  const fab = read("components/GlobalFab.tsx");
  expect(fab).toMatch(/if \(pathname !== "\/calendar"\) return null;/);
  expect(read("app/(tabs)/calendar.tsx")).toMatch(/paddingBottom: FAB_SCROLL_CLEARANCE/);
  const dash = read("app/(tabs)/index.tsx");
  expect(dash.match(/<ScreenStage/g)).toHaveLength(3); // loading, failed, loaded
  expect(dash.match(/action=\{<HeaderAdd \/>\}/g)).toHaveLength(3);
  // The same flow and name as the floating one, and 48dp to press.
  expect(fab.match(/router\.push\("\/\(tabs\)\/subscriptions\?from=fab"\)/g)).toHaveLength(2);
  expect(fab.match(/accessibilityLabel=\{t\("fab\.addSubscription"\)\}/g)).toHaveLength(2);
  expect(fab).toMatch(/header: \{ width: 48, height: 48/);
});

it("a second Premium card on a screen is outlined", () => {
  for (const f of ["app/(tabs)/analytics.tsx", "app/account-settings.tsx"]) {
    const gates = read(f).match(/<PremiumGate[\s\S]*?\/>/g);
    expect(gates).toHaveLength(2);
    expect(gates.filter((g) => /\bquiet\b/.test(g))).toHaveLength(1);
  }
});

it("a subscription's page leads with Edit, before the renewals", () => {
  const s = read("app/subscription-details.tsx");
  expect(s.indexOf("styles.editButton")).toBeGreaterThan(0);
  expect(s.indexOf("styles.editButton")).toBeLessThan(s.indexOf('t("subscriptionDetails.upcomingRenewals")'));
  expect(s.match(/subscriptionDetails\.edit"/g)).toHaveLength(1);
});

it("sharing a referral code is filled, redeeming one is outlined", () => {
  expect(read("app/refer-a-friend.tsx")).toMatch(/redeemButton: \{\s*backgroundColor: c\.card, borderWidth: 1/);
});

describe("bright means press this", () => {
  const files = (dir) => fs.readdirSync(path.join(__dirname, "..", dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(`${dir}/${e.name}`) : /\.tsx$/.test(e.name) ? [`${dir}/${e.name}`] : []);
  const SCREENS = [...files("app"), ...files("components")];
  // Each style that fills with the token, as "name: {body}".
  const fills = (src, token) => [...src.matchAll(/(\w+): \{([^{}]*)\}/g)]
    .filter(([, , body]) => new RegExp(`backgroundColor: (c|LIGHT)\\.${token}\\b`).test(body));

  it("an ink fill marks what is chosen, unread or numbered, never a button", () => {
    const MARKS = /^(segmentOn|chipActive|sortChipActive|estimateChipActive|dotActive|radioDot|unreadDot|dayCircleSelected|stepNumber)$/;
    const stray = SCREENS.flatMap((f) => fills(read(f), "text").filter(([, n]) => !MARKS.test(n)).map(([, n]) => `${f}: ${n}`));
    expect(stray).toEqual([]);
  });

  it("the bright fill is only ever a button, tall enough to press", () => {
    const all = SCREENS.flatMap((f) => fills(read(f), "action").map(([, n, body]) => [`${f}: ${n}`, body]));
    expect(all.length).toBeGreaterThan(20);
    for (const [name, body] of all) expect(`${name} ${/minHeight: (4\d|[5-9]\d)|minHeight: 40/.test(body)}`).toBe(`${name} true`);
  });

  it("the token is never type, a border or a tint, and its label is navy", () => {
    for (const f of SCREENS) {
      const s = read(f);
      expect(`${f} ${(s.match(/\bc\.action\b/g) || []).length}`).toBe(`${f} ${(s.match(/backgroundColor: c\.action\b/g) || []).length}`);
      if (/\bc\.action\b/.test(s)) expect(`${f} ${/\bc\.onAction\b/.test(s)}`).toBe(`${f} true`);
    }
  });

  it("a button that cannot be pressed yet is outlined, with a label that still reads", () => {
    for (const [f, off, label] of [["app/upgrade.tsx", "buyButtonDisabled", "buyButtonTextDisabled"], ["app/verify-email.tsx", "buttonWaiting", "buttonTextWaiting"]]) {
      const s = read(f);
      expect(s).toMatch(new RegExp(`${off}: \\{ backgroundColor: c\\.card, borderWidth: 1, borderColor: c\\.border \\}`));
      expect(s).toMatch(new RegExp(`${label}: \\{ color: c\\.textSecondary \\}`));
      expect(s.split(`styles.${off}]`).length).toBe(2);
    }
  });
});
