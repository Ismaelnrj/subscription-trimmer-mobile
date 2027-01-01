/* Drives the REAL RevenueCat code out of backend/server.js (the webhook, the app's
   verify-premium route, the lookup and the one write) against a mocked RevenueCat and
   an in memory users table.

   Behavioural rather than source-reading, because both defects this file exists for
   looked right in the source: a TRANSFER carries no app_user_id, so the handler
   answered 400 before its own TRANSFER branch could run; and a purchase event wrote
   is_paid = true without asking, so a renewal delivered late gave an ended
   subscription its Premium back. */

const fs = require("fs");
const path = require("path");

const SERVER = fs.readFileSync(path.join(__dirname, "..", "backend", "server.js"), "utf8");

function slice(startMarker, endMarker) {
  const i = SERVER.indexOf(startMarker);
  if (i === -1) throw new Error(`missing ${startMarker}`);
  const j = SERVER.indexOf(endMarker, i);
  if (j === -1) throw new Error(`missing end of ${startMarker}`);
  return SERVER.slice(i, j + endMarker.length);
}

const NOW = new Date("2027-01-01T12:00:00Z").getTime();
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const at = (ms) => new Date(NOW + ms).toISOString();

// ── the mocked services the real code closes over ────────────────────────────
let users = [];
let revenuecat = {};   // open_id -> subscriber, "DOWN" (503), "HANGS" (network error), or a raw body
let lookups = [];
let dbWrites = 0;
let REVENUECAT_SECRET_API_KEY = "rc-secret";
const OUTBOUND_TIMEOUT_MS = 10000;

async function fetch(url, options) {
  const openId = decodeURIComponent(url.split("/").pop());
  lookups.push({ openId, auth: options.headers.Authorization });
  const answer = revenuecat[openId];
  if (answer === "DOWN") return { ok: false, status: 503 };
  if (answer === "HANGS") throw new Error("The operation was aborted due to timeout");
  const body = answer && answer.raw ? answer.raw
    : { request_date_ms: Date.now(), subscriber: answer || { entitlements: {}, subscriptions: {} } };
  return { ok: true, status: 200, json: async () => body };
}

const pool = {
  async query(sql, params) {
    if (/^SELECT open_id FROM users WHERE open_id = ANY/.test(sql)) {
      const found = users.filter((u) => params[0].includes(u.open_id)).map((u) => ({ open_id: u.open_id }));
      return { rows: found, rowCount: found.length };
    }
    if (/^SELECT (open_id|\*) FROM users WHERE id = \$1/.test(sql)) {
      return { rows: users.filter((u) => u.id === params[0]) };
    }
    if (/^UPDATE users SET is_paid = \$1/.test(sql)) {
      const [isPaid, stopped, plan, asOf, openId, endsAt] = params;
      const u = users.find((x) => x.open_id === openId && (!x.premium_checked_at || x.premium_checked_at <= asOf));
      if (!u) return { rows: [], rowCount: 0 };
      dbWrites++;
      const now = new Date(Date.now());
      Object.assign(u, {
        is_paid: isPaid,
        paid_at: isPaid ? (u.paid_at || now) : u.paid_at,
        cancelled_at: stopped ? (u.cancelled_at || now) : null,
        win_back_sent_at: stopped ? u.win_back_sent_at : null,
        last_plan: stopped ? (plan || u.last_plan) : u.last_plan,
        premium_checked_at: asOf,
        premium_ends_at: endsAt,
      });
      return { rows: [{ id: u.id }], rowCount: 1 };
    }
    throw new Error(`unstubbed SQL: ${sql}`);
  },
};

function handleError(err, res) { res.status(500).json({ error: "Internal server error", detail: err.message }); }
const authMiddleware = () => {};
const recordLanguage = () => {};
const routes = {};
const register = (route, ...fns) => { routes[route] = fns[fns.length - 1]; };
const app = { post: register, get: register };

