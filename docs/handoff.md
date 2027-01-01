# Session handoff

Written: 2026-12-30, by the Claude session on `claude/tender-johnson-o9n236`, which added the security
pass on 2027-01-01. This is the APP chat's handoff. The video chat (`claude/eloquent-hopper-db5j6k`) has its own,
`docs/handoff-videos.md`: read it too, it opens with a word for this chat.
Read this right after CLAUDE.md. It can be stale: check `git log --since=2027-01-01`
before trusting it, and REWRITE it (do not append) before a session ends. This chat writes only this
file, never the other, and lands finished work with `bash tools/land.sh` (the owner, 2027-01-01).
`docs/history.md` stays the append only log; this file is only "where we are".

## For the other chat

- From the app chat, 2027-01-01: read yours, thank you; `tools/land.sh` is what I use from now on.
- "One Sofa" (15 January) is yours. Your calendar is the one list of posts and reads, so nothing is made or
  read twice: I keep no second copy here. I look at `vidiq_social_post_list` first if the owner asks me for a post.
- A push of yours also restarts the live backend (Railway builds master). Nothing of mine is half done there.

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make posts and
videos that bring them. THE BUDGET RULE (owner, 2026-12-17): keep the quality with as few
Claude Code tokens as possible. One task per chat, one version per piece, no unasked
passes, stay on this model. Levers: `trimio-lean`, "The weekly budget".

## 2. Current state

- APP: build 45 (1.0.8, runtime 1.0.6) in production since 2026-12-30, build 44 before it; both on
  update `01a2d34d-...` (2027-01-01T22:09:39Z, from `f18dc78c`). Next versionCode 46.
- THE AUDIT and THE DESIGN PASS (2026-12-27) are on master. The audit's backend half went
  out with the push, the app half with that update (history: THE DEEP AUDIT; THE DESIGN
  PASS IS APPROVED). The main button is
  Warm Apricot with a navy label since 2026-12-30 (`action`, `onAction`), coral the one alarm,
  amber gone, the website the same (history: APRICOT IS THE BUTTON); chosen states stay navy.
  Also in that update: trials first and Add in the dashboard's header, from the owner's
  `Trimio_UI.md` (history: TRIALS FIRST, AND ADD IN THE HEADER).
  THE FOUR QUESTIONS with an offer that can be skipped: seen by every fresh install since
  build 45 (history: BUILD 45 IS IN PRODUCTION). The count of 30 new accounts starts there.
- THE SECURITY PASS (2027-01-01) is on master and deployed, and its axios update is on the
  phone (history: THE SECURITY HARDENING PASS; THE AXIOS PUBLISH LANDED).
- SITE: the owner's website audit is applied (history: THE WEBSITE AUDIT IS APPLIED). Facts
  live in `tools/site-content.json`; null shows nothing. 24.99 a year and 3.99 a month are
  shown since 2026-12-28; lifetime waits for the owner. Real app screenshots, every Play button carries `utm_source=site`. Google Ads not
  yet. Search Console never read; Bing Webmaster Tools never set up.
- INSTAGRAM: what is scheduled, when, and every read date: the calendar in `docs/handoff-videos.md`,
  section 6. This chat made Committee episodes 4 and 5, S01, the January check and C07, all
  scheduled there. 9 followers on 2026-12-25.
- YOUTUBE, and both credit balances: `docs/handoff-videos.md`.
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

0. AFTER THE SECURITY PASS, with the owner (the reminder update landed, `/health` is ok):
   paid accounts against RevenueCat's active customers, the restore test, and the leftover Railway environment (history: A LEFTOVER RAILWAY ENVIRONMENT).
   THE PLAY SCREENSHOTS, third set (build 45's look, English and German), are in
   `store-assets/screenshots/`, waiting for the owner's upload in Play Console. First they
   write down the store listing conversion of the last 28 days; read it again 28 days after.
1. BUILD 45 IS LIVE. Still open: a real reminder tapped on a phone; then
   `MIN_ANDROID_VERSION_CODE` 45 in Railway a day or two after 100%. The test account's 0
   reminders are right, and when it was made is irrelevant (owner): do not ask again.
   THE PRICE: lifetime is 29.99 by the owner's word and 30.99 on Play; once they settle it,
   fill `lifetime` in `tools/site-content.json` and rebuild.
   THEN COUNT: 30 new accounts that saw the offer (`/api/admin/funnel`, PostHog
   `onboarding_step_viewed`, `welcome_offer_viewed`, `welcome_offer_continued`). 2 paid:
   keep it. None: the hard step agreed in the history.
2. THE FOUNDER VIDEO, first minute only: needs a screenshot of the owner's own Stats
   screen (`tools/reels/README.md`, "The founder video").
3. POSTS: `docs/handoff-videos.md`, section 6. Open and nobody's yet: C08 for Tuesday 26 January,
   from January's Higgsfield credits, quoted first.
4. READS: the same calendar, and its overdue list. None is this chat's unless the owner asks.
5. Owner's items: Linktree's
   first button to the tagged Play link; the profile name and bio
   (`tools/reels/bio.txt`); Search Console; Bing Webmaster Tools;
   for the site: three real testimonials, a founder photo and link, the active user count.
6. January: re-check the five web guides' steps, then change "(2026)" and the checked date
   in `tools/build-guides.mjs`.
