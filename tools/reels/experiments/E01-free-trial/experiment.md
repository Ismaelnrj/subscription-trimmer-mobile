# E01: one free trial, told three ways

The owner's Creative Operating System V2 (section 5), run on 2026-12-14. Internal doc.

## The common scenario

An illustrative seven day free trial becomes a €19.99 monthly subscription because the
hypothetical user forgot to cancel. Fictional example: no service is named, and a real
subscription's terms can differ. Twelve paid months after the trial: €19.99 × 12 = €239.88,
assuming the price never changes. The trial itself is not a paid month.

## What is compared

| Pilot | Territory | Language | File |
|---|---|---|---|
| A, "Seven Days" | The Subscription Mafia | miniature character comedy, instrument voices, subtitles | `tools/reels/committee/e001-seven-days.html` |
| B, "The Paper Takeover" | Financial Nightmares | surreal object animation on the committee's set, no characters | `tools/reels/committee/e01-b-paper.html` |
| C, "The Calendar Receipt" | The Hidden Cost | kinetic typography, a receipt that keeps printing | `tools/reels/committee/e01-c-receipt.html` |

**Held constant:** the scenario and the price, English, 18 to 20 seconds, vertical 1080 × 1920
at 30 fps, the identical closing signature (`signature.js` for the picture, `signature()` in
`sound.py` for the sound), no product demonstration, no generated people, no paid promotion, the
same caption structure, hashtags and search phrase ("subscription trap"). B and C carry the same
on screen words, word for word, so those two compare on format and not on copy. Since the owner's
note of 2026-12-14 ("they should talk"), all three are voiced: A's characters speak their lines, B
and C share one British narrator (George) reading the same words from the same recordings, and
the same recorded "Know before you pay." closes all three. The narrator leaves the total unsaid in
both: the picture carries it.

**The treatment, allowed to differ:** format, pacing, sound, and who speaks (A's characters talk to
each other, with subtitles; B and C have a narrator over supers).

**Hypothesis:** the three creative languages differ in how often a reached account shares or saves
the same subscription problem, and in what each costs to make again.

## Comparison limits, said plainly

- One post per territory is a feasibility test, not a winner (V2 says so too). Posting time,
  distribution, audience overlap and production quality all confound it.
- THE ACCOUNT'S REACH IS THE BINDING CONSTRAINT. The reel median was about 22 views
  (2026-11-13). V2 asks for at least 1,000 pooled reached accounts per territory before
  reallocating; at the median that is roughly 45 posts per territory. E01 alone cannot reach it.
  So E01 answers two narrower questions: can each format be made at a consistent standard
  (answered: yes, all three are built), and which direction the first signals point.
- A had a head start: it was made first, from the first playbook, and is 20 s rather than 18.

## Score gate (V2 section 4), and why B and C were built anyway

`concepts.csv` holds twelve premises, four per territory, scored 0 to 100 on V2's rubric. These are
internally generated hypotheses: no fresh audience research was run for this pool.

Only A1 (81) and B3 (80, B's alternative opening) clear the 80 gate. B1 scores 76 and C1 78, both
held back by share motivation (3 of 5): they are striking or useful, but less obviously something a
specific person sends to a specific person. They were built because the owner asked for pilots B
and C exactly as V2 specifies them, and V2 itself prescribes three comparable pilots. The gate is
recorded, not lowered. The scores are editorial judgements, not predictions.

## Dissent pass: the strongest criticism of each, and what changed

- **A.** "The instrument voices read as beeps, and the faces could act more." The voices became
  legato phrases that glide between syllables (checked on a spectrogram), the room got a reverb,
  and every character got ink brows that carry the acting. "Fictional example" now shows with
  the charge, as V2 asks.
- **B.** "The first frame is a static ticket: no curiosity gap in two seconds." The ticket now
  already begins to unfold (V2's own direction): a sliver of paper lifts from its far edge and
  twitches on every calendar flip. "Spectacle can eclipse the problem" (V2's named risk for B):
  the camera ends on the decision day, DAY 6 circled, so the last image is a date, not the paper.
  The bell marks the date; nothing shows it reversing or stopping a charge.
- **C.** "Generic finance content." It got a head fake (the printer stops on a cheerful chime,
  then jolts back) and a run back up the receipt to day 6. Originality still scores 3: that is the
  honest weak point, and why C is measured on saves rather than shares.

## Release preflight (V2 section 4), answered honestly

| Question | A | B | C |
|---|---|---|---|
| Problem clear in 2 s? | yes: DAY 1, "I'm only here for seven days" | yes: €0.00 today, and paper already lifting | yes: €0.00 today on a printing receipt |
| Does the reveal reward attention? | the label peels: €19.99 was printed underneath | the paper road, the silence, the bell | it restarts, then €239.88 |
| Who sends it, and why? | to the friend whose trial moved in | weaker: it is striking more than personal | weaker: a save more than a send |
| Works muted? | yes, every line subtitled | yes, every beat on screen | yes, every beat on screen |
| Works without other episodes? | yes | yes | yes |
| Worth making again next week? | yes if it earns it: the cast is reusable | one image; a second episode needs a new object | yes, the cheapest to repeat: change the numbers |

## Distribution plan (each step needs the owner's yes naming the platform)

1. YouTube Shorts on @gettrimio and Instagram, per the standing rule that every video goes to both.
2. On Instagram, a Trial Reel (shown to non-followers first) if the account is eligible:
   `vidiq_instagram_publish_reel` accepts `trialParams` with `graduationStrategy` MANUAL. Whether
   this account can use it is unknown until the first call; if it cannot, a normal post.
3. Same local time (18:00 Berlin), one pilot every other day, order rotated: the slot is not
   allowed to pick the winner.

## Success criteria, read 7 days after the last of the three posts

Snapshots at 24 h, 72 h and 7 days go into `metrics.csv`, raw values only, blank when the platform
does not report a number (never zero).

- **Producible:** done. All three rendered, checked and on the review page.
- **Direction:** rank the three by shares plus saves per reached account, raw counts beside every
  rate. If no pilot passes 300 reached accounts, the verdict is "insufficient evidence" and the next
  test is distribution (Trial Reels, profile), not a new format.
- **Pivot trigger (V2):** a pilot with zero shares, zero saves and average watch under 40% gets its
  first two seconds rewritten before it gets another episode.
- **Business signal:** any Play install tagged to Instagram or YouTube in the 7 days after a post,
  read from Play Console by source. Reported as unavailable, not zero, if Play cannot attribute it.

## Not done, on purpose

No dashboard, database or automation (V2 section 6). The four week cycle in V2 section 7 waits for
E01's first read; week 2's theme (an annual renewal) is parked until then.