/* eslint-disable no-eval */
eval([
  slice("function getPlanTierFromProductId", "\n}\n"),
  slice("function hasBonusPremium", "\n}\n"),
  slice("function formatUser", "\n}\n"),
  "const REVENUECAT_PREMIUM_ENTITLEMENT = 'Trimio Premium';",
  slice("const RENEWAL_PENDING_MS", "\n}\n"),
  slice("async function syncPremiumFromRevenueCat", "\n}\n"),
  slice("function premiumOverdue", "\n}\n"),
  slice("async function reconcileEntitlementsFromRevenueCat", "\n}\n"),
  slice("app.get('/api/auth/me'", "\n});\n"),
  slice("app.post('/api/auth/verify-premium'", "\n});\n"),
  slice("app.post('/api/webhooks/revenuecat'", "\n});\n"),
].join("\n"));
/* eslint-enable no-eval */

const SECRET = "test-webhook-secret";

async function call(route, req) {
  const logs = [];
  const spies = ["log", "warn", "error"].map((k) => jest.spyOn(console, k).mockImplementation((m) => logs.push(m)));
  lookups = [];
  dbWrites = 0;
  let status = 200;
  let payload = null;
  const res = {
    status(code) { status = code; return res; },
    json(body) { payload = body; return res; },
  };
  try {
    await routes[route](req, res);
  } finally {
    spies.forEach((s) => s.mockRestore());
  }
  return { status, payload, logs: logs.join("\n"), lookups, dbWrites };
}
const post = (event, authorization = `Bearer ${SECRET}`) =>
  call("/api/webhooks/revenuecat", { body: { api_version: "1.0", event }, headers: { authorization } });
const verifyPremium = (body = {}) => call("/api/auth/verify-premium", { userId: 1, body });

const event = (type, extra = {}) => ({
  type,
  id: `evt-${type}`,
  environment: "PRODUCTION",
  app_user_id: "user-A",
  entitlement_ids: ["Trimio Premium"],
  product_id: "trimio_premium_monthly:monthly-2-99",
  ...extra,
});

/** What RevenueCat answers for a monthly subscription whose period ends at `ends`. */
const monthly = (ends, extra = {}) => ({
  entitlements: {
    "Trimio Premium": {
      expires_date: at(ends),
      grace_period_expires_date: extra.grace ? at(extra.grace) : null,
      product_identifier: "trimio_premium_monthly",
    },
  },
  subscriptions: {
    trimio_premium_monthly: {
      expires_date: at(ends),
      unsubscribe_detected_at: extra.unsubscribed ? at(-DAY) : null,
      refunded_at: extra.refunded ? at(-MINUTE) : null,
      is_sandbox: false,
    },
  },
});
const LIFETIME = {
  entitlements: { "Trimio Premium": { expires_date: null, grace_period_expires_date: null, product_identifier: "trimio_premium_lifetime" } },
  subscriptions: {},
  non_subscriptions: { trimio_premium_lifetime: [{ id: "x", is_sandbox: false }] },
};
const ACTIVE = () => monthly(20 * DAY);
const ENDED = () => monthly(-3 * DAY);

const userA = (extra = {}) => ({
  id: 1, open_id: "user-A", email: "a@example.com", is_paid: false, paid_at: null,
  cancelled_at: null, win_back_sent_at: null, last_plan: null, bonus_premium_until: null, ...extra,
});
const A = () => users.find((u) => u.open_id === "user-A");

beforeAll(() => {
  process.env.REVENUECAT_WEBHOOK_SECRET = SECRET;
  jest.useFakeTimers();
});
afterAll(() => jest.useRealTimers());
beforeEach(() => {
  jest.setSystemTime(NOW);
  users = [];
  revenuecat = {};
  REVENUECAT_SECRET_API_KEY = "rc-secret";
});

