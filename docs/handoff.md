# Session handoff

Written: 2026-12-30, by the Claude session on `claude/tender-johnson-o9n236`, which added the security
pass on 2027-01-01; the YouTube and credits lines by the anime chat (`claude/eloquent-hopper-db5j6k`).
Read this right after CLAUDE.md. It can be stale: check `git log --since=2027-01-01`
before trusting it, and REWRITE it (do not append) before a session ends.
`docs/history.md` stays the append only log; this file is only "where we are".

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make posts and
videos that bring them. THE BUDGET RULE (owner, 2026-12-17): keep the quality with as few
Claude Code tokens as possible. One task per chat, one version per piece, no unasked
passes, stay on this model. Levers: `trimio-lean`, "The weekly budget".

## 2. Current state

- APP: build 45 (1.0.8, runtime 1.0.6) in production since 2026-12-30, build 44 before it; build 44 phones on
  update `01a2c6dc-...` (2026-12-30T12:11:02Z, from `d79ccc58`). Next versionCode 46.
- THE AUDIT and THE DESIGN PASS (2026-12-27) are on master. The audit's backend half went
  out with the push, the app half with that update (history: THE DEEP AUDIT; THE DESIGN
  PASS IS APPROVED). The main button is
  Warm Apricot with a navy label since 2026-12-30 (`action`, `onAction`), coral the one alarm,
  amber gone, the website the same (history: APRICOT IS THE BUTTON); chosen states stay navy.
  Also in that update: trials first and Add in the dashboard's header, from the owner's
  `Trimio_UI.md` (history: TRIALS FIRST, AND ADD IN THE HEADER).
  THE FOUR QUESTIONS with an offer that can be skipped: seen by every fresh install since
  build 45 (history: BUILD 45 IS IN PRODUCTION). The count of 30 new accounts starts there.
- THE SECURITY PASS (2027-01-01) is done and goes to master at the owner's yes, the same day
  (history: THE SECURITY HARDENING PASS). The backend half deploys with that
  push; axios 1.22.0 waits for the owner's `eas update`, confirmed by the Build Info panel.
- SITE: the owner's website audit is applied (history: THE WEBSITE AUDIT IS APPLIED). Facts
  live in `tools/site-content.json`; null shows nothing. 24.99 a year and 3.99 a month are
  shown since 2026-12-28; lifetime waits for the owner. Real app screenshots, every Play button carries `utm_source=site`. Google Ads not
  yet. Search Console never read; Bing Webmaster Tools never set up.
- INSTAGRAM, run by this chat (not YouTube). SCHEDULED in vidIQ, all with the owner's yes:
  (29, 30 and 31 December went out, read 2027-01-01) 2 Jan 17:15
  Committee episode 4 `300c9bd1`; 4 Jan S01 `877c3d8f`; 6 Jan the January check
  `2f0ab5ea`; 8 Jan episode 5 `5687df4d`; 12 Jan countdown C07 `61660452` (the last four
  17:15, all UTC). EPISODE 6 "Profile Two" is MADE 2027-01-01, a vidIQ draft `efc5c4af` for 15 Jan 17:15,
  NOT scheduled: it waits for the owner's yes. New drafts are on https://claude.ai/artifact/C32F2FRMjeTuY6WDyNKoXE
  (history: COMMITTEE EPISODE 6 IS MADE).
  The Play screen post is live since 28 December (`DhgA_iACS1Y`). C01 to C06 were scheduled
  for 22 to 26 December. 9 followers on 2026-12-25.
