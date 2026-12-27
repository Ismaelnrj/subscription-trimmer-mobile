/* One main action per screen (the owner's design pass, 2026-12-27). A filled
   ink button says "this is what the screen is for", so two of them say nothing.
   What is pinned here is what used to compete. */
const fs = require("fs");
const path = require("path");
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8").replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");

it("the floating add button is only where adding is the point", () => {
  expect(read("components/GlobalFab.tsx")).toMatch(/if \(pathname !== "\/" && pathname !== "\/calendar"\) return null;/);
  for (const f of ["index", "calendar"]) expect(read(`app/(tabs)/${f}.tsx`)).toMatch(/paddingBottom: FAB_SCROLL_CLEARANCE/);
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
