/**
 * TWO FIRST RUN FIXES, 2026-12-06, from a walkthrough of a brand new install.
 *
 * 1. THE RENEWAL DATE WAS BEHIND "More options", the only field there. Left
 *    empty, the server takes one billing cycle from today, so the reminder (the
 *    app's one promise) could land after the real charge without anybody being
 *    asked. It now sits in the main form, still optional, with a hint saying why.
 * 2. THE GUESS BANNER QUOTED A NUMBER NOBODY CHOSE. Onboarding stores one value
 *    per chip (2, 5, 10, 15), and the dashboard printed it: somebody who tapped
 *    "4-7" read "You guessed 5. You actually have 1 subscription." on their first
 *    add. It now says the range they tapped, and progress, not a verdict.
 */
const fs = require('fs');
const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const SUBS = read('app/(tabs)/subscriptions.tsx');
const DASH = read('app/(tabs)/index.tsx');
const ONB = read('app/onboarding.tsx');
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

describe('the guess banner says the range the person tapped', () => {
  it('passes the range label, never the stored number', () => {
    expect(DASH).toContain('guess: guessLabel');
    expect(DASH).not.toMatch(/guess: estimateBanner\.guess/);
    expect(DASH).toContain('estimateRange(estimateBanner.guess)');
  });

  it("each chip's range matches the label on the chip", () => {
    const opts = [...ONB.matchAll(/\{ label: "([^"]+)", value: (\d+), low: (\d+), high: (\d+|null) \}/g)];
    expect(opts).toHaveLength(4);
    for (const [, label, , low, high] of opts) {
      expect(label).toBe(high === 'null' ? `${low}+` : `${low}-${high}`);
    }
  });

  it('reads as progress in both languages', () => {
    for (const k of ['youGuessed_one', 'youGuessed_other']) {
      expect(en.dashboard[k]).toMatch(/so far/);
      expect(en.dashboard[k]).not.toMatch(/actually/);
      expect(de.dashboard[k]).toMatch(/Bisher/);
    }
    expect(en.dashboard.guessRange).toBe('{{low}} to {{high}}');
    expect(de.dashboard.guessRange).toBe('{{low}} bis {{high}}');
  });
});
