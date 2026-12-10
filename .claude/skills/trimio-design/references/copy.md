<!-- Moved word for word from SKILL.md on 2026-12-10, when the skill was cut
to its rules (gstack write-skill: rule in the skill, story in a reference).
SKILL.md holds the rule; this file holds why, where it came from, and what
was measured. -->

# Copy: the dash rule, store copy, parity, screenshots, posts

## The copy rule: no dash as clause-separating punctuation

In anything a user reads (Play Store copy, in-app strings, locale files, video
captions, ASO copy, landing page, emails), a dash, en dash or em dash is never
used to separate clauses. Use a colon, comma or period.

```bash
python3 scripts/check_copy.py locales/en.json locales/de.json
python3 scripts/check_copy.py store-listing-de.md
```

This does not apply to code comments or internal docs. Hyphens inside compound
words are fine: "E-Mail", "Google-Konto", "opt-out". The checker knows the
difference, it looks for a dash with whitespace around it and for en/em dashes
anywhere.

When fixing English copy, check what the German counterpart does first. The
German locale was written to this rule and its punctuation choice is usually
the right answer. Watch for one trap: German tolerates a comma splice where
English needs a period, so a comma is not always the right port.

**The same pass enforces the ellipsis: "…", never "...".** One character cannot
break across a line, and it is the form a screen reader treats as a pause. All
18 loading and search strings in the two locale files used three full stops
until 2026-11-01. `check_copy.py` reports both rules together, and
`__tests__/form-autofill-and-ellipsis.test.js` gates the locale files in CI.

## Store copy: count the head terms, do not read for them

A Play short description does TWO jobs at once, discovery and conversion, and
the second is the one you can see. Copy written only for conversion silently
pays for it out of the first.

```bash
python3 scripts/check_copy.py --keywords de "Abos, Kosten, Testphasen. ..."
python3 scripts/check_copy.py --keywords en "..." --against "the line it replaces"
```

It reports the character count against Play's 80 limit, applies the dash rule,
and splits terms into two tiers. **Zero CATEGORY terms fails.** Supporting
terms never substitute for one, because somebody searching for this app does
not yet know what makes it different.

WHY IT EXISTS: on 2026-09-22 a proposed German line, `Jede Verlängerung im
Blick. Über 30 Anleitungen zum Kündigen. Ohne Bankzugang.`, carried none of
Abo, Abos, Abonnement, Tracker, Kosten or Testphase. It spent 78 characters of
the second most weighted indexed field on no category word at all, and it reads
well, which is exactly why reading it did not catch it. The English draft
dropped `subscription`. Same class as the `über 160 Vorlagen` overclaim: a
number or a term that reaches marketing copy has to be COUNTED.

THE TWO TIERS ARE THE WHOLE POINT, and the first draft of this checker got it
wrong. It had ONE list holding both, so `kündig`, `anleitung` and
`verlängerung` satisfied the floor and it passed the very line it was written
to catch. Its own negative test found that, which is the argument for writing
the negative test first.

IT PRINTS THE SURFACE FORM IT MATCHED, deliberately. German `kostenlos`
contains `kosten` and Play would not rank it for that query, so a reader has to
be able to see WHAT matched and overrule the count. Report, not verdict, same
as `check_screens.py`.

THE TERM LISTS ARE A MARKETING JUDGEMENT rather than a measurement, unlike
every other number in this skill. They are near the top of `check_copy.py` and
are meant to be edited when the positioning changes.

## Localisation parity needs two checks, not one

Matching key counts prove nothing. Both locale files sat at 562 keys with
nothing missing while a German string was still broken, because it had quietly
dropped a `{{symbol}}` placeholder that the English used. i18next ignores an
unused interpolation value in silence, so nothing crashes and nothing warns.

```bash
python3 scripts/check_copy.py --parity locales/en.json locales/de.json
```

That compares key names **and** the `{{...}}` tokens inside each value.

## Reviewing a screenshot or video frame

1. Run `check_contrast.py --image` on it, which surfaces text colours that
   fail against their background.
2. Check the device frame. Trimio is **Android only**, there is no iOS build,
   so an iPhone mockup or an Apple App Store badge is a factual error, not a
   style preference. It sends people to a store where the app does not exist.
3. Check the footage is current. Screens captured before a fix shipped will
   advertise bugs that no longer exist.
4. Check the mark: a chevron pointing right, inner edge a V, outer edge a
   circular arc, with a mint triangle nesting into the V.

## Instagram and YouTube posts

Load `trimio-social` as well for anything posted: it holds the posting gate,
what a post may claim, and the caption tools. This skill's `check_copy.py`
still runs on every caption, in both languages. Its humanizer is English only
and its data was changed so it no longer strips the no-break space in
"15,99 €", the "…" or German „…“ quotes; never run an unchanged upstream copy
on Trimio text.

## When a rule here conflicts with what looks good

Say so plainly and give the measured numbers, then offer the nearest option
that passes. "That mint heading is 1.9:1, which fails; `#1F7A62` looks
almost identical and passes at 4.8:1" is more useful than either silently
changing it or refusing.

The floors are not aesthetic preferences. They are the difference between
readable and unreadable for people with low vision, on a dim screen, or
outdoors.

## Further detail

`references/palette.md` has the full measured table, every pairing that has
been checked, and the reasoning behind the category ordering. Read it when you
need a value that is not above, or when changing `lib/categories.ts`.
