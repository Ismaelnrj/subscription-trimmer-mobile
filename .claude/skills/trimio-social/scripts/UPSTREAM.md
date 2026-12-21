# Where these scripts come from

Jakeschincariol/instagram-agent-skill, commit `d03c56bb598be770c60b201f94237e5d1a4268a6`
(2026-09-13), MIT. `LICENSE` beside this file is the upstream licence and
travels with the code, as MIT requires.

Read in full on 2026-11-16 before anything was copied: standard library
Python only, no network calls, nothing that posts.

## Taken unchanged

`hookscore.py`, `beats.py`, `hooks.json`, `humanize.py`, `detect.py`.

## Taken and changed for Trimio

`slop.json` (the humanizer's data). Measured on Trimio's own copy first, the
upstream data:

- deleted the no-break space inside "15,99 €", which `formatMoney` writes on
  purpose (entries `U+00A0` and `U+202F` removed);
- turned "…" into "...", the opposite of Trimio's ellipsis rule
  (`HORIZONTAL ELLIPSIS` removed);
- turned the German closing quote “ into a straight quote, breaking „…“ pairs
  (`LEFT DOUBLE QUOTE`, `RIGHT DOUBLE QUOTE` and `LEFT SINGLE QUOTE` removed;
  the apostrophe ’ still straightens);
- called five hashtags a wall, with a message about LinkedIn, while Instagram
  allows five (the wall now starts at six).

`caption.py`:

- the hashtag pattern was `[A-Za-z0-9_]`, so `#kündigen` was read as `#k`;
  it is `\w` now;
- the call to action list was English only, so "Link im Profil" counted as no
  ask at all; six German patterns sit beside the English ones.
- "tell us" was not an ask, only "tell me", so "Tell us in the comments" read
  as a post with no call to action (2026-12-09, two January captions); the
  question pattern takes both now.
- a YouTube Short's description cannot carry a tappable link, so its ask is
  "link on the channel page", which no pattern knew (2026-12-21, the anime
  episode 1 description read as no ask); it counts now.

`__tests__/social-skill.test.js` fails if any of those changes is undone,
for example by copying a newer upstream file over this one.

## Left out

`swipe.py` (ranking captured reels by outlier multiple): collecting the data
means reading Instagram in a browser, which a cloud session cannot reach, and
vidIQ's outlier tools answer the same question. The thirteen upstream
`SKILL.md` files are not copied: what applies to Trimio is folded into
`../SKILL.md` and `../references/formats.md`, rewritten around Trimio's rules,
so there is one skill and nothing to disagree with it.

The thirteen upstream `SKILL.md` files were added back on 2026-11-16, at the
owner's request to use each one when it is needed, as reading rather than as
skills: `../references/ig/`, byte for byte, with `ig-profile`'s `rubric.json`.
`../references/ig/README.md` says why, maps their script paths to this folder
and lists where Trimio's rules win.

## Written here, numbers from HyperFrames

`safe_zone.py` (2026-12-12) is Trimio's own code. Its clear area is the
intersection of two entries in heygen-com/hyperframes,
`packages/core/src/safeAreas.ts` at commit `8c6e27f` (Apache 2.0): Instagram
Reels 14% to 65% down and 6% to 94% across, YouTube Shorts 288 to 1248 down
and 48 to 888 across on 1080x1920, which that file dates 2026-10-13 and sources
to Meta's Reels ads guide and Google's Shorts ad specs. Only the numbers were
taken; nothing of HyperFrames was installed or run.
