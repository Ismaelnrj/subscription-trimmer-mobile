/**
 * A FIRST RUN FIX, 2026-12-06, from a walkthrough of a brand new install.
 *
 * 1. THE RENEWAL DATE WAS BEHIND "More options", the only field there. Left
 *    empty, the server takes one billing cycle from today, so the reminder (the
 *    app's one promise) could land after the real charge without anybody being
 *    asked. It now sits in the main form, still optional, with a hint saying why.
 */
const fs = require('fs');
const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const SUBS = read('app/(tabs)/subscriptions.tsx');
const en = JSON.parse(read('locales/en.json'));
const de = JSON.parse(read('locales/de.json'));

describe('the renewal date is in the main form', () => {
  it('no toggle hides it', () => {
    // Case-insensitive on purpose: the first version matched /showAdvanced/ and so
    // missed two leftover setShowAdvanced(false) calls, which only the CI type check caught.
    expect(SUBS).not.toMatch(/showadvanced/i);
    expect(SUBS).not.toMatch(/moreoptions/i);
    expect(en.subscriptions.moreOptions).toBeUndefined();
    expect(de.subscriptions.moreOptions).toBeUndefined();
  });

  it('the field is followed by the hint that says why it matters', () => {
    const field = SUBS.indexOf('value={formData.nextBillingDate}');
    const hint = SUBS.indexOf('t("subscriptions.nextBillingHint")');
    expect(field).toBeGreaterThan(-1);
    expect(hint).toBeGreaterThan(field);
    expect(hint - field).toBeLessThan(300);
    expect(en.subscriptions.nextBillingHint).toMatch(/one billing cycle from today/);
    expect(de.subscriptions.nextBillingHint).toMatch(/Abrechnungszeitraum ab heute/);
  });
});

