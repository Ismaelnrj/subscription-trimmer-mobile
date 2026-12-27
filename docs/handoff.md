# Session handoff

Written: 2026-12-17 about 13:00Z, by the Claude session on `claude/calendar-dot-4riizs`,
which the owner closed to save Claude Code usage (long chats cost more). Updated
the same day by the session on `claude/tender-johnson-o9n236`, which did step 1,
on 2026-12-18 and 19 by the same session, which made and posted episode 3,
and on 2026-12-21, which tagged the site's Play buttons (history: THE SITE'S
PLAY BUTTONS ARE TAGGED), made countdown C01 (history: COUNTDOWN C01 IS MADE)
and on 2026-12-22, which posted C01, audited it and made C02 (history: THE
COUNTDOWN AUDIT, AS A RIVAL WOULD), and ran the anime pilot (history: THE ANIME PILOT) and made and posted its episode 1
(history: ANIME EPISODE 1 IS MADE, ANIME EPISODE 1 IS PUBLIC).
Read this right after CLAUDE.md. It can be stale: check `git log --since=2026-12-17`
before trusting it, and REWRITE it (do not append) before a session ends.
`docs/history.md` stays the append only log; this file is only "where we are".

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make
posts and videos that bring them. THE BUDGET RULE (owner, 2026-12-17): keep the
quality, or better it, with as few Claude Code tokens as possible. One task per
chat, one version per piece, no unasked passes, stay on this model (the owner
tried a cheaper one before: worse quality cost more). Levers: `trimio-lean`,
"The weekly budget".

## 2. Current state

- APP: build 44 (1.0.7, runtime 1.0.6) live on Play at 100% since 2026-12-16;
  phones on update `01a27fd5-...` (2026-12-16T17:10:15Z). Next versionCode 45.
  The owner reads Sentry and Android vitals on 2026-12-19 (bar: 99.5% crash
  free); `MIN_ANDROID_VERSION_CODE` to 44 on or after 2026-12-30.
- SITE: the redesign with real app screenshots is live (THE SITE SHOWS THE REAL APP).
  Since 2026-12-21 every site Play button carries `utm_source=site`
  (`marketing-links.md` section 4). Google Ads: not yet, advice only (bars in
  the history entry). Search Console never read; Bing Webmaster Tools never set up.
- INSTAGRAM, run by Claude until 2026-12-31:
  - Live: committee episode 3 "One Show" `DhH_c0LzRIJ` (12-19, AI label on,
    Instagram only); The Tap (E01 B) `DhDT17kQG0j` and Day Six `DhCrkPzNhQH` (12-17),
    E01 A `Dg7_AMLty_R` and C `Dg8dHtDB-NY` (12-14), week 1 checklist
    `Dg-haYryp9i`, carousel C01, S02. The Tap read from vidIQ (THE TAP IS ON
    INSTAGRAM); YouTube private `kyB0G_w2Oog`.
  - YOUTUBE: A, C, Day Six and The Tap stay PRIVATE: the videos are fine, the
    format does not work on YouTube (THE COMMITTEE FORMAT IS INSTAGRAM ONLY).
    New committee episodes go to Instagram only.
  - `DhDBnitN8Il` (2026-12-17 11:03Z) and every outside post since 13 Nov came
    from Holo (tryholo), cancelled and no longer posting by the owner's report
    (THE OUTSIDE POSTS WERE HOLO). Leave Holo's reels out of the scoreboard.
    Claude is now the only poster: a post missing from vidIQ's list is news.
  - SCOREBOARD 2026-12-17 (`tools/reels/README.md`): characters (people, the
    Renewal Committee) median 211 views and 52% skip; code only videos 25 and
    77%; slides as a reel 8. CODE ONLY VIDEOS AND SLIDES AS REELS ARE PAUSED.
  - THE LEAK: 30 days, 2,708 views, 0 comments, 0 clicks, followers 9 and flat.
    Linktree lifetime 21 views, 2 clicks. Fix made: the committee closing card
    now ends "Free on Google Play. Link in bio." (`signature.js`). The owner was
    asked to point Linktree's first button at the tagged Play link
    (`marketing-links.md`, "Instagram bio, FIRST (Play)"): not yet confirmed.
  - Trial Reels: not for this account until about 1,000 followers.
  - Made, not on Instagram: "The announcement" (on YouTube since 11-23); the
    C01 reel cut (do not propose, slides as reels are paused); S01 still post
    not before 2026-12-22.
