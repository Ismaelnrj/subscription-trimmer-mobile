<!-- Moved word for word from SKILL.md on 2026-12-10, when the skill was cut
to its rules (gstack write-skill: rule in the skill, story in a reference).
SKILL.md holds the rule; this file holds why, where it came from, and what
was measured. -->

# The site: landing and guide pages

## The site: landing and guide pages, measured in Chromium

Taken on 2026-10-11 from the taste-skill project (Leonxlnx/taste-skill), which
was read in full and deliberately NOT installed: its defaults are React,
Tailwind and heavy motion, and its sibling skills pull photos and logos from
third party CDNs, which this site self hosts its fonts to avoid. These four
rules were the part worth keeping, because each one is a fact about the page
rather than a taste.

```bash
node .claude/skills/trimio-design/scripts/check_landing.js
node .claude/skills/trimio-design/scripts/check_landing.js backend/landing-de.html
```

It measures the GENERATED pages, both languages by default, in a real
Chromium with Montserrat actually loaded from `backend/fonts/`. It refuses to
measure (exit 2) if the font fails to load, because a fallback font gives the
numbers of a different page. Exit 1 means a rule failed. Playwright and
Chromium are preinstalled in cloud sessions; on another machine it exits 2 and
says why. Fixes go into `tools/landing-source.html` or `tools/landing-de.json`
and then `tools/build-landing.py`, never into the generated HTML.

1. **The hero fits the first screen.** The headline and the first call to
   action both end inside the viewport at 360x640, 390x844 and 1280x800. A
   button below the fold is a button most visitors never see.
2. **The hero lead is 20 words or fewer.** If the value cannot be said in 20
   words, the value is unclear, not the limit too tight. German runs about a
   fifth longer than English, so write the German to the limit, not the
   English with a translation.
3. **Eyebrow labels are rare.** An eyebrow is the small uppercase label with
   letter spacing above a section heading (`.eyebrow` and `.kicker` here). One
   on every section is the most recognisable template look there is. After a
   section with one, the next two sections carry none. The script finds them
   by how they look, not by class name, so a new class does not hide one.
4. **Every multi column layout collapses on a phone.** At 320 and 360 wide the
   page must not scroll sideways (that fails). Grids still running several
   columns at 360 are listed for a person to look at, not failed, because
   some are intentional: the rows inside the phone mockup are icon, name,
   price, and that is correct.

FIRST MEASUREMENT, 2026-10-11, before anything was changed: both pages pass
collapse; both hero leads fail (25 words English, 24 German); both pages carry
an eyebrow on 8 of 9 sections; and the GERMAN hero does not fit at 360x640
(button ends at 793px) or at 1280x800 (button ends at 828px), so a German
visitor on a laptop sees no signup button without scrolling. English fits at
all three sizes.

### Six more rules, on every page including the guides (2026-11-01)

Taken from Vercel's Web Interface Guidelines
(`vercel-labs/web-interface-guidelines`, `command.md`, 104 rules), read in full
and NOT installed as a skill. Its skill file tells the agent to download the
rules afresh from that URL on every run, unpinned, which hands whoever controls
the file a say in what runs in a repo that deploys on push. Most of the 104 are
written for React web apps; these six apply to a static page and can be
measured, so they live in `check_landing.js`, which now also covers every page
under `backend/guides/`:

5. **names.** Every form control has a label (a placeholder is not one), every
   link and button has something a screen reader can say, every image has an
   `alt` (empty is right for a decorative one). Content inside `role="img"` is
   skipped, since a screen reader never reaches it. `aria-hidden` is NOT
   skipped: the account dialog is aria-hidden while closed, and skipping it
   meant the first draft never looked at the signup form and passed a copy
   with a label removed.
6. **headings.** One h1, no level skipped. The hero's phone mockup broke this
   with a fake "Your upcoming" h3; it is now `role="img"` with a label, which
   also stops a screen reader reading "9:41 ● ● ●" aloud.
7. **focus.** Tab through the page, and through each account dialog mode
   opened in turn, and every stop must look different from at rest: an
   outline, or a changed shadow, border, background or text colour.
   Transitions are switched off first so the end state is what gets read.
8. **motion.** With the phone set to reduce motion, scrolled top to bottom,
   nothing animates. The floating notification card ignored it until
   2026-11-01; `tools/build-landing.py` now stops every animation and
   transition under that setting, not only the scroll reveal.
9. **shift.** Layout shift at 360x640 with every asset held back 150ms.
   REPORTED, never failed: the number depends on the fallback font of the
   machine measuring, and a phone's fallback is not the sandbox's. Measured
   2026-11-01: German landing 0.244, English 0.032, guides at most 0.068,
   against Google's good line of 0.1. The German one is the hero re-wrapping
   when Montserrat replaces the fallback. The cheap fix is
   `font-display: optional` on the two preloaded hero weights, at the cost of
   the system font on a slow first visit; not done, since with no field data
   at this traffic the trade is not yet worth making.
10. **language.** The German twin of a page carries no label, placeholder,
    alt, title or description identical to the English page's, counting only
    strings of two words or more so "Name" and "Trimio" pass. Its first run
    found SEVEN on the German landing page, every one a screen reader label or
    placeholder ("Primary navigation", "Your password", "Trimio home"...), and
    "Your name" had been fixed by hand an hour earlier. That is the bare
    English JSX text node class again, on the web side: words nobody sees, so
    nobody reads them in German.

Negative tested against the real defects: the pages before the fix fail
headings, motion and language; a copy with focus styles stripped fails focus on
21 of 23 stops; a copy with one label removed fails names.

### What else was looked at and left out (2026-11-01)

From the same list of "Claude Code plugins for better websites": the taste
skill and its image to code skill are the project already read and declined on
2026-10-11 (above). Awesome DESIGN.md is a collection of OTHER companies'
design systems written for an agent to copy; this skill is Trimio's own, and
borrowing another brand's look is the opposite of what it is for. Playwright
CLI adds nothing: every cloud session already has Playwright and Chromium, and
this script and CI already drive them.
