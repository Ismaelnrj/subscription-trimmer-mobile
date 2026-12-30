---
name: trimio-design
description: Trimio's brand palette, contrast floors, category colour constraints and copy rules, with scripts that measure rather than eyeball. Use this whenever work touches how Trimio looks or reads: picking or changing any colour, editing lib/theme.ts or lib/categories.ts, designing or reviewing a screen, building the Stats split bar or any chart, writing or reviewing Play Store copy, in-app strings, locale files, video captions, ad copy or landing page text, reviewing a screenshot or promo video frame, or answering "does this look right". Also use it before saying any colour pairing is fine, because several Trimio colours fail contrast in ways that look acceptable to the eye. Also use it before adding or editing a text field (login, signup, password, codes), and before changing the landing page or the cancellation guide pages.
---

# Trimio design and copy rules

**Measure, do not eyeball.** Contrast is not intuitable: Soft Mint on the light
ground looks fine on a good screen and measures 1.9:1, under every floor there
is. Every rule below exists because something broke. Why each one exists, and
what was measured, is in `references/`, read when the task needs it.

## Colour pairings

```bash
python3 scripts/check_contrast.py "#55C6A3" "#F3F5F6"     # two colours
python3 scripts/check_contrast.py --palette                # the whole palette
python3 scripts/check_contrast.py --image frame.jpg        # sample an image
```

Floors: 4.5:1 for normal text, 3:1 for large text and UI boundaries.
`--image` finds text colours in a screenshot or video frame and checks them
against their background.

The theme's own pairings are a CI gate, `__tests__/theme-contrast.test.js`,
both themes, every text token on the ground it renders on. Use
`check_contrast.py` only for a pairing not yet in the theme.

## Screens: sweep before approving

Run from the repo root with the FULL path (a bare `scripts/...` fails there):

```bash
python3 .claude/skills/trimio-design/scripts/check_screens.py app/ components/
python3 .claude/skills/trimio-design/scripts/check_screens.py --targets app/
python3 .claude/skills/trimio-design/scripts/check_screens.py --type app/
python3 .claude/skills/trimio-design/scripts/check_screens.py --hex app/
python3 .claude/skills/trimio-design/scripts/check_screens.py --forms app/
```

- **targets**: a touchable with no minHeight, height, vertical padding or
  hitSlop. Fix with `minHeight` (48dp floor), not padding. A clean report
  does not prove 48dp: a control that sets any padding is not checked.
- **type**: `fontSize` under 12.
- **hex**: colours written into a screen instead of taken from `lib/theme.ts`.
  Noisy, about half deliberate. A hex that MATCHES a palette token is the more
  suspicious one: dark mode never reaches it.
- **forms**: a password field needs `autoComplete` `current-password` or
  `new-password`; an email field `autoComplete="email"`,
  `keyboardType="email-address"`, `autoCapitalize="none"`; a code field
  `autoComplete="one-time-code"`. Never `contextMenuHidden` (it blocks paste).
  Use exactly these React Native names: an unknown value silently switches
  autofill off. Gated by `__tests__/form-autofill-and-ellipsis.test.js`.

None of them exits non-zero, on purpose: a red report nobody can clear gets
ignored. Details: `references/screens.md`.

## Redesigned screens: no generated look

The owner's brief (2026-11-07): the app must not look AI generated. Before
showing a screen, check it against:

1. No middle dots joining meta text ("A · B · C").
2. No arrow appended to link or button text; a chevron icon carries it.
3. No all caps labels, no eyebrow above every heading.
4. Not the card kit: cards are hairline bordered, no shadow, and exist only to
   group rows.