describe("a purchase event grants nothing RevenueCat does not confirm", () => {
  const GRANTS = ["INITIAL_PURCHASE", "RENEWAL", "PRODUCT_CHANGE", "UNCANCELLATION", "NON_RENEWING_PURCHASE", "SUBSCRIPTION_EXTENDED"];

  it.each(GRANTS)("a late %s does not give an ended subscription its Premium back", async (type) => {
    /* THE DEFECT: RevenueCat retries a delivery for over an hour, so a RENEWAL can
       land after the EXPIRATION of the same subscription. It wrote is_paid = true. */
    users = [userA()];
    revenuecat["user-A"] = ENDED();
    const r = await post(event(type));
    expect(r.status).toBe(200);
    expect(A().is_paid).toBe(false);
    expect(A().paid_at).toBeNull();
    expect(r.lookups).toEqual([{ openId: "user-A", auth: "Bearer rc-secret" }]);
  });

  it.each(GRANTS)("%s grants when RevenueCat confirms it", async (type) => {
    users = [userA()];
    revenuecat["user-A"] = ACTIVE();
    const r = await post(event(type));
    expect(r.status).toBe(200);
    expect(A().is_paid).toBe(true);
    expect(A().paid_at).not.toBeNull();
    expect(r.logs).toMatch(/premium active/);
  });

  it("a resubscription after an expiry grants again and clears the leaving state", async () => {
    users = [userA({ paid_at: new Date(NOW - 90 * DAY), cancelled_at: new Date(NOW - 40 * DAY), win_back_sent_at: new Date(NOW - 36 * DAY) })];
    revenuecat["user-A"] = ACTIVE();
    await post(event("INITIAL_PURCHASE"));
    expect(A()).toMatchObject({ is_paid: true, cancelled_at: null, win_back_sent_at: null });
    expect(A().paid_at).toEqual(new Date(NOW - 90 * DAY));   // the first purchase stays the first
  });

  it("a lifetime purchase has no end date and is kept whatever arrives afterwards", async () => {
    users = [userA()];
    revenuecat["user-A"] = LIFETIME;
    await post(event("NON_RENEWING_PURCHASE", { product_id: "trimio_premium_lifetime" }));
    expect(A().is_paid).toBe(true);
    // The monthly subscription they had before is cancelled and then ends.
    await post(event("CANCELLATION"));
    await post(event("EXPIRATION"));
    expect(A()).toMatchObject({ is_paid: true, cancelled_at: null });
  });

  it("names a purchase that matched no account, loudly, and asks RevenueCat nothing", async () => {
    /* The lookup CREATES a customer it does not know, which would bring back one
       erased with its account. */
    users = [userA()];
    const r = await post(event("INITIAL_PURCHASE", { app_user_id: "not-a-real-open-id" }));
    expect(r.status).toBe(200);
    expect(r.logs).toMatch(/matched NO user/);
    expect(r.lookups).toEqual([]);
  });
});