- RIPPING (getripping.com) torn down (history: RIPPING, TORN DOWN): a $99 a
  month content engine on Claude Code; Trimio already has most of it. Not bought.
- ENVIRONMENTS: the Default now also allows getripping.com; a personal
  environment `subscription-trimmer-mobile` (Default's hosts plus that site)
  exists for this repository. Both are sandbox settings only.
- vidIQ: 187 credits on 2026-12-17, renewing 2027-01-13; 3 YouTube uploads a
  day through vidIQ. Higgsfield: December cap 400, 120 a month from January;
  balance 905.05 on 2026-12-21.
- SCHEDULED TASKS: none live. The 14:00Z check-in for The Tap
  (`trig_01UnCeR8VS6EXyKRXZhF5g3r`) was switched off, not deleted; the new
  chat read the status instead.

## 3. Active files

- `tools/reels/committee/`: `e002-day-six.html` and `.json` are the template
  for the next episode; `signature.js` (the closing card with the ask);
  `sound.py`; `voices/VOICES.md` (the British cast). Render needs three@0.170.0
  installed outside the app and `assets/icon.png` (README, "Render, sound, mux").
- `tools/reels/README.md` (the December plan, the scoreboard, the leak).
- `.claude/skills/trimio-social/SKILL.md` (posting: `vidiq_video_upload`, read
  back by sha256, `vidiq_social_post_draft_create` with `isAiGenerated`, then
  publish and status; the closing card rule; reading results by kind).
- `.claude/skills/trimio-lean/SKILL.md` (the weekly budget).
- `marketing-links.md`. Review page: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW.

## 4. Changes made

On 2026-12-16 and 17, all on master with CI green on each SHA: build 44 and the paywall money publish recorded; the site redesign; the
`read-image.py` OCR fix; `--environment production` in the publish command;
Day Six posted (Instagram, YouTube private); The Tap on YouTube private and
on Instagram (read 2026-12-17); on 12-18 and 19, committee episode 3 made and
posted to Instagram (3 vidIQ credits for its voices); the posting steps rewritten for the draft tool's AI label; the
scoreboard and the paused formats; the closing card ask; the weekly budget
rules; the Ripping teardown and the environment changes.

## 5. What failed + why

- A `[grep: ...]` phrase split over two lines failed `claude-md-size.test.js`:
  keep each one on one line.
- Claimed outlier research and Trial Reels were "never done" without grepping
  the history; both had been. Grep before saying never.
- `vidiq_instagram_publish_reel` is gone; the draft tool carries the label now.
- `safe_zone.py` OCR merged a subtitle with the window frame on one frame of
  The Tap: compare the frames either side before calling it an overflow.
- getripping.com was refused by the sandbox network, and a running session
  cannot move environments, so the host went on the Default too.
- Monday 2026-12-14 used most of the week's Claude Code usage: many versions in
  one long chat. Hence the budget rule.

## 6. Next step

One task per chat.

1. DONE 2026-12-17: The Tap is live on Instagram (`DhDT17kQG0j`).
2. THE FOUNDER VIDEO, first minute only (plan: `tools/reels/README.md`, "The
   founder video"): ask the owner for the Stats screenshot first, script the
   opening text and tip 1 through `story_loop.py`, quote any Higgsfield shot,
   narrator about 28 vidIQ credits, checks, review page; Instagram portion on
   the owner's yes; read at 7 days against 211 views and under 50% skip.
3. DONE 2026-12-19: Renewal Committee episode 3, "One Show", is live on
   Instagram (`DhH_c0LzRIJ`, AI label on; history: COMMITTEE EPISODE 3 IS ON
   INSTAGRAM). Read it about 12-26 with the others: 211 views and skip under
   50% keeps pattern C; under 211 with skip over 52% drops it.
4. Owner's items: Linktree first button; read Search Console (Performance, 28
   days; Pages, indexed); add the site to Bing Webmaster Tools by importing the
   Search Console property.
3b. COUNTDOWN C01, "4 places your subscriptions hide" (`tools/reels/countdown/README.md`,
   history: COUNTDOWN C01 IS MADE): MADE 2026-12-21, 29 s, every check passed,
   on the review page. INSTAGRAM ONLY (history: YOUTUBE IS THE ANIME CHAT'S,
   INSTAGRAM IS OURS). DONE: live on Instagram since 2026-12-22, `DhPs4wEhw1z`,
   regular reel, AI label on (a trial reel was refused: history INSTAGRAM REFUSES
   TRIAL REELS). Read about 2026-12-29 (history: COUNTDOWN C01 IS ON INSTAGRAM). December's Higgsfield cap is 400 (owner, 2026-12-21).
   Higgsfield default is now Muse Video 2.0 (history: MUSE VIDEO 2.0 IS THE DEFAULT).
3c. COUNTDOWN C02, "4 cancel mistakes that keep you paying", MADE 2026-12-22
   after the audit (history: THE COUNTDOWN AUDIT, AS A RIVAL WOULD; COUNTDOWN
   C02 IS MADE). On the review page. Instagram draft `842512b8-a059-497a-865a-31383e8974d4`
   (publication `dbbad4fc`), regular reel, AI label on: SCHEDULED in vidIQ for
   2026-12-23 07:15 UTC at the owner's yes (history: C02 IS SCHEDULED FOR
   INSTAGRAM). After it: read the link from `vidiq_social_post_status`, then at
   7 days against C01. The CANCEL and LIST DM
   replies are in `tools/reels/countdown/README.md`. December's Higgsfield spend
   244.45 of 400.