- YOUTUBE is the anime chat's (Mia): episodes 1, 2, 3 and 9, the dragon
  and both Christmas Shorts are public. Titles stay until a video is 7 days old, and Chess.com
  took off in search (history: TITLES STAY, AND CHESS.COM TOOK OFF). Episode 7 (Adobe) is public since 28 December (`Llij_kYOlis`);
  4 waits for a yes; 5, 6 and 8 were rebuilt 2026-12-30 with open and closed loops (history: OPEN AND
  CLOSED LOOPS IN EVERY NEW VIDEO): 5 (ChatGPT) is public since that day, `ViJ5ur7OY6w`, read it 01-06
  (half still watching at 14 s); 6 (CapCut), `9OHsZrOUotc`, is scheduled for 1 January 15:00 UTC, read it 01-08;
  8 (Canva), `lK9RPR-LHGE`, for 3 January 15:00 UTC, read it 01-10. The new long video, "The Wooden Horse" (58 s,
  `tools/reels/anime/make_wide.py`, `long02.json`), is public since 29 December (`k-BP3LAiTj8`); the first long video
  (`TTWW1MIhsHQ`) is private since the same day, at the owner's word. The German Short: "Not yet, maybe
  later" (owner), do not ask.
- CREDITS: Higgsfield December 579.45 of 400 plus 182 at the owner's yes of 2026-12-30; 238.55 left, wiped
  2027-01-14 about 06:23 UTC (history: HIGGSFIELD RENEWS ON 14 JANUARY); about 46 are for Instagram's January.
  MADE with the 182, not posted: Mia episodes 10 to 14 and five spare stories (history: FIVE MORE MIA
  SHORTS), on https://claude.ai/artifact/F99ozryy4gt6ogsq73HuJV. They wait for a yes each:
  ElevenLabs, LinkedIn, Apple TV, Claude, Crunchyroll, about 5 to 13 January. Whether to use the rest is
  decided after the read of ChatGPT on 01-06. After Higgsfield: Open-Generative-AI. vidIQ renews 2027-01-13.
- SCHEDULED TASKS: none live.

## 3. Active files

- Design: `lib/theme.ts` (the scale, `STAGE.glow`, `STAGE.glass`),
  `components/StageGlow.tsx`, `ScreenStage.tsx`, `GlobalFab.tsx`, `PremiumGate.tsx`;
  tests `on-the-scale`, `one-main-action`, `theme-contrast`; `tools/test-scale.js`.
- Onboarding: `app/onboarding.tsx`, `lib/first-setup.ts`, the welcome part of
  `app/upgrade.tsx`, `applySetup` in `app/(tabs)/index.tsx`; test `first-setup`.
- The recheck: `lib/app-resume.ts`, `lib/reminder-tap.ts`, `lib/session-errors.ts`,
  `freePremiumEnded` in `lib/premium-status.ts`; tests of the same names.
- Audit: `backend/server.js` (refresh tokens, the pool), `lib/iap.ts` (the started
  purchase), `lib/auth-store.ts` (`SLOW_SERVER_MS`).
- Website: `tools/landing-source.html`, `landing-de.json`, `site-content.json`,
  `site-articles.mjs`, built by `build-landing.py` and `build-guides.mjs`.
- Posts: `tools/reels/INSTAGRAM-STRATEGY.md` (the plan to 2027-01-30),
  `tools/reels/README.md`, `tools/reels/committee/`, `tools/reels/countdown/README.md`
  (keywords and DM replies), `tools/reels/carousel/`, `store-assets/social/`.
  Review page: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW.
- Anime: `tools/reels/anime/`; finals on the review pages only (`v/e05.mp4` to `e09.mp4`; `e10` to `e14` and `spare-1` to `5` on the new one).

- Security: `backend/server.js` (`syncPremiumFromRevenueCat`, `logSafe`, `accountLimiter`, the last
  error handler); tests `revenuecat-webhook`, `malformed-input`, `every-route-limited`, `server-log-privacy`.

## 4. Changes made

2027-01-01: the security pass, `4e171b15` to `0615b8cd`.

2026-12-30: a screen open at launch no longer spins, `3fa5cbb7`; apricot buttons, coral
alarms and the website to match.

2026-12-28: website prices, `09d5fe33`; the four questions and the skippable offer, with
the server keeping the 31st; the recheck's five fixes, `c13c771f` to `73775728`; build 45.

