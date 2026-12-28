import { hasPaidPlan, freePremiumUntil, freePremiumEnded } from "../lib/premium-status";

const now = new Date("2026-11-07T12:00:00Z");
const in5 = "2026-11-12T12:00:00.000Z";
const ago = "2026-11-06T12:00:00.000Z";

describe("hasPaidPlan", () => {
  it("reads the server's answer when it sends one", () => {
    expect(hasPaidPlan({ isPaid: true, hasPaidPlan: false })).toBe(false);
    expect(hasPaidPlan({ isPaid: true, hasPaidPlan: true })).toBe(true);
  });
  it("falls back to isPaid for a server from before the field existed", () => {
    expect(hasPaidPlan({ isPaid: true })).toBe(true);
    expect(hasPaidPlan({ isPaid: false })).toBe(false);
  });
  it("no user, no plan", () => {
    expect(hasPaidPlan(null)).toBe(false);
    expect(hasPaidPlan(undefined)).toBe(false);
  });
});

describe("freePremiumUntil", () => {
  it("names the end of free Premium on an account with no purchase", () => {
    expect(freePremiumUntil({ isPaid: true, hasPaidPlan: false, bonusPremiumUntil: in5 }, now)).toBe(in5);
  });
  it("is null once it has ended, or when a purchase stands behind it", () => {
    expect(freePremiumUntil({ isPaid: false, hasPaidPlan: false, bonusPremiumUntil: ago }, now)).toBeNull();
    expect(freePremiumUntil({ isPaid: true, hasPaidPlan: true, bonusPremiumUntil: in5 }, now)).toBeNull();
  });
  it("changes nothing on a server that does not send hasPaidPlan", () => {
    expect(freePremiumUntil({ isPaid: true, bonusPremiumUntil: in5 }, now)).toBeNull();
  });
  it("is null for an unreadable or missing date, or no user", () => {
    expect(freePremiumUntil({ isPaid: true, hasPaidPlan: false, bonusPremiumUntil: "soon" }, now)).toBeNull();
    expect(freePremiumUntil({ isPaid: true, hasPaidPlan: false, bonusPremiumUntil: null }, now)).toBeNull();
    expect(freePremiumUntil(null, now)).toBeNull();
  });
});

describe("freePremiumEnded", () => {
  const free = { isPaid: false, hasPaidPlan: false };
  it("names the end once it has passed", () => {
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: ago }, now)).toBe(ago);
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: now.toISOString() }, now)).toBe(now.toISOString());
  });
  it("says nothing before it, to somebody who pays, or without a date", () => {
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: in5 }, now)).toBeNull();
    expect(freePremiumEnded({ isPaid: true, hasPaidPlan: true, bonusPremiumUntil: ago }, now)).toBeNull();
    for (const none of [null, undefined, "soon"]) expect(freePremiumEnded({ ...free, bonusPremiumUntil: none as any }, now)).toBeNull();
    expect(freePremiumEnded(null, now)).toBeNull();
  });
  it("says nothing to somebody whose bought plan ran out: that one was not free", () => {
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: ago, paidAt: "2026-10-24T12:00:00.000Z" }, now)).toBeNull();
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: ago, paidAt: null }, now)).toBe(ago);
  });
  it("is old news after a month: nobody back after a year is told about it", () => {
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: "2026-10-09T12:00:00.000Z" }, now)).not.toBeNull();
    expect(freePremiumEnded({ ...free, bonusPremiumUntil: "2026-10-08T12:00:00.000Z" }, now)).toBeNull();
  });
});