3d. COUNTDOWN C03, "4 free trial traps that charge you", MADE 2026-12-22
   (history: COUNTDOWN C03 IS MADE), on the review page. Instagram draft
   `de51a9ce-8b50-463b-a8cc-da0ea45f9056` rev `1b2ff6e8` (publication
   `d90f7518`, cancelled), regular reel, AI label on: SCHEDULED in vidIQ for
   2026-12-23 17:15 UTC, publication `f7596add`, moved from 26 December at the
   owner's word (history: C03 IS RESCHEDULED FOR 23 DECEMBER).
   After it: read the link from `vidiq_social_post_status`, then at 7 days
   against C01 and C02. New
   keyword TRIAL, reply in the countdown README.
3e. COUNTDOWNS C04, C05 AND C06, MADE 2026-12-22 (history: COUNTDOWNS C04, C05
   AND C06 ARE MADE), on the review page. Instagram drafts, regular reels, AI
   label on, planned 07:15 UTC: C04 `525b8ea8` rev `a9b447ec` for 24 December,
   C05 `2e401ced` rev `b1f750e8` for 25 December, C06 `a8258c0f` rev `676400df`
   for 26 December. SCHEDULED at the owner's yes, each read back as
   `scheduled` (history: C04, C05 AND C06 ARE SCHEDULED FOR INSTAGRAM). After
   each goes out: read its link, then at 7 days against C01.
   Keywords SAVE, TWICE, KEEP, replies in the countdown README. DECEMBER'S
   HIGGSFIELD SPEND IS 512.95 OF 400 (after C07), past the cap; no more this month without the
   owner's word (history: DECEMBER'S HIGGSFIELD CAP WAS CROSSED).
