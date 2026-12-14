# Production report, E01, 2026-12-14

In the shape of the Creative OS V2 first run template. Internal doc.

## Scope and actual environment

Three pilots on one illustrative free trial (`experiment.md`), made in a Claude Code cloud
sandbox: Linux, Chromium driven by Playwright, three.js 0.170.0 installed outside the app (so the
app's lockfile never changes), numpy for sound, ffmpeg for encoding. Nothing in the Android app,
the backend, the website or billing was touched. Nothing was posted or scheduled.

## Assumptions and verified Trimio facts

- Trimio is an Android subscription tracker; it reminds before a trial ends or a subscription
  renews. The pilots show no app screen and make no other product claim.
- The scenario is fictional: no service is named, €19.99 is illustrative, €19.99 × 12 = €239.88
  assumes no price change, and the trial is not counted as a paid month.
- The bell marks a date. Nothing shows it cancelling, refunding or stopping a payment.
- Assumed, not verified: that the Instagram account can publish Trial Reels.

## Available tools, rights and spending restrictions

- Picture: typeset and animated in code. Fonts: EB Garamond (SIL OFL 1.1, licence in
  `tools/reels/committee/type/`) and Montserrat (the app's own font, SIL OFL).
- Texture plates: `tools/reels/committee/assets/*.jpg`, generated once on Higgsfield (GPT Image
  2.6, 8 credits, prompts in `assets/PROMPTS.md`). A and B use the set; C uses the walnut and paper
  plates. No generated person, no generated text, no generated UI. All three therefore post with
  the AI label on, the same condition across the comparison.
- Sound: every note and noise synthesised in `tools/reels/committee/sound.py`. Nothing sampled,
  nothing licensed, so it is Trimio's to use anywhere.
- Voices: ElevenLabs voices through vidIQ, 44 vidIQ credits (A as one acted dialogue for 2, the
  narrator for 14, Lily's whispered B for 14, Lily's B "The Tap" for 14); provenance, accents, job ids and fitting in
  `tools/reels/committee/voices/VOICES.md`.
  A first cast on Higgsfield (Seed Audio, about 5 credits) was replaced after the owner heard an
  Indian English narrator: Higgsfield's voice list states no accent.
- Spend this run: B and C, nothing for picture; about 5 credits for every voice in all three. A's
  plates, 8 Higgsfield credits earlier the same day. Both inside the owner's December allowance of 120.

## Concept scores and rejected concepts

Twelve premises in `concepts.csv`, internally generated hypotheses (no fresh audience research).
Clearing V2's gate of 80 (with hook and relevance at least 4): A1 "Seven Days" 81, and B3, B's
reverse opening, 80 (first parked: V2 says test one opening until the format is feasible; then
built as B, below). Built below the gate at the owner's request: B1 "The Paper Takeover" 76 and C1
"The Calendar Receipt" 78, both held back by share motivation. B1 was replaced by B3 the same day,
when the owner said B and C were almost the same: they shared their words, their narrator and their
ending. B was told backwards and whispered (Lily); C keeps its picture and has George say the
total. The backwards B was then replaced too, after the owner's watch, by B5 "The Tap": a kitchen
tap that pours coins, footage generated on Higgsfield (two stills and one 8 s MAGI-2 clip, 22
credits; prompts in `tools/reels/committee/assets/PROMPTS.md`), every word drawn in code, Lily in
her normal voice. Rejected: A4 (duplicates episode 6), B2 and B4 (new sets, weak
relevance), C4 (overlaps the two live carousels). Merged: A2, V2's "New Tenant", into A1.

## Experiment hypothesis and comparison limits

See `experiment.md`. In one line: the same problem in three creative languages, one post each, a
feasibility test and a direction, not a winner. The account's reach (a reel median near 22 views)
cannot supply V2's 1,000 reached accounts per territory from three posts.

## Actual deliverables and relative paths

All under `tools/reels/committee/` unless noted. Videos live on the review page and in the session
scratchpad, not in the repo (binaries stay out of git).

| Artifact | A, Seven Days | B, The Paper Takeover | C, The Calendar Receipt |
|---|---|---|---|
| Scene (the source) | `e001-seven-days.html` | `e01-b-paper.html` | `e01-c-receipt.html` |
| Timing, shared by picture and sound | `e001-seven-days.json` | `e01-b-paper.json` | `e01-c-receipt.json` |
| Script, story loop checked | `tools/reels/scripts/2026-12-14-committee-e001.txt` | `tools/reels/scripts/2026-12-14-e01-b-paper.txt` | `tools/reels/scripts/2026-12-14-e01-c-receipt.txt` |
| Subtitles | `e001-seven-days.srt` | `e01-b-paper.srt` | `e01-c-receipt.srt` |
| Caption | `e001-caption.txt` | `e01-b-caption.txt` | `e01-c-caption.txt` |
| Cover | `e001-cover.jpg` | `e01-b-cover.jpg` | `e01-c-cover.jpg` |
| Storyboard, frames from the render | `e001-storyboard.jpg` | `e01-b-storyboard.jpg` | `e01-c-storyboard.jpg` |
| Rendered video | MP4, on the review page | MP4, on the review page | MP4, on the review page |

Shared: `signature.js` (the closing card), `sound.py` (voices, foley, the three scores, the room,
the signature sound), `world.js` and `cast.js` (the set and the characters).

## Status for A, B and C

All three are FINISHED RENDERS, not animatics: every frame is the final picture with final sound.
None is posted. Each waits for the owner's yes, naming the platform.

## Render and editorial QA results

Every row was run on the final files on 2026-12-14.

| Check | A, 20.0 s | B, 18.0 s | C, 18.0 s |
|---|---|---|---|
| ffprobe: 1080×1920, 30 fps, H.264 + AAC | yes | yes | yes |
| `has_audio.py` | PASS, mean −19.4 dB | PASS, mean −18.6 dB | PASS, mean −19.6 dB |
| `story_loop.py` | READY | READY | READY |
| `caption.py --keywords "subscription trap"` | READY, one ask | READY, one ask | READY, one ask |
| `check_copy.py` (captions, subtitles, review page) | clean | clean | clean |
| `safe_zone.py` | FAIL on 10 lines, all printed on props (ledger amounts, ADMIT ONE, a cropped TRIAL) | FAIL on 8 lines, all printed on the paper panels near the bottom edge | FAIL on 13 lines, all receipt text scrolling through the top edge |
| Every subtitle, super, slip and the signature inside the clear area | yes | yes | yes |

The safe zone failures are prop text in motion, by design: the reading point of each shot sits
inside the clear area. One real failure was found and fixed: C's newest printed line touched the
bottom edge, so the printer slot moved up 18 px. One real bug was found and fixed: the signature's
teal rule showed in cover and cast stills, because those modes never call `set()`.

Visual QA: frames inspected by Claude as still images at every beat and transition. The sound was
measured (levels every 0.5 s, a spectrogram of the voices; with the voices in, every line sits at
least 10 dB above the music and foley under it), not heard. A human watch on a phone,
with sound, is still owed: the owner's.

## Actual cost and founder effort; estimates labelled separately

- Money: €0. Credits: 30 vidIQ for the voices that shipped (183 before the recast, 167 after it; 14
  more for Lily's B lines, 187 before them as the renewable credits came back); about 5
  Higgsfield for the replaced first cast and 8 for A's plates earlier the same day.
- Founder effort so far: reading and two answers. Estimate, not measured: 15 minutes to watch
  three 20 second videos twice and say yes or no per platform.

## Missing assets, blockers and exact next action

No missing assets. Blockers: the owner's yes per pilot and platform. Unknown until tried: Trial
Reels eligibility on the Instagram account.

## Publication approval needed

Yes, for each of A, B and C, on YouTube and on Instagram, with the AI label on.

## Measurement plan and next decision date

Snapshots at 24 h, 72 h and 7 days per post into `metrics.csv` (raw values, blank when the
platform reports nothing). Decision: 7 days after the last of the three posts, against the
criteria in `experiment.md`.
