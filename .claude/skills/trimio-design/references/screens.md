<!-- Moved word for word from SKILL.md on 2026-12-10, when the skill was cut
to its rules (gstack write-skill: rule in the skill, story in a reference).
SKILL.md holds the rule; this file holds why, where it came from, and what
was measured. -->

# Screens: the sweep, the redesign, the theme, Android controls

## Before you approve any screen, sweep it

Contrast is one of three things that only measurement finds. The other two are
touch targets and type size, and all three have shipped defects that survived
months of looking at the app.

```bash
python3 .claude/skills/trimio-design/scripts/check_screens.py app/ components/
python3 .claude/skills/trimio-design/scripts/check_screens.py --targets app/
python3 .claude/skills/trimio-design/scripts/check_screens.py --type app/
python3 .claude/skills/trimio-design/scripts/check_screens.py --hex app/
python3 .claude/skills/trimio-design/scripts/check_screens.py --forms app/
```

Note the FULL path. Releases are run from the repo root, where a bare
`scripts/...` fails: the release skill already made exactly that mistake.

**targets** flags a touchable whose resolved style sets no minHeight, height or
vertical padding and whose tag carries no hitSlop. Such a control is exactly as
tall as its contents, so an icon beside small text lands around 14dp against a
48dp floor. Deliberately conservative: it reports only the provably wrong case,
so a control that sets padding is left alone even though it may still be short.
When fixing one, prefer `minHeight` over padding, because padding leaves the
height at the mercy of the font's line metrics and minHeight makes it provable.

**type** flags `fontSize` under 12, Material's floor for body text.

**hex** inventories colours written into a screen rather than taken from
lib/theme.ts. This is the noisy one: roughly half of what it finds is
deliberate. A hex that MATCHES a palette token is the more suspicious case, not
the less, because a hardcoded `#142B3A` means dark mode renders ink navy where
the theme would have sent something else.

**forms** flags a text field that holds a credential or a code and does not
say so. A password field (secureTextEntry) needs `autoComplete`
`current-password` (sign in, confirming) or `new-password` (sign up, change);
an email field needs `autoComplete="email"`, `keyboardType="email-address"` and
`autoCapitalize="none"`; a numeric code field needs
`autoComplete="one-time-code"`. Any field with `contextMenuHidden` is flagged,
because that blocks paste. Android's autofill, Google Password Manager for most
people, finds these fields ONLY through the hint: until 2026-11-01 none of the
app's 25 fields carried one, so signing in on a new phone meant typing both
from memory. The values are React Native's cross platform names, which
TextInput.js maps on Android to `password`, `password-new` and `sms-otp`; that
was read from the v0.79.6 source rather than remembered. An unknown value is
not a crash there (it logs and switches autofill off for that field), but it
silently does nothing, so use the names above.

None of the four exits non-zero. A report that fails the build gets disabled,
and this repo already has a workflow that was red on every push until nobody
read red any more. The forms rule is the exception that proves the point: it
has no noise, so its gate is a test, `__tests__/form-autofill-and-ellipsis.test.js`,
not this script's exit code.

## Redesigning a screen: the generated look, and how to tell (2026-11-07)

The owner's brief for the redesign: the app "looks AI generated" and must look
"expensive, premium and professional". Two GitHub skills were read in full for
it and NEITHER IS INSTALLED, for the same reason as the Vercel rules above:

- `anthropics/skills` `frontend-design` (read at `2c5958e`). Web focused, but
  its list of what generated interfaces cluster on is the most precise
  description of the owner's complaint there is. The rules taken from it:
  1. **No middle dots joining meta text** ("A · B · C"). Use a comma, a
     preposition ("a year for 5 subscriptions") or two lines.
  2. **No arrow appended to link or button text.** A chevron icon carries
     "goes somewhere" in this app, as the View all row already does.
  3. **No all caps labels, no eyebrow above every heading.** Same rule as the
     site's, now for the app.
  4. **Not the card kit:** identical rounded cards, one radius on everything,
     the same soft grey shadow under each. Cards here are hairline bordered
     with no shadow, and a card exists only to group rows.
  5. **Spend boldness in one place.** One element per screen leads (the
     dashboard's monthly total, in `type.display`); everything around it is
     quiet. "Remove one accessory" before calling a screen done.
  6. **Copy:** the button names the action, the toast repeats the button's
     verb, an empty state says what to do next.
  Rules 1 and 2 are text and are GATED: `__tests__/redesign-tells.test.js`
  scans every screen in its `REDONE` list. Add each screen there when its
  redesign lands. The rest are a review, done on the rendered screen.
  ITS OWN FIRST RUN FOUND THREE TELLS IN THE FIRST REDESIGNED SCREEN, written
  by the same session that later read the list: two middle dots and an arrow
  on the dashboard. Check a screen against this list BEFORE showing it.
  THE CREAM TELL IS GONE, 2026-11-12: a warm cream ground near `#F4F1EA` is
  trait one on that list, Trimio's ground was `#F7F6F1`, and the owner read
  the app as AI made. The ground is `#F3F5F6` now (mixed from Ink Navy's hue,
  not a UI kit grey) with white cards. Navy, mint and the icon stayed.
- `nextlevelbuilder/ui-ux-pro-max-skill` (read at `b7d5353`). A searchable
  database of styles and palettes for generating a design system from
  nothing, which Trimio does not need, plus a React Native file of generic
  coding advice. Its `references/pro-rules.md` app checklist overlaps what
  this skill already measures (contrast, 48dp targets, safe areas, a 4/8 point
  rhythm, one icon family). Its search script was not run: a safety check
  refused executing code from outside the repo.

The scale every redone screen takes its numbers from is `space`, `radius`,
`type` and `tabular` in `lib/theme.ts`. A number off that scale is a decision.

## The theme's own contrast is a CI gate, not a habit

`__tests__/theme-contrast.test.js` computes the WCAG ratio of every
text-bearing token against the ground it actually renders on, in both themes,
from `lib/theme.ts`. It is the reason the quiet grey cannot fail again: three
tokens shared one hex per theme and all six pairings were under 4.5:1, with the
light one at 2.85:1, under even the 3:1 floor.

Do not duplicate that here. Use `check_contrast.py` for a pairing that is not
yet in the theme, and `check_screens.py` for what the gate cannot see.

THE OLD GAP IS CLOSED: dark `primary` was the mint #2F8E71 (4.02:1 under
white, 3.94:1 as text on the dark card). Since 2026-11-08 no screen puts text
on it or sets text in it, and since 2026-11-12 it is the light ink #F2F1EC,
the same as `text`, which the theme test asserts. A chosen state or a
status toast fills with `text` (or the status colour) and labels with `bg`; since
2026-12-27 a button fills with `action` and labels with `onAction`. `__tests__/dark-mode-fills.test.js` scans for a primary
fill, a literal white label and primary as a text colour, and for a pull to
refresh that sets its arrow colour without its circle (Android draws the
circle white, so a light arrow on it vanished in dark mode).

## lib/theme.ts: primary is for marks, not for text

`primary` used to be both a fill behind white text and a text colour on a
surface, so it had to pass in both directions at once, and in dark mode it
passed neither for text. Since 2026-11-08 it carries no text at all: it is
the colour of spinners, the refresh tint, the limit meter, one border and the
top weekly bar, where the floor is 3:1.

- Light theme primary is Ink Navy.
- Dark theme primary is the light ink `#F2F1EC`, the same as `text`, since
  2026-11-12. It was the mint `#2F8E71` before, which made spinners, the limit
  meter, the top weekly bar and the active tab green for no reason.
- The bright mint lives in the separate `accent` token.

**Do not put text on a primary fill, and do not set text in primary.** That was
the 4.02:1 and 3.94:1 dark mode gap, at some 36 call sites until 2026-11-08.
The rule now: fill with `text`, label with `bg`. For a status colour (success,
danger) keep the fill and label with `bg`: 4.83:1 and above in both themes,
where white on dark success, which is Soft Mint, was 2.10:1.

## Two Android controls the web preview cannot show you

Both shipped wrong on 2026-11-12 after passing every rendered screenshot,
because react-native-web draws neither the way Android does. Read the code for
these, and ask for a phone screenshot before calling them fine.

- **Switch.** Android draws React Native's Switch with SwitchCompat: the knob
  is wider than the track and spills onto the card. So the knob has to show
  against the CARD, not only the track, and on and off have to differ by more
  than knob position. Use the theme's `switchOn`, `switchOff` and
  `switchThumb`, never ad hoc colours. When "on" moved from green to ink, the
  off track was left at `textSecondary`, 2.28:1 from on, and the dark knob was
  the card's own colour, so its overhang vanished. Light: navy on, a navy-grey
  off (3.06:1 on the card), white knob. Dark: a light ink knob (14:1 on the
  card) over tracks 3.08:1 apart; on is not ink there, since a light knob on a
  light track disappears. `theme-contrast.test.js` measures every pairing and
  fails on any Switch not using the tokens.
- **RefreshControl.** Android draws the pull to refresh arrow on its own
  WHITE circle. A light tint (dark mode's ink) on that circle is 1.13:1, so
  any `colors` must come with `progressBackgroundColor={c.card}`.
  `dark-mode-fills.test.js` fails without it.