describe("duplicates and any order end in the same place", () => {
  const orders = (list) => (list.length < 2 ? [list]
    : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));
  const LIFE = ["INITIAL_PURCHASE", "RENEWAL", "CANCELLATION", "EXPIRATION"];

  it.each([
    ["ended", () => monthly(-3 * DAY, { unsubscribed: true }), { is_paid: false }],
    ["active", ACTIVE, { is_paid: true, cancelled_at: null }],
    ["active to the end of the paid period", () => monthly(9 * DAY, { unsubscribed: true }), { is_paid: true }],
  ])("all 24 orders, every event twice: %s", async (_name, truth, expected) => {
    for (const order of orders(LIFE)) {
      users = [userA()];
      revenuecat["user-A"] = truth();
      for (const type of order) { await post(event(type)); await post(event(type)); }
      expect(A()).toMatchObject(expected);
    }
  });

  it("the same delivery five times writes the same row", async () => {
    users = [userA()];
    revenuecat["user-A"] = ACTIVE();
    await post(event("RENEWAL"));
    const once = { ...A() };
    for (let i = 0; i < 4; i++) { jest.setSystemTime(NOW + (i + 1) * MINUTE); await post(event("RENEWAL")); }
    expect({ ...A(), premium_checked_at: null }).toEqual({ ...once, premium_checked_at: null });
  });

  it("an answer read earlier never overwrites one read later", async () => {
    /* Two lookups overlap: the older one (still active) is stored last. */
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = { raw: { request_date_ms: NOW, subscriber: ENDED() } };
    await post(event("EXPIRATION"));
    expect(A().is_paid).toBe(false);
    revenuecat["user-A"] = { raw: { request_date_ms: NOW - 2000, subscriber: ACTIVE() } };
    const r = await post(event("RENEWAL"));
    expect(r.status).toBe(200);
    expect(A().is_paid).toBe(false);
    expect(r.logs).toMatch(/newer answer/);
  });

  it("the guard against older answers is in the statement itself", () => {
    expect(SERVER).toMatch(/WHERE open_id = \$5 AND \(premium_checked_at IS NULL OR premium_checked_at <= \$4\)/);
    // One writer, so nobody can add a path that skips the question.
    const code = SERVER.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
    expect(code.match(/UPDATE users SET (?:(?!WHERE)[^`"'])*?\bis_paid\s*=/g)).toHaveLength(1);
  });

  it("a clock running ahead at RevenueCat does not shut out later answers", async () => {
    users = [userA()];
    revenuecat["user-A"] = { raw: { request_date_ms: NOW + 365 * DAY, subscriber: ACTIVE() } };
    await post(event("RENEWAL"));
    expect(A().is_paid).toBe(true);
    jest.setSystemTime(NOW + MINUTE);
    revenuecat["user-A"] = ENDED();
    await post(event("EXPIRATION"));
    expect(A().is_paid).toBe(false);
  });

  it("a CANCELLATION retried after the renewal was switched back on does not mark them as leaving", async () => {
    // cancelled_at is what the win back email goes by.
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = ACTIVE();
    await post(event("UNCANCELLATION"));
    await post(event("CANCELLATION"));
    expect(A()).toMatchObject({ is_paid: true, cancelled_at: null });
  });
});

describe("an outage never takes Premium away", () => {
  const EVERY = ["INITIAL_PURCHASE", "RENEWAL", "CANCELLATION", "EXPIRATION"];
  const BROKEN = [
    ["answers 503", "DOWN"],
    ["times out", "HANGS"],
    ["answers without a subscriber", { raw: { code: 7000, message: "try later" } }],
    ["answers with an unreadable date", { raw: { subscriber: { entitlements: { "Trimio Premium": { expires_date: "soon" } } } } }],
  ];

  it.each(BROKEN)("RevenueCat %s: 500 so it is retried, and nothing is written", async (_name, answer) => {
    for (const type of EVERY) {
      for (const is_paid of [true, false]) {
        users = [userA({ is_paid })];
        const before = { ...A() };
        revenuecat["user-A"] = answer;
        const r = await post(event(type));
        expect(r.status).toBe(500);
        expect(A()).toEqual(before);
      }
    }
  });

  it("the app asking during an outage is told so, and keeps what it had", async () => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = "DOWN";
    const r = await verifyPremium();
    expect(r.status).toBe(500);
    expect(A().is_paid).toBe(true);
  });

  it("without the secret key every event is refused with 503, never guessed", async () => {
    REVENUECAT_SECRET_API_KEY = undefined;
    for (const type of [...EVERY, "TRANSFER"]) {
      for (const is_paid of [true, false]) {
        users = [userA({ is_paid })];
        const r = await post(event(type, { transferred_to: ["user-A"] }));
        expect(r.status).toBe(503);
        expect(A().is_paid).toBe(is_paid);
      }
    }
  });
});

describe("a paying customer at the edge of a period keeps access", () => {
  const CALLS = [
    ["the app's restore", () => verifyPremium()],
    ["a CANCELLATION for a failed card", () => post(event("CANCELLATION"))],
    ["a repeated RENEWAL", () => post(event("RENEWAL"))],
  ];

  it.each(CALLS)("in a grace period, through %s", async (_name, run) => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = monthly(-DAY, { grace: 2 * DAY });
    await run();
    expect(A().is_paid).toBe(true);
  });

  it.each(CALLS)("while Google has not reported the renewal yet, through %s", async (_name, run) => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = monthly(-HOUR);
    await run();
    expect(A().is_paid).toBe(true);
  });

  it("a renewal that may still come is not a reason to grant", async () => {
    users = [userA({ is_paid: false })];
    revenuecat["user-A"] = monthly(-HOUR);
    await verifyPremium();
    await post(event("RENEWAL"));
    expect(A().is_paid).toBe(false);
  });

  it("but the store saying it ended is the end, even minutes after the period", async () => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = monthly(-MINUTE);
    await post(event("EXPIRATION"));
    expect(A().is_paid).toBe(false);
  });

  it.each([
    ["six hours later", () => monthly(-6 * HOUR - MINUTE)],
    ["with the renewal switched off", () => monthly(-HOUR, { unsubscribed: true })],
    ["after a refund", () => monthly(-MINUTE, { refunded: true })],
    ["when the grace period ran out", () => monthly(-5 * DAY, { grace: -7 * HOUR })],
  ])("it ends %s", async (_name, truth) => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = truth();
    await verifyPremium();
    expect(A().is_paid).toBe(false);
  });
});

describe("free Premium is not a purchase and is never touched", () => {
  it.each(["INITIAL_PURCHASE", "RENEWAL", "CANCELLATION", "EXPIRATION"])("%s leaves the trial and referral days alone", async (type) => {
    const until = new Date(NOW + 9 * DAY);
    users = [userA({ bonus_premium_until: until })];
    revenuecat["user-A"] = ENDED();
    await post(event(type));
    expect(A().bonus_premium_until).toBe(until);
    const r = await verifyPremium();
    expect(r.payload.user).toMatchObject({ isPaid: true, hasPaidPlan: false });
  });

  it("the one write names no bonus or trial column", () => {
    const sql = slice("`UPDATE users SET is_paid = $1", "RETURNING id`");
    expect(sql).not.toMatch(/bonus_premium_until|trial_started_at|referral/);
  });
});

describe("the app's own question", () => {
  it("is answered by RevenueCat, never by what the app posted", async () => {
    users = [userA()];
    const no = await verifyPremium({ isPremium: true });
    expect(no.payload.user.isPaid).toBe(false);
    revenuecat["user-A"] = ACTIVE();
    const yes = await verifyPremium({ isPremium: false });
    expect(yes.payload.user).toMatchObject({ isPaid: true, hasPaidPlan: true });
  });
});

describe("an EXPIRATION that never arrived", () => {
  /* RevenueCat stops retrying after about 80 minutes. A longer outage here lost the
     event, and Premium stayed on for good. */
  const launch = async () => {
    const r = await call("/api/auth/me", { userId: 1, headers: {} });
    for (let i = 0; i < 20; i++) await Promise.resolve();   // the check is not awaited
    return { ...r, lookups };
  };
  const paidUntil = async (ends) => {
    users = [userA()];
    revenuecat["user-A"] = monthly(ends);
    await post(event("INITIAL_PURCHASE"));
  };

  it("is noticed at a launch after the paid period, and not before", async () => {
    await paidUntil(DAY);
    jest.setSystemTime(NOW + DAY + 5 * HOUR);
    expect((await launch()).lookups).toEqual([]);
    jest.setSystemTime(NOW + DAY + 7 * HOUR);
    const r = await launch();
    expect(r.payload.isPaid).toBe(true);      // answered at once, settled behind it
    expect(A().is_paid).toBe(false);
    expect((await launch()).lookups).toEqual([]);   // and asked once
  });

  it("a renewal whose event was lost is found the same way, and Premium stays", async () => {
    await paidUntil(DAY);
    jest.setSystemTime(NOW + 2 * DAY);
    revenuecat["user-A"] = monthly(31 * DAY);
    await launch();
    expect(A().is_paid).toBe(true);
    expect((await launch()).lookups).toEqual([]);
  });

  it("an outage at that moment answers the launch and takes nothing away", async () => {
    await paidUntil(DAY);
    jest.setSystemTime(NOW + 2 * DAY);
    revenuecat["user-A"] = "DOWN";
    expect((await launch()).status).toBe(200);
    expect(A().is_paid).toBe(true);
  });

  it("never asks about a lifetime purchase, free days, or Premium given by hand", async () => {
    users = [userA()];
    revenuecat["user-A"] = LIFETIME;
    await post(event("NON_RENEWING_PURCHASE"));
    jest.setSystemTime(NOW + 800 * DAY);
    expect((await launch()).lookups).toEqual([]);
    for (const extra of [{ is_paid: true }, { bonus_premium_until: new Date(NOW) }]) {
      users = [userA(extra)];
      expect((await launch()).lookups).toEqual([]);
      expect(A().is_paid).toBe(!!extra.is_paid);
    }
  });
});

/* RevenueCat's documented TRANSFER sample. Note what is NOT in it. */
const TRANSFER_EVENT = {
  app_id: "1234567890",
  event_timestamp_ms: 1758000000000,
  id: "CD489E0E-5D52-4E03-966B-A7F17788E432",
  store: "PLAY_STORE",
  transferred_from: ["user-A"],
  transferred_to: ["user-B"],
  type: "TRANSFER",
  environment: "PRODUCTION",
};

describe("TRANSFER moves premium to whoever actually owns the purchase", () => {
  const B = () => users.find((u) => u.open_id === "user-B");
  const pair = (a, b) => { users = [userA({ is_paid: a }), userA({ id: 2, open_id: "user-B", is_paid: b })]; };

  it("has no app_user_id, which is the whole reason it needs its own branch", () => {
    expect(TRANSFER_EVENT.app_user_id).toBeUndefined();
    expect(TRANSFER_EVENT.entitlement_ids).toBeUndefined();
  });

  it("grants the destination and revokes the source, both from a verified read", async () => {
    pair(true, false);
    revenuecat["user-B"] = ACTIVE();
    const r = await post(TRANSFER_EVENT);
    expect(r.status).toBe(200);
    expect(A().is_paid).toBe(false);
    expect(B().is_paid).toBe(true);
  });

  it("does not decide from the direction of the arrays", async () => {
    pair(false, false);
    revenuecat["user-A"] = ACTIVE();
    await post(TRANSFER_EVENT);
    expect(A().is_paid).toBe(true);
    expect(B().is_paid).toBe(false);
  });

  it("skips RevenueCat's anonymous ids without an API call", async () => {
    pair(false, false);
    revenuecat["user-B"] = ACTIVE();
    const r = await post({ ...TRANSFER_EVENT, transferred_from: ["$RCAnonymousID:8a9b7c6d5e4f"] });
    expect(r.status).toBe(200);
    expect(B().is_paid).toBe(true);
    expect(r.lookups.map((l) => l.openId)).toEqual(["user-B"]);
    expect(r.logs).toMatch(/1 unknown id\(s\) skipped/);
  });

  it("answers 500 and writes nothing when RevenueCat cannot be reached", async () => {
    pair(false, true);
    revenuecat["user-B"] = "DOWN";
    const r = await post({ ...TRANSFER_EVENT, transferred_from: [] });
    expect(r.status).toBe(500);
    expect(B().is_paid).toBe(true);
  });

  it("ignores a sandbox transfer instead of rejecting it", async () => {
    pair(true, false);
    const r = await post({ ...TRANSFER_EVENT, environment: "SANDBOX" });
    expect(r.status).toBe(200);
    expect(r.lookups).toEqual([]);
  });
});

describe("CANCELLATION tells a refund apart from an unsubscribe", () => {
  /* One event type, two opposite meanings: a voluntary unsubscribe (the entitlement
     runs to the end of the paid period) and a refund (revoked at once). */
  it("keeps access on an ordinary unsubscribe and remembers the plan for the win back email", async () => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = monthly(9 * DAY, { unsubscribed: true });
    await post(event("CANCELLATION", { cancel_reason: "UNSUBSCRIBE" }));
    expect(A()).toMatchObject({ is_paid: true, last_plan: "monthly" });
    expect(A().cancelled_at).not.toBeNull();
  });

  it("removes premium when the purchase was refunded, and the win back email skips them", async () => {
    /* sendWinBackEmails is gated on `is_paid = TRUE`, and says "You'll keep Premium
       access until your current period ends", untrue for somebody just refunded. */
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = monthly(-MINUTE, { refunded: true });
    await post(event("CANCELLATION", { cancel_reason: "CUSTOMER_SUPPORT" }));
    expect(A().is_paid).toBe(false);
    expect(slice("app.post('/api/trpc/reminders.sendWinBackEmails'", "`);")).toMatch(/is_paid = TRUE/);
  });

  it("does not branch on cancel_reason", async () => {
    const src = slice("app.post('/api/webhooks/revenuecat'", "\n});\n").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/cancel_reason|CUSTOMER_SUPPORT|UNSUBSCRIBE/);
  });
});

describe("the guards that were already right stay right", () => {
  it.each([["BILLING_ISSUE"], ["SUBSCRIPTION_PAUSED"]])("%s takes nothing away: the EXPIRATION after it does", async (type) => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = ENDED();
    const r = await post(event(type));
    expect(A().is_paid).toBe(true);
    expect(r.logs).toMatch(new RegExp(`${type} ignored`));
    await post(event("EXPIRATION", { expiration_reason: "SUBSCRIPTION_PAUSED" }));
    expect(A().is_paid).toBe(false);
  });

  it("a late EXPIRATION does not cancel somebody who resubscribed", async () => {
    users = [userA({ is_paid: true })];
    revenuecat["user-A"] = ACTIVE();
    const r = await post(event("EXPIRATION"));
    expect(r.status).toBe(200);
    expect(A().is_paid).toBe(true);
  });

  it.each([["wrong", "Bearer wrong-secret"], ["missing", ""], ["without Bearer", SECRET]])("refuses a %s secret before looking at anything", async (_name, auth) => {
    users = [userA()];
    revenuecat["user-A"] = ACTIVE();
    const r = await post(event("INITIAL_PURCHASE"), auth);
    expect(r.status).toBe(401);
    expect(r.lookups).toEqual([]);
    expect(A().is_paid).toBe(false);
  });

  it("refuses everything while its own secret is not configured", async () => {
    delete process.env.REVENUECAT_WEBHOOK_SECRET;
    try {
      expect((await post(event("RENEWAL"), "Bearer undefined")).status).toBe(503);
    } finally {
      process.env.REVENUECAT_WEBHOOK_SECRET = SECRET;
    }
  });

  it("a sandbox purchase changes nothing and asks nothing", async () => {
    users = [userA()];
    revenuecat["user-A"] = ACTIVE();
    const r = await post(event("INITIAL_PURCHASE", { environment: "SANDBOX" }));
    expect(r.status).toBe(200);
    expect(r.lookups).toEqual([]);
    expect(A().is_paid).toBe(false);
  });

  it("another entitlement never touches premium", async () => {
    users = [userA({ is_paid: true })];
    for (const entitlement_ids of [["Tips"], null, undefined, "Trimio Premium"]) {
      const r = await post(event("EXPIRATION", { entitlement_ids }));
      expect(r.status).toBe(200);
      expect(A().is_paid).toBe(true);
    }
  });

  it.each([[undefined], [null], [""], [42], [{ $ne: 1 }]])("answers 400 to app_user_id %p", async (app_user_id) => {
    expect((await post(event("RENEWAL", { app_user_id }))).status).toBe(400);
  });
});