5. One element leads per screen (the dashboard's total in `type.display`);
   remove one accessory before calling it done.
6. The button names the action, the toast repeats its verb, an empty state
   says what to do next.
7. No warm cream ground (near `#F4F1EA`). Trimio's old cream was read as
   AI made; the ground stays the grey below.

Rules 1 and 2 are gated by `__tests__/redesign-tells.test.js`: add each screen
to its `REDONE` list when its redesign lands; the rest are judged on the
rendered screen. Numbers come from `space`,
`radius`, `type` and `tabular` in `lib/theme.ts`; one off that scale is a
decision. The skills this came from, and the cream ground that was itself a
tell: `references/screens.md`.

## The palette

| Role | Hex | Notes |
|---|---|---|
| Ink Navy | `#142B3A` | The workhorse. White on it is about 12:1 |
| Ground | `#F3F5F6` | Grey mixed from Ink Navy's hue. Was cream `#F7F6F1` until 2026-11-12 |
| Card | `#FFFFFF` | No outline in light (`cardBorder`); dark keeps its outline |
| Rule | `#E2E6E9` | Hairlines, dividers, control borders |
| Slate | `#52616B` | Secondary text |
| Warm Apricot | `#FFB56B` | The button to press (navy label), nothing else |
| Soft Mint | `#55C6A3` | The logo and good news. Never type |
| Deepened Mint | `#1F7A62` | When type must read as mint. 4.78:1 on the ground, 5.23:1 on a card |
| Warm Amber | `#E6A34A` | Retired from the app and the site 2026-12-30: too close to the button |
| Muted Coral | `#D96B62` | The one alarm. Text version `#B8473D`, **not `#C4544A`** (4.12:1, 3.93:1 on `dangerLight`) |

One brand system everywhere: the site, videos and carousels use this palette
too. The cream `#F7F6F1` is retired except on the launch screen of builds 40
and 41; `__tests__/landing-palette.test.js` keeps it off the website.

Every measured pairing: `references/palette.md`. Why each colour rule exists:
`references/colour.md`.

## The button, the alarm and mint

- **The bright 10 is the button to press, and it is Warm Apricot** (the owner,
  2026-12-27, 60-30-10; apricot "exclusively for primary actions" since
  2026-12-30, mint before): ground and cards are the 60, Ink Navy the 30 (the
  stage, chosen states, text), and `c.action` fills a screen's main button under
  a `c.onAction` navy label, 8.4:1, the same in both themes. Everything beside it
  is outlined or plain text; a button that cannot be pressed yet is outlined too.
  Never for a chosen state. `__tests__/one-main-action.test.js` holds it.
- **One alarm colour, coral (`danger`), used rarely**: a trial with 3 days or
  less, a budget from 80%, an error, a delete. There is no amber in the app: in
  dark it was the button's colour (2.9 apart; coral is 15). A notice that is not
  urgent (verify your email, the Premium label) is ink.
- The website's install and sign up buttons are the app's button; a test reads
  the colour from `lib/theme.ts`.
- **Mint means good news and nothing else**: money a person keeps, or
  something done and fine. Emphasis (a switch that is on, a tick, a selected
  item, an icon) takes ink. `__tests__/mint-only-for-good-news.test.js` lists
  every allowed place with its reason. A flat design needs hierarchy and
  spacing, not more mint.
- Soft Mint is 2.1:1 under white and 1.9:1 as text, under the 3:1 floor at any
  size. **For** fills, rules, underlines, offset shadows, dots, trim tabs,
  progress tracks, and pills with navy on mint (7.0:1). **Never** a fill behind
  white text, running text, a heading or a caption over video.
- Type that must read as mint is `#1F7A62`.
- Contrast floors do not apply to a mint rule or dot (it is not text), so never
  "fix" one for contrast. Whether mint belongs there at all is the good news
  rule above.

## lib/theme.ts: primary is for marks, not text

- `primary` colours spinners, the refresh tint, the limit meter, one border and
  the top weekly bar (floor 3:1). Light: Ink Navy. Dark: `#F2F1EC`, the same
  as `text`. Bright mint is `accent`.
- **No text on a primary fill, no text set in primary.** A chosen state
  or a toast fills with `text` and labels with `bg`; a button fills with `action`
  and labels with `onAction`; a status fill (success, danger) keeps its colour and labels with `bg`.
  `__tests__/dark-mode-fills.test.js` scans for all three.

## Two Android controls the web preview draws wrong

Read the code and ask for a phone screenshot before calling either fine.

- **Switch**: SwitchCompat's knob overhangs the track onto the card, so it must
  show against the card and on and off must differ by more than position. Use
  only `switchOn`, `switchOff`, `switchThumb`; `theme-contrast.test.js` fails
  on any other.
- **RefreshControl**: Android draws the arrow on a WHITE circle, so any
  `colors` comes with `progressBackgroundColor={c.card}`.
  `dark-mode-fills.test.js` fails without it.

## lib/categories.ts and the Stats split bar

- **Declaration order is load bearing.** Red beside olive green and orange
  beside green fail when adjacent and are kept apart only by the order. Adding,
  removing or reordering a category means re-running the adjacency check
  (`references/palette.md`). `other` stays the one neutral.
- These colours drive four surfaces: quick-add icons, subscription card icons,
  the split bar and its rows, calendar day dots. A change is never local.
- The split bar draws parts by amount, so identity rests on the 2dp gaps and a
  named row each, never colour alone.
- **6 named parts plus Other** (`DONUT_SLICES` in `app/(tabs)/analytics.tsx`),
  Other in `textMuted`, never a category colour. Three hid real categories;
  eleven are not tellable apart. Say in the rows what was folded into Other.
  The validation history: `references/colour.md`.

## Copy: no dash between clauses, and "…"

In anything a user reads (store copy, in-app strings, locales, captions, ASO,
landing page, emails): no dash, en dash or em dash separating clauses. Use a
colon, comma or period. Hyphens in compounds are fine ("E-Mail", "opt-out").
Not code comments or internal docs. Always "…", never "...".

```bash
python3 scripts/check_copy.py locales/en.json locales/de.json
python3 scripts/check_copy.py store-listing-de.md
python3 scripts/check_copy.py --parity locales/en.json locales/de.json
```

- Fixing English, look at the German first: it was written to the rule. But
  German tolerates a comma splice where English needs a period.
- `--parity` compares key names AND the `{{...}}` tokens. Equal key counts
  prove nothing: i18next drops an unused placeholder in silence.
- The locale files are gated by `__tests__/form-autofill-and-ellipsis.test.js`.
  The cases behind each rule: `references/copy.md`.

## Store copy: count the category terms

```bash
python3 scripts/check_copy.py --keywords de "Abos, Kosten, Testphasen. ..."
python3 scripts/check_copy.py --keywords en "..." --against "the line it replaces"
```

A short description does discovery and conversion; reading only catches the
second. **Zero CATEGORY terms fails**, and supporting terms never stand in for
one. It prints the surface form it matched (`kostenlos` contains `kosten`), so
read what matched and overrule the count when needed. The term lists at the top
of `check_copy.py` are a marketing judgement, edited when the positioning
changes. The line that started it: `references/copy.md`.

## The site: landing and guide pages

```bash
node .claude/skills/trimio-design/scripts/check_landing.js
node .claude/skills/trimio-design/scripts/check_landing.js backend/landing-de.html
```

Measures the GENERATED pages, both languages and every guide, in Chromium with
Montserrat loaded. Exit 1 is a failed rule, exit 2 means it could not measure
honestly. Fix `tools/landing-source.html` or `tools/landing-de.json`, then run
`tools/build-landing.py`; never edit generated HTML. The rules: the hero's
headline and first button fit at 360x640, 390x844 and 1280x800; the hero lead
is 20 words or fewer (write the German to the limit); eyebrows are rare (two
plain sections after one); nothing scrolls sideways at 320 or 360; every
control, link and image has a name; one h1 and no skipped level; every focus
stop looks different; nothing moves under reduce motion; layout shift is
reported, never failed (`font-display: optional` was weighed and left out on
purpose); the German page has no two word English string. Each
rule's reason and first measurement: `references/site.md`.

## Read and declined: do not install

taste-skill, Vercel's web interface guidelines skill (it fetches its rules
unpinned on every run, in a repo that deploys on push), Awesome DESIGN.md,
Anthropic's frontend-design and ui-ux-pro-max. The parts worth keeping are
already rules above; why each was declined is in `references/site.md` and
`references/screens.md`.

## Screenshots and video frames

1. `check_contrast.py --image` on it.
2. **Android only**: an iPhone frame or App Store badge is a factual error.
3. The footage is current, not from before a fix shipped.
4. The mark: a chevron pointing right, inner edge a V, outer edge a circular
   arc, a mint triangle nesting into the V.

## Posts

Load `trimio-social` too for anything posted (the gate, the claims, the caption
tools). `check_copy.py` still runs on every caption in both languages. Its
humanizer is English only, and its data was changed to keep "15,99 €", "…" and
„…“; never run an unchanged upstream copy on Trimio text.

## When a rule conflicts with what looks good

Say so with the numbers and offer the nearest option that passes: "That mint
heading is 1.9:1, which fails; `#1F7A62` looks almost identical and passes at
4.8:1." The floors decide readable or unreadable for low vision, a dim screen
or outdoors; they are not taste.
