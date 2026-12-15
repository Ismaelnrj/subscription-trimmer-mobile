# Session handoff

Written: 2026-12-15, by the Claude session on `claude/calendar-dot-4riizs`.
Read this right after CLAUDE.md. It can be stale: check `git log --since=2026-12-09`
before trusting it, and REWRITE it (do not append) before a session ends.
`docs/history.md` stays the append only log; this file is only "where we are".

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make
videos that bring them. Since 2026-12-05 the videos are made in code (three.js,
the real app on a 3D phone), not with Higgsfield sketches.

## 2. Current state

- ACTIVATION IS THE OPEN QUESTION. The funnel (2026-12-05 13:58Z) read 41
  signups, 12 added a subscription (29%), 0 trial payers. A walkthrough of a
  fresh install on the email path took 9 taps to a saved subscription, so those
  screens are not the leak. Play's pre-launch robots sign in with Google and were
  counted as signups: `4561239c` leaves them out and reports `excludedTestLab`.
  The owner re-runs the funnel once that is live on Railway; numbers before it
  are not comparable.
- The two walkthrough fixes are ON PHONES since the 2026-12-10 publish (Update
  ID `01a26167-5543-7299-9c49-aa67eb03312b`, 19:21:31Z, master `3fb607c4`),
  with the Build Info share button and their What's new card. The third
  finding (feature rows that look tappable) was left as cosmetic.
