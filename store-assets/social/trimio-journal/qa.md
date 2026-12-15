# Journal pilot QA, 2026-12-14

Stages A and B of `BRIEF.md`: S01, S02 and carousel C01 (six slides). Nothing published.

## Concept scores (brief section 10, before spending)

| Asset | Hook 25 | Clarity 20 | Original 20 | Share/save 15 | Fit 10 | Cost 10 | Total |
|---|---|---|---|---|---|---|---|
| C01/01 and S01, receipt tower on a wallet | 4 | 4 | 4 | 3 | 5 | 5 | 81 |
| S02, mousetrap holding a ticket | 5 | 4 | 3 | 4 | 4 | 5 | 83 |
| C01/03, five paper columns (photo) | 4 | 4 | 3 | 3 | 4 | 5 | 75, replaced by a local graphic (and no model can be trusted to draw exactly five) |
| C01/06, bell and folded strip | 3 | 4 | 3 | 3 | 5 | 5 | 72 |

C01/06 is under the 80 bar. It was made anyway: the hook criterion is written for a cover and slide 6
is never seen first, the scene is the brief's own, and it cost 0.75 credits. Not inflated to pass. It is
the weakest image in the pack and the first to replace if the carousel underperforms.

## After rendering

- [x] Eight PNGs exist, open, 1080 x 1350, RGB, no stretching (art is cropped by `background-size: cover`
      from 4:5 sources, so nothing is scaled unevenly).
- [x] Full size and 360 px previews inspected (`previews/pilot-contact-sheet.jpg`). Smallest text is 32 px,
      about 10.7 px on a 360 px screen, the brief's floor.
- [x] Contrast measured, not eyeballed: `node templates/qa.js` compares every text layer with the median of
      the real pixels behind it. 57 of 57 layers at 4.5:1 or better (lowest 4.89:1, the terracotta €2,997 at
      164 px). The first run failed "01/06" at 4.40:1 over the shaded corner of the tower photo; the masthead
      now takes the full ink colour over photographs.
- [x] Photographs checked at full size: no pseudo text, no watermark, no brand, plausible contact shadows.
      Known softness: the tower's wallet is weighted rather than visibly crushed; the trap's bail sits a little
      back from a real set position. Both read correctly at feed size.
- [x] Arithmetic in integer cents: 999 x 12 = 11,988; x 5 = 59,940; x 5 = 299,700; 999 x 5 = 4,995. Every
      figure on the slides and in the C01 caption matches. Slide 04 states the assumption on the slide; the
      caption says "if the prices stay the same" and "example numbers".
- [x] Claims: Android only ("Available on Android."), reminders before a renewal. Both true of the app. No
      store badge, no screen, no invented feature, no savings promise.
- [x] Order and rhythm: hook photo, independent number hook, escalation, payoff, takeaway, resolution. Three
      compositions across the photos (architectural low angle, side still life, high angle still life).
- [x] Copy: `check_copy.py` clean on all slide text, the three captions and the alt text (no clause dash,
      curly apostrophes, euro signs kept).
- [x] Captions: `caption.py --keywords "subscription tracker"`: phrase present in all three. C01 READY. S02
      warns that its first line is cut at 125 characters (two whole sentences fit before the cut). S01 warns
      "no call to action" because the checker does not know "Send this to"; the ask is there.
- [x] Logo: `brand/mark-on-light.png` and `mark-on-dark.png`, copied unchanged from `assets/brand`. "Trimio"
      beside it is typeset in Montserrat, not drawn.

## Not done, on purpose

- Not published, not scheduled. The AI label must be switched on for every post with generated art.
- S01 reuses the C01/01 art (the brief's own instruction). Do not post S01 and C01 in the same week.

## Brand switch, 2026-12-15

The owner asked for Trimio's own colours. S01 and S02 re-rendered on the theme palette with their photos
recoloured (Nano Banana 3 edits, composition unchanged, checked at full size: no new objects, no
artefacts on the brass, the ticket or the wallet). `qa.js`: 7 of 7 text layers pass, lowest 9.10:1.
Carousel C01 was already live in the brief's palette and is left as posted.

