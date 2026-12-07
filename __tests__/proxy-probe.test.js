/**
 * GET /api/admin/proxy-probe: what req.ip holds behind Railway's edge.
 *
 * The handler is lifted out of server.js and driven with the three shapes the
 * edge could produce. What this cannot say is which shape Railway produces:
 * that is read once from the deployed server with the owner's PowerShell
 * command, and recorded in docs/history.md.
 *
 * The privacy test is the one that matters most: the probe exists to answer a
 * question about addresses without ever returning one.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const src = fs.readFileSync(path.join(__dirname, '..', 'backend', 'server.js'), 'utf8');

function lift(signature) {
  const i = src.indexOf(signature);
  expect(i).toBeGreaterThan(-1);
  const j = src.indexOf('\n}\n', i);
  expect(j).toBeGreaterThan(i);
  return src.slice(i, j + 2);
}

const MARKER = '203.0.113.7';
const CLIENT = '81.2.69.160';
const HOP = '100.64.0.9';

function build() {
  const make = new Function(
    'crypto',
    "const PROXY_PROBE_MARKER = '203.0.113.7';\n" +
    lift('function secretMatches(') + '\n' +
    lift('function isPrivateAddress(') + '\n' +
    lift('function rateLimitKey(') + '\n' +
    lift('function proxyProbe(') + '\n; return { proxyProbe, isPrivateAddress };'
  );
  return make(crypto);
}

function call(handler, req) {
  const out = { status: 200, body: null };
  const res = {
    status(code) { out.status = code; return res; },
    json(body) { out.body = body; return res; },
  };
  handler(req, res);
  return out;
}

const SECRET = 'probe-test-secret';
let saved;
beforeAll(() => { saved = process.env.CRON_SECRET; process.env.CRON_SECRET = SECRET; });
afterAll(() => { process.env.CRON_SECRET = saved; });

function req(ip, xff, realIp, secret = SECRET) {
  const headers = { 'x-cron-secret': secret };
  if (xff != null) headers['x-forwarded-for'] = xff;
  if (realIp != null) headers['x-real-ip'] = realIp;
  return { ip, headers };
}

describe('proxy probe', () => {
  const { proxyProbe, isPrivateAddress } = build();

  test('refuses without the secret, and when the secret is unset', () => {
    expect(call(proxyProbe, req(CLIENT, MARKER, MARKER, 'wrong')).status).toBe(401);
    const keep = process.env.CRON_SECRET;
    delete process.env.CRON_SECRET;
    try {
      expect(call(proxyProbe, req(CLIENT, MARKER, MARKER, '')).status).toBe(401);
    } finally {
      process.env.CRON_SECRET = keep;
    }
  });

  test('an edge that appends the client: req.ip is public and not the spoof', () => {
    const { body } = call(proxyProbe, req(CLIENT, `${MARKER}, ${CLIENT}`, CLIENT));
    expect(body).toMatchObject({
      xffEntries: 2, markerIndexInXff: 0, reqIpIsMarker: false,
      reqIpPrivate: false, reqIpIsLastXff: true, reqIpEqualsRealIp: true,
      realIpIsMarker: false,
    });
  });

  test('an edge that passes the header through: the spoof is req.ip', () => {
    const { body } = call(proxyProbe, req(MARKER, MARKER, MARKER));
    expect(body.reqIpIsMarker).toBe(true);
    expect(body.realIpIsMarker).toBe(true);
  });

  test('a second hop behind the edge: req.ip is private, one bucket for all', () => {
    const { body } = call(proxyProbe, req(HOP, `${MARKER}, ${CLIENT}, ${HOP}`, CLIENT));
    expect(body.reqIpPrivate).toBe(true);
    expect(body.xffPrivate).toEqual([false, false, true]);
    expect(body.reqIpEqualsRealIp).toBe(false);
  });

  test('the first live reading: two public hops, req.ip the edge, X-Real-IP the client', () => {
    const { body } = call(proxyProbe, req('34.1.2.3', `${CLIENT}, 34.1.2.3`, CLIENT));
    expect(body).toMatchObject({
      xffEntries: 2, markerIndexInXff: -1, xffPrivate: [false, false],
      realIpIsMarker: false, reqIpIsMarker: false, reqIpPrivate: false,
      reqIpIsLastXff: true, reqIpEqualsRealIp: false,
      realIpIndexInXff: 0, keyFollowsRealIp: true,
    });
  });

  test('never returns an address, only booleans and counts', () => {
    for (const r of [
      req(CLIENT, `${MARKER}, ${CLIENT}`, CLIENT),
      req(HOP, `${MARKER}, ${CLIENT}, ${HOP}`, CLIENT),
      req('2001:db8:1:2::5', `${MARKER}, 2001:db8:1:2::5`, '2001:db8:1:2::5'),
    ]) {
      const text = JSON.stringify(call(proxyProbe, r).body);
      for (const addr of [MARKER, CLIENT, HOP, '2001:db8']) expect(text).not.toContain(addr);
      for (const v of Object.values(JSON.parse(text)).flat()) {
        expect(['boolean', 'number'].includes(typeof v) || v === null).toBe(true);
      }
    }
  });

  test('private ranges, including IPv4 inside IPv6 and Railway style ULA', () => {
    for (const a of ['10.1.2.3', '172.20.0.1', '192.168.1.1', '100.64.0.1', '127.0.0.1',
      '::ffff:10.0.0.1', '::1', 'fd12:3456::1', 'fe80::1']) expect(isPrivateAddress(a)).toBe(true);
    for (const a of [CLIENT, MARKER, '172.32.0.1', '100.128.0.1', '2a02:8388::1', '']) {
      expect(isPrivateAddress(a)).toBe(false);
    }
  });
});