- THE OWNER DECIDED TO BUILD FOR IPHONE (history, same phrase): SDK upgrade and
  Apple Developer enrollment first, then the iOS code (RevenueCat key and
  product ids per platform, Sign in with Apple, the iOS Google client id), then
  TestFlight to the people who asked, then the App Store. Nothing built yet.
  Answered 2026-12-06: individual account, the owner has an iPhone, more than
  50 people asked, people the owner knows (the gate: history, "THE IPHONE
  ANSWERS").
- Episode 1, "What do 5 subscriptions cost you in a year?": public on YouTube
  (`kJrlzJqo7zw`) and on Instagram (`DgkUWJxoCtA`). Its ad cut (`1YMYYqw2TTE`)
  stays private for a paid test.
- Episode 2, "Your free trial ends in 3 days": on YouTube, PRIVATE by the
  owner's choice (`UF-vAfdNFFA`). Not to be asked about.
- The how-to videos were rejected by the owner. Do not post them.
- vidIQ: 30 credits on 2026-12-10, 150 renewable back on 2026-12-13; uploads
  to YouTube still free (3 a day).
- SECURITY, 2026-12-07: an audit against 20 risks found nothing exploitable;
  the low items are fixed (history, "THE 2026-12-07 SECURITY AUDIT"). The
  probe's first reading showed req.ip was a Railway hop, not the client, so
  rate limits now key on X-Real-IP, confirmed by the owner's second run on
  2026-12-08 (history, "THE X-REAL-IP KEY IS CONFIRMED"). Nothing open.

- EPISODE 6, "Free for 7 days. Card required." (the subscription trap), made
  in code 2026-12-12 on the owner's six design references, LIVE the same day:
  YouTube `huqBntrzYmk` (public), Instagram `Dg1skFvvh52`, no AI label.
  Source `tools/reels/motion/trap.html`, `trap-audio.py`.
- ONE BRAND SYSTEM: the website's sticky nav and the eight post templates left
  the old cream on 2026-12-12; `__tests__/landing-palette.test.js` guards the
  site. Posted videos keep theirs.

## 3. Active files

- `tools/reels/motion/`: `total.html` (episode 1, `?v=native` is the normal
  cut), `trial.html` (episode 2), `render.js`, `README.md`.
- `tools/reels/howto/`: the parked how-to template.
- `tools/read-image.py`: screenshots and Build Info read as text.
- `docs/backup-restore-test.md`: the owner wants help running it.
- `backend/server.js` `funnelCounts` and `__tests__/admin-funnel.test.js`: the
  robot filter.
- `backend/server.js` `proxyProbe` and `__tests__/proxy-probe.test.js`: the
  Railway question. Root `package.json` `pnpm.overrides`: the in-major pins.
- Review page: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW (rebuild a
  local copy with an Artifact read of `index.html`).

## 4. Changes made

All on master. Since 2026-12-09: CLAUDE.md and the `trimio-design` skill cut to
their rules (53 KB to 38 KB, 28 KB to 11 KB; the stories moved word for word
into `docs/history.md` and the skill's `references/`, then audited line by
line: nine rules put back in view, two stale lines fixed); three Do not undo rules
became `__tests__/do-not-undo-guards.test.js`; `trimio-verify` gained "Before a
merge: the blast radius". None of it deploys anything to phones or changes the
backend. Earlier: `tools/read-image.py` and the Build Info share button (ride
the next `eas update`, with its What's new line); the 2026-12-07 security fixes
(`40f6c801` overrides, `61c937bd` backend, `2f318b54` probe), which deployed to
Railway and ship nothing to phones; episodes 4 and 5 and the January series
scripts; the posts recorded in CLAUDE.md and the history.

Since 2026-12-10: Episode 6 and the brand system fix above (the landing
pages deploy with Railway, the nav colour only); the What's new dates fixed
before the 2026-12-10 publish, which landed (`01a26167-...`); the screenshot
reader now reads the publish time.

2026-12-12, five skills from a leaderboard: `grilling` and `/grill-me`
installed (one local change); HyperFrames' Reels and Shorts safe areas became
`trimio-social/scripts/safe_zone.py` with `__tests__/safe-zone.test.js`; Find
Skills, Agent Browser and Frontend Design declined (history: FIVE SKILLS FROM
THE LEADERBOARD). The week 1 reel passes; Episode 6 has 8 lines outside.

## 5. What failed + why

Each a wrong assumption, ruled out. Do not try them again without new evidence.

- Sketch reels as an install channel: Instagram, 30 days, 1,845 reached, 9
  profile visits, 0 link taps. Views are not installs.
- The how-to Shorts: real, but static, like a manual. The owner likes motion,
  one number that moves, and a guess.
- An ad looking cut (the phone from the first second, a brand end card): the
  owner read it as an ad. The normal cut opens on the question alone.
- "€2 a install keeps paid ads going": wrong. An install is worth about €0.60
  to €0.80 today, so ads are for learning only.
- "Ask for the upgrade at the savings moment": weak. The free tier already does
  the core job; the sixth subscription is the one hard reason to pay.
- The audit called the profile name cap missing; it was added 2026-10-24. The
  handler was read from the UPDATE line, not its signature.
- Railway's documentation does not load from a sandbox, so whether its Backups
  "Restore" replaces live data is unknown: never press it on the live database.

## 6. Next step

-4. THE TRIMIO JOURNAL (history: THE JOURNAL PILOT, then DIRECTED BEFORE IT IS
   SHOWN): carousel C01 LIVE on Instagram since 2026-12-15 (`Dg9OA8bAPPE`); read
   it 2026-12-22 against 5 saves and 2 shares. S02 was scheduled, then CANCELLED
   when the owner rejected its trap (bait under the metal); re-shot as a set
   wooden trap; vidIQ draft `3b56238c`, unscheduled, waits for the owner's yes.
   The C01 reel recut (`reel/C01-reel.mp4`: no slide counter, Trimio colours,
   frames grown from the slide edges) waits too; as a video it goes to YouTube
   as well, AI label on. S01 not before 2026-12-22. Every post and reel is judged
   as director, content creator and art director before it is shown.
-3. EXPERIMENT E01 IS MADE AND VOICED (history: E01 B AND C SPLIT, B TOLD
   BACKWARDS): A, B and C on the review page; A and C POSTED, B not. Voices are ElevenLabs
   through vidIQ, accents from the provider's list. B and C no longer share words
   (the owner said they were almost the same): B is told backwards and whispered
   by Lily, C is the money math with George saying the total. The owner may ask
   to change a line or a voice. Each post needs the owner's
   yes naming the platform; the plan suggests one every other day at 18:00
   Berlin, Instagram as a Trial Reel if the account allows. Read 7 days after
   the last post against `tools/reels/experiments/E01-free-trial/experiment.md`.
   POSTING (history: E01 POSTING STARTED, A FIRST): A is on Instagram
   (`Dg7_AMLty_R`) and private on YouTube (`qp_v_CiL8hs`, the owner ticks Uso
   de IA and makes it public). C the same, 2026-12-14 (`Dg8dHtDB-NY`, YouTube
   private `lAKDrmRFb60`; history: E01 C POSTED). B once the owner says B is fine.
   B is now "The Tap" (history: E01 B REPLACED BY THE TAP), on the review
   page as version 47; the paper B is retired. Committee episode 2, "Day
   Six", is made, NOT POSTED (history: THE CODEX PASS AND EPISODE 2).
   An AI labelled Instagram reel is published live, never scheduled.
-2. THE AGE POLICY IS BUILT AND FINISHED (history: THE AGE POLICY, 13 TO 15
   BLOCKED): waiting only for the owner's `eas update`. What's new
   `2026-12-12-age-check` is dated 2026-12-14; re-date it if the publish is
   more than a day later. Every new vertical video runs
   `safe_zone.py` before review; the ad cut before any paid test.
-1. WEEK 1 IS SCHEDULED (vidIQ post `fe95dc25-...`): YouTube `P1wKTSMVVDc`
   public at 2026-12-14 18:00 Berlin, Instagram 2026-12-15 18:00 Berlin (the
   order no longer matters, owner 2026-12-12). Record each as live once read; then the 15 Dec read decides the week's second video (Ep 7 in code,
   or Keep or cancel: Disney+ if credits landed). Week 2 batch by 19 Dec.
0. Episode 6 is live (2026-12-12). Read it with episodes 4 and 5 on
   2026-12-15, plus YouTube search views on "subscription trap".
1. When Higgsfield credits land (around 2026-12-14, Plus): make "Keep or
   cancel: Disney+" then "Spotify", then the January three on their dates.
   Everything is scripted and checked in `tools/reels/README.md`, "The January
   series, rethought". Still to build per reel: the real app still (a demo
   account whose numbers match the lines) and the music bed in code. Each post
   needs the owner's yes naming the platform; Prime's yearly price needs two
   sources on the day.