3f. INSTAGRAM FOR FOLLOWERS (history: THE INSTAGRAM STRATEGY FOR FOLLOWERS),
   the plan in `tools/reels/INSTAGRAM-STRATEGY.md`: the Committee weekly, Fridays
   17:15 UTC (episode 4 Saturday 2 January), episodes 4 to 7 scripted in `tools/reels/scripts/2026-12-25-committee-e00*.txt`,
   ending on the follow card. EPISODE 4 "Resolution" is MADE (history: COMMITTEE
   EPISODE 4 IS MADE), `tools/reels/committee/e004-resolution.*`, 3 vidIQ credits,
   on the review page, SCHEDULED in vidIQ for Instagram 2027-01-02 17:15 UTC at the
   owner's yes (post `300c9bd1`). EPISODE 5 "The Annual" and COUNTDOWN C07 are MADE
   (history: COMMITTEE EPISODE 5 AND C07 ARE MADE), on the review page, saved as vidIQ
   posts `5687df4d` (Fri 8 January 17:15 UTC) and `61660452` (Tue 12 January 17:15
   UTC), SCHEDULED at the owner's yes 2026-12-26 (history: COMMITTEE EPISODE 5 AND C07
   ARE SCHEDULED). STILL POSTS AND CAROUSELS ARE BACK (owner 2026-12-26): the January
   check carousel (`2f0ab5ea`, Wed 6 January 17:15 UTC) and Journal S01 (`877c3d8f`,
   Mon 4 January 17:15 UTC, handle fixed) are SCHEDULED; three year-end drafts wait for
   the owner's yes: `675ad873` (29 Dec 17:15), `eb459eae` (30 Dec 17:15), `756cb188`
   (31 Dec 11:15 UTC) (history: THE JANUARY CHECK AND S01 ARE SCHEDULED). THE FOUNDER
   VIDEO's first minute is the next untested bet, waiting on the owner's Stats
   screenshot (history: THE FOUNDER VIDEO IS PLANNED). NEXT: episode 6 for
   Friday 15 January (the Gym's LAST VISIT answers) and C08 for Tuesday 26 January
   from January's Higgsfield credits, quoted first. The owner changes the profile
   name and bio (`tools/reels/bio.txt`). Claude keeps running Instagram through the
   series and the 2027-01-30 read (owner, 2026-12-25).
3c. THE ANIME PILOT (history: THE ANIME PILOT): one 10 s vertical scene on Anime
   Studio and on Muse, 22.25 credits, page https://claude.ai/artifact/C8ZhyYtLKk8idqNvFujAMt.
   Muse won on frames. YOUTUBE ONLY (owner, 2026-12-21). EPISODE 1 "Just two" is
   MADE (history: ANIME EPISODE 1 IS MADE), 14 credits, and PUBLIC on @gettrimio
   with the AI disclosure since 2026-12-22 (history: ANIME EPISODE 1 IS PUBLIC),
   https://www.youtube.com/watch?v=jsuWmnUPEig. NEXT: read it about 2026-12-29 against
   the channel's Shorts median and installs tagged youtube / channel. EPISODE 2 "How hard
   can it be?" is MADE (history: ANIME EPISODE 2 IS MADE), 24.5 credits, and PUBLIC with the
   AI disclosure since 2026-12-22 (history: ANIME EPISODE 2 IS PUBLIC),
   https://www.youtube.com/watch?v=_16T_IkzvN0. Read it with episode 1 about 2026-12-29.
   Episode 3, "Day 29", 24 credits, is PUBLIC with the AI disclosure since 2026-12-22
   (history: ANIME EPISODE 3 IS PUBLIC), https://www.youtube.com/watch?v=ybE7lAuKiq8. Bar: 30
   views from YouTube search by 2027-01-05, under 10 rethink the format.
   Episode 4, "Free Trial, Hidden Dragon", mixes the owner's two Isekai clips made with
   Codex and Mia (history: THE ISEKAI CROSSOVER, IS MADE), 9.5 credits, on the review page,
   watched and liked ("Really great this one"). THE OWNER'S ORDER (history: THE ANIME
   POSTING ORDER): episode 3 (done), then the dragon on its own (`tools/reels/anime/dragon.json`,
   done: PUBLIC since 2026-12-22, https://www.youtube.com/watch?v=--jGZdv6z5w, bar over 50
   views by 2026-12-29), then episode 4. An order, not a yes: ask before posting it. It has
   no vidIQ draft yet and opens with the dragon's 21 seconds, so not before about 12-26.
   EPISODES 5 TO 9 (ChatGPT, CapCut, Adobe, Canva, Chess.com), about 20 s each, are MADE,
   94 credits (history: ANIME EPISODES 5 TO 9 ARE MADE), on the review page with title,
   description and tags. Proposed order, not a schedule: Chess.com 12-24, episode 4 12-26,
   ChatGPT 12-28, CapCut 12-30, Adobe 01-02, Canva 01-04. EPISODE 9 IS PUBLIC
   since 2026-12-23, https://www.youtube.com/watch?v=wVUz-eqvAyc; the others wait for a yes
   each, no vidIQ draft exists. NEXT, proposed 2026-12-23 (history: THE CHANNEL CHECK): the
   owner reads Studio's "Advanced features" and pastes the channel description; then a 16:9
   video from the paid Mia footage, whose description link can be tapped, linked from the
   Shorts as the related video. MADE as a draft the same day (history: THE LONG MIA VIDEO IS
   MADE, A DRAFT; `tools/reels/anime/make_long.py`, `long01.json`), 0 credits, on the review
   page (`v/long.mp4`), PUBLIC since 2026-12-23, https://www.youtube.com/watch?v=TTWW1MIhsHQ
   with its thumbnail (history: THE LONG MIA VIDEO HAS ITS THUMBNAIL). The Play link opens (owner,
   2026-12-24). Read it 2027-01-20. VIEWS READ 2026-12-24 (history: WHY YOUTUBE GIVES SO FEW
   VIEWS): proposed a "related video" link on `7Z1BJQQsmno` and a German one service Short: MADE the same day
   (history: THE GERMAN YOUTUBE PREMIUM SHORT IS MADE; `de01.json`, `v/de01.mp4`), "Not yet, maybe later"
   (owner), do not ask. Mia is weaker than the older Shorts on the same service (history: MIA
   AGAINST THE OLDER SHORTS); the two CHRISTMAS SHORTS asked for on
   2026-12-24 are MADE (history: TWO CHRISTMAS SHORTS ARE MADE; `v/xc.mp4` the couple,
   `v/xm.mp4` Mia; texts on the page). THE COUPLE is SCHEDULED, `vFw4WrX3MjE`, private until
   2026-12-26 15:00 UTC, then public by itself (history: THE COUPLE IS SCHEDULED ON YOUTUBE):
   read it 2026-12-28 after 15:00 UTC, bar 66 views. MIA is PUBLIC since 2026-12-24, `aFu6R84aVO8`
   (history: MIA'S CHRISTMAS SHORT IS PUBLIC): 11 views at 48 hours, read 2026-12-26 (history: MIA'S CHRISTMAS SHORT AT 48 HOURS). The channel description is on the page with a copy button. The finals live only on the review page
   (`v/e05.mp4` to `v/e09.mp4`), the specs in `tools/reels/anime/`. December's Higgsfield
   spend 512.95 of 400, both chats: over the cap, ask before generating.
4b. January: re-check the five web guides' steps against each service's help
   pages, then change "(2026)" and the checked date in `tools/build-guides.mjs`
   data. Blog articles (reader's problem, not Trimio) only after the Search
   Console read shows impressions.
5. Reads: 12-21 E01 A and C at 7 days; 12-22 C01 and S02; 12-24 The Tap and
   Day Six; 12-26 episode 3 (bar: the character median, 211 views, skip under 50%); Linktree at
   least 42 views and 5 clicks by 12-31. A results read costs 5 vidIQ credits:
   one call covers every reel.
6. App: the owner's crash free read 12-19; `MIN_ANDROID_VERSION_CODE` 44 on or
   after 12-30.
