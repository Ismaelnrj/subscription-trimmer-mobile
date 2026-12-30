/* One main action per screen (the owner's design pass, 2026-12-27), and it is
   the bright one: "the call to action should be more clear", in 60-30-10. The
   ground and cards are the 60, navy the 30, and `action` (Warm Apricot under a
   navy label since 2026-12-30, Soft Mint before) the 10. Bright on everything would say nothing again, so what is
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

const files = (dir) => fs.readdirSync(path.join(__dirname, "..", dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(`${dir}/${e.name}`) : /\.tsx$/.test(e.name) ? [`${dir}/${e.name}`] : []);
const SCREENS = [...files("app"), ...files("components")];

describe("bright means press this", () => {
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

/* "Warm Apricot #FFB56B exclusively for primary actions" (the owner,
   2026-12-30). It could not be, while the amber warning looked the same. */
describe("apricot is the button and nothing else", () => {
  const theme = fs.readFileSync(path.join(__dirname, "..", "lib/theme.ts"), "utf8");
  const palette = (name) => Object.fromEntries([...theme.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\} as const`))[1]
    .matchAll(/(\w+): "(#[0-9A-Fa-f]{6})"/g)].map((m) => [m[1], m[2]]));
  const lin = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lab = ([r, g, b]) => {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  // Red green colour blindness (deuteranopia), where orange and red move closest.
  const deutan = (v) => [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]]
    .map((r) => Math.min(1, Math.max(0, r[0] * v[0] + r[1] * v[1] + r[2] * v[2])));
  const apart = (a, b, see = (v) => v) => 100 * Math.hypot(...lab(see(lin(a))).map((v, i) => v - lab(see(lin(b)))[i]));

  it.each(["LIGHT", "DARK"])("%s: no other token comes near it, colour blind included", (name) => {
    const p = palette(name);
    expect(p.action).toBe("#FFB56B");
    // Coloured tokens only: a grey or an ink is told apart by having no colour.
    for (const k of ["danger", "success", "accent"]) {
      expect(`${k} ${apart(p.action, p[k]) >= 12}`).toBe(`${k} true`);
      expect(`${k} ${apart(p.action, p[k], deutan) >= 9}`).toBe(`${k} true`);
    }
    // The old dark amber is what this catches: 2.9 apart.
    expect(apart(p.action, "#EFB264")).toBeLessThan(4);
  });

  it("the amber warning is gone, from the theme and from every screen", () => {
    expect(Object.keys({ ...palette("LIGHT"), ...palette("DARK") }).filter((k) => /warning/.test(k))).toEqual([]);
    expect(SCREENS.filter((f) => /#(E6A34A|96631B|EFB264|FFB56B)\b/i.test(read(f)))).toEqual([]);
  });

  it("a trial turns coral at three days, on the dashboard and in the list", () => {
    expect(read("app/(tabs)/index.tsx")).toMatch(/days <= 3 && styles\.trialClose/);
    expect(read("app/(tabs)/subscriptions.tsx")).toMatch(/color: trialDaysLeft <= 3 \? c\.danger : c\.text,/);
  });

  /* The code review's catch, 2026-12-30: the server calls such a trial
     "medium", so Alerts drew it plain while the dashboard drew it coral. */
  it("a trial about to charge is coral in Alerts too, whatever its severity", () => {
    expect(read("app/alerts.tsx")).toMatch(/alert\.severity === "high" \|\| alert\.type === "trial_alert" \? c\.danger/);
    expect(read("backend/server.js")).toMatch(/if \(trialDays >= 0 && trialDays <= 3\) \{\s*alerts\.push\(\{[\s\S]{0,60}?\s*type: 'trial_alert'/);
  });
});