2. On 2026-12-15 read episodes 4 (`t4Jlq5IiLAI`, `DgsBFtuIyd_`) and 5
   (`4r6qptKGULM`, `Dguf1i2hUv0`) together: over 22 views, one comment with a
   number, half watched. Under that bar, the next test is a person on screen,
   not another card deck.
3. The owner re-runs the funnel (the PowerShell command from the backup and
   funnel notes, `x-cron-secret` header) after the Railway deploy of
   `4561239c`. Read `excludedTestLab` and the new addedSubscription / signups.
   Near zero robots: the leak is real, look at the Google path and at people who
   expected automatic detection. Many robots: activation is better than 29%, and
   the work moves to getting people in.
4. Nothing is owed to phones. The next publish is confirmed the same way:
   Build Info screenshot through `tools/read-image.py --build-info IMG --baseline`.
5. Episode 2 (`UF-vAfdNFFA`) and the ad cut stay private by the owner's choice
   (2026-12-06). Do not ask about them; if one turns public (oEmbed 200), it can
   go to Instagram with the owner's yes.
6. Episode 3 v2 (the story loop) is LIVE (2026-12-07): YouTube `yBEeZ5W1iGU`,
   Instagram `DgpmRfWP95q`; v1 `O9zObegHVw0` private. Count PRICE comments
   beside CANCEL and LIST, and compare v2's watch share with episode 1's: the
   first test of the story loop.
7. The carousels: count CANCEL comments on `DgkbROnFj6A` and LIST comments on
   `DgnniGSFOEW` (both posted, 2026-12-05 and 2026-12-06), and the DMs they lead to.
8. Play Console store numbers on 2026-12-08; Play Console Orders for real payers.
