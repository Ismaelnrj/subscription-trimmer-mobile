# Session handoff

Written: 2026-12-06, by the Claude session on `claude/calendar-dot-4riizs`.
Read this right after CLAUDE.md. It can be stale: check `git log --since=2026-12-06`
before trusting it, and REWRITE it (do not append) before a session ends.
`docs/history.md` stays the append only log; this file is only "where we are".

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make
videos that bring them. Since 2026-12-05 the videos are made in code (three.js,
the real app on a 3D phone), not with Higgsfield sketches.

## 2. Current state

- Episode 1, "What do 5 subscriptions cost you in a year?": public on YouTube
  (`kJrlzJqo7zw`) and on Instagram (`DgkUWJxoCtA`) since 2026-12-05. Its ad cut
  (`1YMYYqw2TTE`) stays private for a paid test.
- Episode 2, "Your free trial ends in 3 days": on YouTube PRIVATE since
  2026-12-06 (`UF-vAfdNFFA`). The owner makes it public; then Instagram, with
  the caption on the review page. The owner's word: "still looking like an AD,
  but is ok".
- The how-to videos (Disney+, Spotify, Netflix DE, the long YouTube Premium
  one): the owner rejected them ("nothing to post like this"). Do not post
  them. The template stays.
- Waiting on the owner: the funnel numbers (`/api/admin/funnel`, above all
  `atFreeLimit`), Play Console store numbers on 2026-12-08, Search Console.
- vidIQ: no credits for research; uploads to YouTube still free (3 a day).

## 3. Active files

- `tools/reels/motion/`: `total.html` (episode 1, `?v=native` is the normal
  cut), `trial.html` (episode 2), `render.js`, `README.md`.
- `tools/reels/howto/`: the parked how-to template.
- `tools/read-image.py`: screenshots and Build Info read as text.
- `docs/backup-restore-test.md`: the owner wants help running it.
- Review page: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW (rebuild a
  local copy with an Artifact read of `index.html`).

## 4. Changes made

All on master. `tools/read-image.py` and the Build Info share button (rides
the next `eas update`, with its What's new line); the backup restore steps; the
how-to template and `make-cut.py`'s side frame and highlighted stills; the two
code made episodes; the posts recorded in CLAUDE.md and the history.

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
- Railway's documentation does not load from a sandbox, so whether its Backups
  "Restore" replaces live data is unknown: never press it on the live database.

## 6. Next step

1. When the owner says episode 2 is public, read it (YouTube oEmbed answers 200
   only when it is viewable) and post it to Instagram with the review page's
   caption, `isAiGenerated: false`.
2. The funnel numbers (`atFreeLimit`) and the Play Console read on 2026-12-08.
   They decide where the work goes next.
3. Episode 3, voiced by the owner (recording on its way): "Netflix went up two
   euros ... Trimio checks your prices and tells you when one costs more now".
   Verify the Netflix rise against two sources before using line 1. Caption
   ends "Comment PRICE and we'll send you the app" (the DM link test).
4. The first carousel is LIVE on Instagram (`DgkbROnFj6A`, 2026-12-06). The
   owner answers each CANCEL comment with the Play link by DM; count those
   DMs, it is the test of whether DMs fix the zero link taps.
5. The social plan the owner took on 2026-12-06, in English for now: the
   voiced money-moment series about 3 a week, comment a word for the link in a
   DM, one saveable carousel a week, one founder post a week.
6. Around 2026-12-19: episodes 1 and 2 against the sketches, the share who
   keep watching.
