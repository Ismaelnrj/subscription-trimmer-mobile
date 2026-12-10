<!-- Moved word for word from SKILL.md on 2026-12-10, when the skill was cut
to its rules (gstack write-skill: rule in the skill, story in a reference).
SKILL.md holds the rule; this file holds why, where it came from, and what
was measured. -->

# Colour: the palette, mint, categories, the split bar

Trimio's palette has a specific trap in it: **Soft Mint looks like it should
carry text and cannot.** It reads as a confident brand colour, so people put
white text on it or set headings in it, and both fail contrast badly enough to
be unreadable for some users. Every rule below exists because something broke.

The single most useful habit this skill encodes: **measure, do not eyeball.**
Contrast is not intuitable. Soft Mint on the light ground looks fine to most people
with good vision on a good screen and measures 1.9:1, which is under even the
loosest floor there is.

## Before you approve any colour pairing

Run the checker rather than guessing:

```bash
python3 scripts/check_contrast.py "#55C6A3" "#F3F5F6"     # two colours
python3 scripts/check_contrast.py --palette                # the whole palette
python3 scripts/check_contrast.py --image frame.jpg        # sample an image
```

It reports the WCAG ratio and which floors pass: 4.5:1 for normal text, 3:1
for large text and UI boundaries. `--image` finds the dominant text-like
colours in a screenshot or video frame and checks them against their
background, which is how you review a promo video or a store screenshot.

## The palette

| Role | Hex | Notes |
|---|---|---|
| Ink Navy | `#142B3A` | The workhorse. White on it is about 12:1, always safe |
| Ground | `#F3F5F6` | Light grey mixed from Ink Navy's hue (204 degrees). Was the cream `#F7F6F1` until 2026-11-12 |
| Card | `#FFFFFF` | Pure white, no outline in light (`cardBorder`); dark keeps its outline |
| Rule | `#E2E6E9` | Hairlines, dividers, control borders |
| Slate | `#52616B` | Secondary text |
| Soft Mint | `#55C6A3` | **Marks things. Never carries them.** See below |
| Deepened Mint | `#1F7A62` | Use when type must read as mint. 4.78:1 on the ground, 5.23:1 on a card |
| Warm Amber | `#E6A34A` | Text version `#96631B` |
| Muted Coral | `#D96B62` | Text version `#B8473D`. **Not `#C4544A`**, which this table claimed for months: measured it is 4.12:1 on the ground and 3.93:1 on `dangerLight`, where an error message actually sits |

MINT MEANS GOOD NEWS AND NOTHING ELSE, since 2026-11-12: money a person keeps,
or something done and fine. Anything that only wants emphasis (a switch that
is on, a tick in a table, a selected item, an icon) takes ink. Decorative mint
is the template look. `__tests__/mint-only-for-good-news.test.js` lists every
place a green token may appear, with its reason, and fails on a new one.
The restraint is the point. When a design feels flat, the fix is hierarchy and
spacing, not more mint.

## The mint rule, which is the one that keeps getting broken

Soft Mint `#55C6A3` measures **2.1:1 under white text** and **1.9:1 as text on
the light ground**. Both are under the 3:1 large-text floor, so there is no size at
which either becomes acceptable.

**Mint is for:** fills, rules, underlines, offset shadows, dots, trim tabs,
progress tracks, and pills where navy sits on mint (7.0:1, comfortable).

**Mint is never:** a fill behind white text, running text, a heading, or a
caption over video.

When something must read as mint, use `#1F7A62`. It is close enough that
nobody notices the substitution and it measures 4.78:1 on the ground.

A decorative rule in mint is fine at any contrast, because a rule is not text
and contrast floors do not apply to it. Do not "fix" those.

## lib/categories.ts: declaration order is load bearing

The ten real categories are a validated categorical palette, checked against
the warm white ground (and again on 2026-11-12 on the cool ground `#F3F5F6`
and on white, same results) on the **adjacent** pairlist, which was the right test
for the old Stats donut, whose slices only touched their neighbours. The split
bar that replaced it (2026-11-07) draws parts by amount, not in declaration
order, so adjacency there is not guaranteed by this file: identity rests on
the 2dp gaps between parts and a named row for each, never on colour alone.

**Reordering the map without re-validating silently reintroduces failures.**
Red with olive-green, and orange with green, both fail when adjacent. They are
currently kept apart by the declaration order alone, which means the order is
not cosmetic.

If you add, remove or reorder a category, re-run the adjacency check before
shipping. `other` is the one deliberate neutral and should stay that way.

These colours drive four surfaces at once: quick-add icons, subscription card
icons, the Stats split bar and its rows, and calendar day dots. A change is
never local.

## The Stats split bar caps at 6 named parts

Plus a labelled Other row in a neutral (`textMuted`), never a category colour.
`DONUT_SLICES` in `app/(tabs)/analytics.tsx`, a name kept from the donut the
split bar replaced on 2026-11-07; the cap carried over unchanged.

Three was tried first and was wrong: tighter than the colours require, and it
hid real categories, which defeats the chart. Eleven is also wrong, because at
that count the colours stop being tellable apart. Six plus Other is the point
where both constraints are satisfied.

If a part is folded into Other, say so in the rows. An unexplained segment
reads as a bug.
