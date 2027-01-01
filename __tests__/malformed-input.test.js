/* MALFORMED INPUT IS A 400, NOT A 500. Found 2026-12-31 by sending 1,052
   malformed requests to the real server on PostgreSQL: 29 answered 500, each one
   a Sentry event anybody could cause, and sign in was among them. None of them
   reached another account's data. */
const fs = require("fs");
const path = require("path");

const SRC = fs.readFileSync(path.join(__dirname, "..", "backend", "server.js"), "utf8");

function fn(name) {
  const a = SRC.indexOf(`function ${name}(`);
  if (a < 0) throw new Error(`not found: ${name}`);
  return SRC.slice(a, SRC.indexOf("\n}\n", a) + 2);
}

function handlerFrom(start) {
  const a = SRC.indexOf(start);
  if (a < 0) throw new Error(`not found: ${start}`);
  return SRC.slice(a, SRC.indexOf("\n});\n", a) + 4);
}

function load(start, deps) {
  let handler;
  const app = { post: (_p, ...h) => { handler = h[h.length - 1]; }, patch: (_p, ...h) => { handler = h[h.length - 1]; }, get: (_p, ...h) => { handler = h[h.length - 1]; } };
  const all = { app, authMiddleware: () => {}, trpc: (d) => ({ result: { data: d } }), handleError: (err, res) => res.status(500).json({ error: err.message }), ...deps };
  new Function(...Object.keys(all), handlerFrom(start))(...Object.values(all));
  return (req) => new Promise((resolve, reject) => {
    let status = 200;
    const res = { status(c) { status = c; return this; }, json(body) { resolve({ status, body }); return this; } };
    Promise.resolve(handler({ headers: {}, query: {}, body: {}, userId: 1, ...req }, res)).catch(reject);
  });
}

describe("a NUL character is refused while the body is parsed", () => {
  const src = SRC.slice(SRC.indexOf("app.use(express.json("), SRC.indexOf("}));", SRC.indexOf("app.use(express.json(")) + 4);
  let options;
  new Function("app", "express", src)({ use: () => {} }, { json: (o) => { options = o; } });

  it("at any depth, in any field", () => {
    for (const body of ['{"email":"a\\u0000"}', '{"a":{"b":["x","\\u0000"]}}']) {
      expect(() => JSON.parse(body, options.reviver)).toThrow(SyntaxError);
    }
  });
  it("and everything else is parsed as before", () => {
    const body = { name: "Zoë \\u0000 ünïcode 🎬", price: 9.99, list: [null, true, "\n\t"], nested: { a: "" } };
    expect(JSON.parse(JSON.stringify(body), options.reviver)).toEqual(body);
  });
});

describe("dates", () => {
  const parse = eval(`(${fn("parseCalendarDateStrict")})`);
  it("only text is a date", () => {
    for (const bad of [true, -1, 0, 1.5, 99999999999, [1], {}, null, undefined]) expect(parse(bad)).toBeNull();
  });
  it("only years PostgreSQL can store", () => {
    for (const bad of ["+200000-01-01", "+010000-01-01", "-000001-01-01", "1899-12-31"]) expect(parse(bad)).toBeNull();
  });
  it("what the app sends still reads", () => {
    for (const good of ["2027-01-31", "2027-01-31T00:00:00.000Z", "2000-02-29", "1900-01-01"]) expect(parse(good)).not.toBeNull();
  });
});

describe("ids, passwords and limits", () => {
  const requestId = eval(`(${fn("requestId")})`);
  const roundToCents = (n) => Math.round(n * 100) / 100;

  it("an id that is not a whole number never reaches the database on update", async () => {
    const pool = { query: jest.fn() };
    const update = load("app.post('/api/trpc/subscriptions.update'", { pool, requestId, roundToCents });
    for (const id of [1.5, "abc", "1;drop", true, [], [1], {}, 99999999999]) {
      const r = await update({ body: { id, name: "N", price: 5, billingCycle: "monthly" } });
      expect(r).toEqual({ status: 400, body: { error: "Subscription id required" } });
    }
    expect(pool.query).not.toHaveBeenCalled();
  });

  it("a current password that is not text spends none of the account's guesses", async () => {
    const noteLoginFailure = jest.fn();
    const profile = load("app.patch('/api/auth/profile'", {
      pool: { query: async () => ({ rows: [{ id: 1, email: "a@b.c", password_hash: "h" }] }) },
      loginLocked: () => false, noteLoginFailure, loginFailures: new Map(),
      bcrypt: { compare: async () => { throw new Error("Illegal arguments"); } },
    });
    for (const currentPassword of [-1, 1.5, {}, ["x"]]) {
      expect((await profile({ body: { currentPassword, newPassword: "Passw0rdX" } })).status).toBe(400);
    }
    expect(noteLoginFailure).not.toHaveBeenCalled();
  });

  it("a history limit is always between 1 and 100", async () => {
    const asked = [];
    const history = load("app.get('/api/trpc/notifications.getHistory'", {
      pool: { query: async (_q, args) => { asked.push(args[1]); return { rows: [] }; } }, formatNotification: (n) => n,
    });
    for (const limit of ["-5", "0", "abc", undefined, "20", "99999"]) await history({ query: { limit } });
    expect(asked).toEqual([1, 50, 50, 50, 20, 100]);
  });
});

describe("two sign ups for one address at the same moment", () => {
  const register = (err) => load("app.post('/api/auth/register'", {
    pool: { query: async (sql) => { if (/^SELECT/.test(sql)) return { rows: [] }; throw err; } },
    cleanEmail: (e) => e, isPlausibleEmail: () => true, validatePassword: () => null, bcrypt: { hash: async () => "h" },
    generateOpenId: () => "o", trialValuesSql: () => "NULL, NULL", PREMIUM_TRIAL_DAYS: 14,
  })({ body: { email: "a@example.test", password: "Passw0rdX" } });

  it("the second reads the answer the app already knows", async () => {
    const taken = Object.assign(new Error("duplicate key"), { code: "23505", constraint: "users_email_key" });
    expect(await register(taken)).toEqual({ status: 400, body: { error: "Email already registered" } });
  });
  it("any other database refusal is still an error", async () => {
    const other = Object.assign(new Error("duplicate key"), { code: "23505", constraint: "users_open_id_key" });
    expect((await register(other)).status).toBe(500);
  });
});
