/* Startup retry for the database connection, added 2026-10-24.
 *
 * Moving DATABASE_URL to Railway's private address crashed the backend twice
 * with `getaddrinfo ENOTFOUND postgres.railway.internal` in its first second,
 * while private networking showed ready on both services. A single attempt
 * meant one slow DNS answer took the service down. These tests lift the real
 * initDBWithRetry out of server.js by string index and drive it against a stub
 * initDB, with setTimeout replaced so the waits cost nothing. */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../backend/server.js'), 'utf8');
const start = src.indexOf('const DB_BOOT_RETRYABLE');
const end = src.indexOf('initDBWithRetry()\n');

function load(initDB) {
  const waits = [];
  const fakeSetTimeout = (fn, ms) => { waits.push(ms); fn(); };
  const quiet = { warn: () => {}, log: () => {}, error: () => {} };
  const fn = new Function('initDB', 'setTimeout', 'console',
    src.slice(start, end) + '; return initDBWithRetry;')(initDB, fakeSetTimeout, quiet);
  return { run: fn, waits };
}

function failing(times, code) {
  let calls = 0;
  const initDB = async () => {
    calls++;
    if (calls <= times) { const e = new Error(code); e.code = code; throw e; }
    return 'ready';
  };
  return { initDB, calls: () => calls };
}

async function caught(run) {
  try { await run(); } catch (e) { return e.code; }
  return 'resolved';
}

describe('database startup retry', () => {
  it('is found in server.js and is what boots the server', () => {
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    expect(src).toMatch(/initDBWithRetry\(\)\s*\n\s*\.then\(\(\) => app\.listen/);
  });

  it('succeeds once the private address resolves', async () => {
    const f = failing(3, 'ENOTFOUND');
    const { run, waits } = load(f.initDB);
    expect(await run()).toBe('ready');
    expect(f.calls()).toBe(4);
    expect(waits).toEqual([1000, 2000, 3000]);
  });

  it('gives up after ten attempts, so a wrong address still fails the deploy', async () => {
    const f = failing(99, 'ENOTFOUND');
    const { run } = load(f.initDB);
    expect(await caught(run)).toBe('ENOTFOUND');
    expect(f.calls()).toBe(10);
  });

  it('does not retry an error that is not about reaching the database', async () => {
    const f = failing(99, '42P01');
    const { run, waits } = load(f.initDB);
    expect(await caught(run)).toBe('42P01');
    expect(f.calls()).toBe(1);
    expect(waits).toEqual([]);
  });

  it('waits for a database that is still starting up', async () => {
    const f = failing(2, '57P03');
    const { run } = load(f.initDB);
    expect(await run()).toBe('ready');
  });

  it('waits after a connect timeout, which carries no code', async () => {
    // The last one is a migration that hit DB_QUERY_TIMEOUT_MS behind a lock.
    for (const message of ['timeout exceeded when trying to connect', 'Connection terminated due to connection timeout', 'Query read timeout']) {
      let calls = 0;
      const { run } = load(async () => { calls++; if (calls < 3) throw new Error(message); return 'ready'; });
      expect(await run()).toBe('ready');
    }
  });

  it('does not wait on an error that only happens to have no code', async () => {
    let calls = 0;
    const { run } = load(async () => { calls++; throw new Error('column "x" does not exist'); });
    await caught(run);
    expect(calls).toBe(1);
  });

  it('caps each wait at five seconds', async () => {
    const f = failing(9, 'ECONNREFUSED');
    const { run, waits } = load(f.initDB);
    await run();
    expect(Math.max(...waits)).toBe(5000);
  });
});

/* A database link that goes silent (2026-12-27). Without a client side query
   timeout a query on a dead socket waits for the kernel, ten of them hold the
   whole pool, and the service stays down long after the link is back. Measured
   on the real server behind a proxy that stops passing bytes for 5 seconds:
   still down 90 seconds later without this line, serving at 15 seconds with it. */
describe('a query that never gets an answer', () => {
  const pool = src.slice(src.indexOf('const pool = new Pool({'), src.indexOf("pool.on('error'"));
  const ms = Number(/const DB_QUERY_TIMEOUT_MS = (\d+);/.exec(src)?.[1]);

  it('gives its connection back before the app itself gives up at 20 seconds', () => {
    expect(pool).toMatch(/query_timeout: DB_QUERY_TIMEOUT_MS,/);
    expect(ms).toBeGreaterThanOrEqual(5000);
    expect(ms).toBeLessThan(20000);
  });

  it('never puts a connection that failed to roll back into the pool again', () => {
    const releases = src.match(/client\.release\([^)]*\)/g) || [];
    expect(releases.length).toBeGreaterThan(2);
    expect(releases.filter((r) => r !== 'client.release(broken)')).toEqual([]);
  });
});