2026-12-27: the 28 December post (a draft); nine audit commits on master, `9577e32a` to
`133511c6`; the design pass, `e8eb4fe5` to `8d964eef`,
and trials first, `f148742e`, both merged at the owner's yes; the save buttons, `0e7d193a`; the website audit, `cb26bf11`.

## 5. What failed + why

- An outlined price button beside a filled add button: the owner could not tell what to
  do. The thing to press is the bright one, always.
- Two of my own changes were wrong and the code review or the pictures caught them: a zero
  total leading the recommendations while loading, and a glow that ended in a visible edge
  (the web gradient ignores the end point's distance, Android does not).
- Screens spinning in the preview were first put down to the API's 60 requests a minute limit.
  That only exposed it: a real bug, fixed 2026-12-30 (history: A SCREEN OPEN AT LAUNCH).
- NOT CHECKED ON A PHONE, trials first: at 150% text a monthly total over 1,000 (Android
  should shrink it, the browser cut it) and the German tab labels, which touch.
- `vidiq_instagram_publish_reel` is gone; the draft tool carries the AI label.
- A `[grep: ...]` phrase split over two lines fails `claude-md-size.test.js`.
- Grep the history before saying something was never done.

## 6. Next step

One task per chat.

0. THE SECURITY PASS: merged; the owner looks at Railway's deploy and `/health`, then runs the
   `eas update` for axios. After it: paid accounts against RevenueCat's active customers, the
   restore test, and the leftover Railway environment (history: A LEFTOVER RAILWAY ENVIRONMENT).
   THE PLAY SCREENSHOTS, third set (build 45's look, English and German), are in
   `store-assets/screenshots/`, waiting for the owner's upload in Play Console. First they
   write down the store listing conversion of the last 28 days; read it again 28 days after.
1. BUILD 45 IS LIVE. Still open: whether the owner's own account queues its reminders on it
   (the screenshot said 0, right for an account with no subscriptions); a real reminder tapped
   on a phone; the test account's sign up time, so it is left out of the 30; then
   `MIN_ANDROID_VERSION_CODE` 45 in Railway a day or two after 100%.
   THE PRICE: lifetime is 29.99 by the owner's word and 30.99 on Play; once they settle it,
   fill `lifetime` in `tools/site-content.json` and rebuild.
   THEN COUNT: 30 new accounts that saw the offer (`/api/admin/funnel`, PostHog
   `onboarding_step_viewed`, `welcome_offer_viewed`, `welcome_offer_continued`). 2 paid:
   keep it. None: the hard step agreed in the history.
2. THE FOUNDER VIDEO, first minute only: needs a screenshot of the owner's own Stats
   screen (`tools/reels/README.md`, "The founder video").
3. Schedule episode 6 on a yes. Then episode 7, "One Sofa", for Friday 22 January (episode 6's card and
   caption announce it, so it must exist by then) and C08 for Tuesday 26 January from January's Higgsfield
   credits, quoted first.
4. READS (5 vidIQ credits a call, one call covers every reel): 12-28 after 15:00 UTC the
   couple, bar 66 views; 12-29 C01 (the anime three were read 12-30: 3, 9 and 8 views); Committee
   episode 3 was due 12-26 (211 views, skip under 50%); C02 to C06 at 7 days, 12-30 to
   01-02; Linktree 42 views and 5 clicks by 12-31; anime episode 3 by 01-05 and 9 by
   01-06, 30 search views each; The Wooden Horse 01-26 (100 views, half watched, 3 link taps); the Instagram strategy 01-30.
5. Owner's items: Linktree's
   first button to the tagged Play link; the profile name and bio
   (`tools/reels/bio.txt`); Search Console; Bing Webmaster Tools;
   for the site: three real testimonials, a founder photo and link, the active user count.
6. January: re-check the five web guides' steps, then change "(2026)" and the checked date
   in `tools/build-guides.mjs`.
