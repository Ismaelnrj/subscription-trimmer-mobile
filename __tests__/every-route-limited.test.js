/* EVERY /api ROUTE SITS BEHIND A RATE LIMITER, as a scan, so a route nobody has
   written yet fails here rather than in production. Found 2026-12-31: me, profile
   and logout had none (800 requests in a row from one address, all answered). */
const fs = require("fs");
const path = require("path");

const SRC = fs.readFileSync(path.join(__dirname, "..", "backend", "server.js"), "utf8");

// Open to a flood on purpose, each with the reason it costs nothing.
const UNLIMITED = {
  "POST /api/webhooks/revenuecat": "the shared secret is checked before any work, and a limit could turn RevenueCat's own retries away",
};

const mounts = [...SRC.matchAll(/^app\.use\('(\/api\/[^']+)', (\w+Limiter)\);/gm)].map((m) => ({ at: m[1], limiter: m[2], index: m.index }));
const routes = [...SRC.matchAll(/^app\.(get|post|put|patch|delete)\('(\/api\/[^']+)'/gm)].map((m) => ({ name: `${m[1].toUpperCase()} ${m[2]}`, path: m[2], index: m.index }));
const covers = (mount, route) => route.path === mount.at || route.path.startsWith(`${mount.at}/`);

it("reads the real file", () => {
  expect(routes.length).toBeGreaterThan(35);
  expect(mounts.length).toBeGreaterThan(10);
});

it("every /api route has a limiter mounted before it", () => {
  const open = routes.filter((r) => !UNLIMITED[r.name] && !mounts.some((m) => covers(m, r) && m.index < r.index));
  expect(open.map((r) => r.name)).toEqual([]);
});

it("and the list of exceptions is not stale", () => {
  for (const name of Object.keys(UNLIMITED)) {
    const route = routes.find((r) => r.name === name);
    expect(route).toBeDefined();
    expect(mounts.some((m) => covers(m, route))).toBe(false);
  }
});

it("the account routes are limited loosely, because a carrier shares one address", () => {
  const def = SRC.slice(SRC.indexOf("const accountLimiter = rateLimit("), SRC.indexOf("});", SRC.indexOf("const accountLimiter = rateLimit(")));
  expect(Number(/max: (\d+)/.exec(def)[1])).toBeGreaterThanOrEqual(240);
});

describe("answers and error pages", () => {
  it("nothing under /api may be stored on the way, except the public price list", () => {
    const at = SRC.indexOf("res.set('Cache-Control', 'no-store')");
    expect(SRC.slice(SRC.lastIndexOf("app.use(", at), at)).toContain("app.use('/api',");
    expect(at).toBeLessThan(routes[0].index);
  });

  const at = SRC.indexOf("app.use((err, req, res, next) =>");
  let onError;
  const handled = [];
  new Function("app", "handleError", SRC.slice(at, SRC.indexOf("\n});\n", at) + 4))({ use: (f) => { onError = f; } }, (err, res) => { handled.push(err); res.status(500).json({ error: "Internal server error" }); });
  const run = (err, headersSent = false) => {
    const out = {};
    const res = { headersSent, status(c) { out.status = c; return this; }, json(b) { out.body = b; return this; } };
    onError(err, {}, res, (e) => { out.passedOn = e; });
    return out;
  };

  it("stands after every route, or it would never be reached", () => {
    expect(at).toBeGreaterThan(Math.max(...routes.map((r) => r.index)));
    expect(at).toBeGreaterThan(SRC.indexOf("app.get('/health'"));
  });
  it("a request that could not be read answers its own status and says nothing else", () => {
    for (const status of [400, 413, 415]) {
      expect(run(Object.assign(new Error("Unexpected token at /app/server.js"), { status }))).toEqual({ status, body: { error: "Invalid request" } });
    }
  });
  it("anything else is a logged 500", () => {
    const err = new Error("boom");
    expect(run(err)).toEqual({ status: 500, body: { error: "Internal server error" } });
    expect(handled).toContain(err);
  });
  it("an answer already on its way is left to Express to end", () => {
    const err = new Error("late");
    expect(run(err, true)).toEqual({ passedOn: err });
  });
});
