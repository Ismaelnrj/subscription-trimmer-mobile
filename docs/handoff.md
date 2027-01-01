# Session handoff

Written: 2027-01-01 (late evening UTC), by the chat on `claude/eloquent-hopper-db5j6k`; the app, backend and
website lines by the chat on `claude/tender-johnson-o9n236`. Read this right after CLAUDE.md.
`docs/history.md` is the append only log; this file is only where we are and what comes next.

## Start here, at any moment

1. `git fetch origin && git log --oneline -15 origin/master`: what landed after the line above. More than
   one chat works here, so a newer commit beats this file.
2. `git status -sb`. Nothing of my own yet: `git checkout -B <my branch> origin/master`. "Ahead AND behind"
   is a rebase after a push: see "When something goes wrong".
3. Find today in the calendar (section 6). Do what the owner asked, one task, and nothing beside it.
4. Before making, moving or scheduling a post: `vidiq_social_post_list` (0 credits) is the truth about what
   is scheduled, this file is not; and grep the history for the piece, the other chat may have made it.
5. Finish: one entry at the end of `docs/history.md`, my own lines here, "Current state" in CLAUDE.md if it
   changed, commit, then `bash tools/land.sh`. It rebases BEFORE it pushes, waits for green Checks on that
   commit, moves master forward and reads it back. Never push by hand in the middle of it.

| Who | Does |
|---|---|
| the chat on `claude/tender-johnson-o9n236` | the app, the backend, the website, releases |
| the chat on `claude/eloquent-hopper-db5j6k` | YouTube (the anime series, Mia) |
| Instagram | the chat the owner asks. It was tender-johnson's; on 2027-01-01 the owner had "Profile Two" made and scheduled in eloquent-hopper, so look at step 4 first |
| the owner | every yes for a post, `eas update`, Play Console, Railway, a force push, comments and DMs |

Each chat edits its own lines here and leaves the others' as they are.

### When something goes wrong

| What you see | What to do |
|---|---|
| `land.sh`: both sides changed a file | `git rebase origin/master`, keep both texts, run it again. Nothing was pushed. `docs/history.md` joins both entries by itself (`.gitattributes`) |
| `land.sh`: pushed already and master moved | The commits are safe on the branch. Ask the owner for a force push of this chat's own branch, then `git push --force-with-lease=<branch>:<old sha> origin <branch>` and run it again. Never master |
| Checks are red | Read the failed job's log, fix it in a new commit, run it again. Never skip a test |
| A reminder says "unpushed commits" | It is no yes to a force push. Compare the pushed copy first, tell the owner |
| One command in a chain failed | Stop there. The next ones read the OLD file and pass: use `set -e` or `&&`, write to a new name, look at the result |
| A post moves to another day | Read its card and caption AND the neighbours' for "next Friday", numbers and promises. Words on a card mean a new render |
| This computer is gone | Everything needed is in the repo or on a review page; only `three` is fetched again (`tools/reels/committee/README.md`) |

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make posts and
videos that bring them. THE BUDGET RULE (owner, 2026-12-17): keep the quality with as few
Claude Code tokens as possible. One task per chat, one version per piece, no unasked
passes, stay on this model. Levers: `trimio-lean`, "The weekly budget".

## 2. Current state

- APP: build 45 (1.0.8, runtime 1.0.6) in production since 2026-12-30, build 44 before it; both on
  update `01a2d330-...` (2027-01-01T21:38:34Z, from `2dfc233e`). Next versionCode 46.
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
- INSTAGRAM: six posts are scheduled in vidIQ with the owner's yes, read 2027-01-01 22:00 UTC; ids in the
  calendar, section 6. 9 followers on 2026-12-25. New drafts go on
  https://claude.ai/artifact/C32F2FRMjeTuY6WDyNKoXE ("Trimio Reels January"); the old reels page is nearly full.
- YOUTUBE, Mia. PUBLIC: episodes 1, 2, 3, 5 (ChatGPT `ViJ5ur7OY6w`), 6 (CapCut `9OHsZrOUotc`, 1 January), 7
  (Adobe `Llij_kYOlis`), 9 (Chess.com), the dragon, both Christmas Shorts, the long "The Wooden Horse"
  (`k-BP3LAiTj8`). SCHEDULED: 8 (Canva `lK9RPR-LHGE`). MADE, each waits for its own yes: 10 to 14 (ElevenLabs,
  LinkedIn, Apple TV, Claude, Crunchyroll, in that order, texts in `store-assets/social/2026-12-30-five-mia-shorts/`),
  4 (the crossover) and five spare stories, on https://claude.ai/artifact/F99ozryy4gt6ogsq73HuJV.
  Titles stay until a video is 7 days old (history: TITLES STAY, AND CHESS.COM TOOK OFF). The first long video
  (`TTWW1MIhsHQ`) is private at the owner's word. The German Short: "Not yet, maybe later" (owner), do not ask.
- POSTING, both platforms: upload with `vidiq_video_upload`, compare its sha256 with the file, draft, check what
  the draft echoes, publish at the owner's yes, read the status. YouTube: @gettrimio only, category 26,
  `containsSyntheticMedia` true, public, `publishAt`; if it says too many requests, wait, never send twice.
  Instagram: account `29062187126774065`, `isAiGenerated` true, no `trialParams`.
- CREDITS: Higgsfield 238.55, wiped 2027-01-14 about 06:23 UTC (history: HIGGSFIELD RENEWS ON 14 JANUARY); about
  46 are for Instagram's countdowns. After Higgsfield: Open-Generative-AI. vidIQ 39, renews 2027-01-13.
- SCHEDULED TASKS of Claude's: none live. Posts waiting in vidIQ or YouTube go out without any chat.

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
  Review pages: section 2; December: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW.
- Anime: `tools/reels/anime/`; finals on the review pages only (`v/e05.mp4` to `e09.mp4`; `e10` to `e14` and `spare-1` to `5` on the new one).
- Landing: `tools/land.sh`, `.gitattributes`.
- Security: `backend/server.js` (`syncPremiumFromRevenueCat`, `logSafe`, `accountLimiter`, the last
  error handler); tests `revenuecat-webhook`, `malformed-input`, `every-route-limited`, `server-log-privacy`.

## 4. Changes made

2027-01-01: "Profile Two" made and scheduled; `tools/land.sh` and the history file that joins both entries; the
security pass, `4e171b15` to `0615b8cd`; the empty account's reminder, `46ac7998`.

2026-12-30: a screen open at launch no longer spins, `3fa5cbb7`; apricot buttons, coral
alarms and the website to match.

2026-12-28: website prices, `09d5fe33`; the four questions and the skippable offer, with
the server keeping the 31st; the recheck's five fixes, `c13c771f` to `73775728`; build 45.

2026-12-27: the 28 December post (a draft); nine audit commits on master, `9577e32a` to
`133511c6`; the design pass, `e8eb4fe5` to `8d964eef`,
and trials first, `f148742e`, both merged at the owner's yes; the save buttons, `0e7d193a`; the website audit, `cb26bf11`.

## 5. What failed + why

- TWO CHATS, ONE HISTORY FILE (2027-01-01): both added an entry at its end, the rebase stopped on a conflict, and
  the same command line pushed anyway. Undoing it needed the owner's yes for a force push. Now the file joins
  both entries and `tools/land.sh` does the order (history: TWO CHATS, ONE HISTORY FILE).
- A failed encode the same day: every check after it passed, on the old video. Only looking at the frames showed it.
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

THE CALENDAR, all UTC. "Goes out" needs nobody. "To do" needs a chat, and every post still needs its own yes.

| Day | Goes out by itself | To do |
|---|---|---|
| Sat 2 Jan | 17:15 Instagram, Committee episode 4 `300c9bd1` | |
| Sun 3 Jan | 15:00 YouTube, Canva `lK9RPR-LHGE`; 17:15 Instagram, "Profile Two" `efc5c4af` | |
| Mon 4 Jan | 17:15 Instagram, Journal S01 `877c3d8f` | |
| Tue 5 Jan | | YouTube: ElevenLabs. Read anime episode 3 (30 search views, under 10 rethink) |
| Wed 6 Jan | 17:15 Instagram, the January check `2f0ab5ea` | Read ChatGPT (half still there at 14 s), then decide what the last Higgsfield credits are for |
| Fri 8 Jan | 17:15 Instagram, Committee episode 5 `5687df4d` | Read CapCut (half at 13 s). "One Sofa" (15 January) started by now |
| Sat 9 Jan | | Last day for the owner's `eas update` with the empty account's reminder, ready since 1 January (history: THE 0 REMINDERS EXPLAINED) |
| Sun 10 Jan | | Read "Profile Two" (over 211 views, skip under 50%) and Canva (half at 15 s) |
| Mon 11 Jan | | Read Adobe (30 search views) |
| Tue 12 Jan | 17:15 Instagram, countdown C07 `61660452` | The owner decides on Higgsfield's renewal |
| 7 to 13 Jan | | YouTube, about one every two days: LinkedIn, Apple TV, Claude, Crunchyroll |
| Wed 13, 20, 27 Jan | | Instagram: a carousel each Wednesday is the plan, none made |
| Fri 15 Jan | | Instagram: "ONE SOFA" AS EPISODE 6. Episode 5's card promises it ("Episode 6 next Friday"). Script `e007`, add the open and closed loops; needs a second Streamer in `cast.js`; caption and cover say episode 6 |
| Fri 22 Jan | | Instagram: free |
| Tue 26 Jan | | Instagram: countdown C08 (about 23 Higgsfield credits, quote first). Read The Wooden Horse (100 views, half watched, 3 link taps) |
| Sat 30 Jan | | Read the Instagram strategy's bars (`tools/reels/INSTAGRAM-STRATEGY.md`) |

Overdue reads, one call of 5 vidIQ credits covers every reel: C01 to C06, Committee episode 3, the couple,
Linktree (42 views and 5 clicks by 31 December).

THE REST, by subject:

0. AFTER THE SECURITY PASS, with the owner: the `eas update` for the empty account's
   reminder (history: THE 0 REMINDERS EXPLAINED), ready on master with its What's new entry; paid accounts against RevenueCat's active customers, the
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
3. Owner's items: Linktree's
   first button to the tagged Play link; the profile name and bio
   (`tools/reels/bio.txt`); Search Console; Bing Webmaster Tools;
   for the site: three real testimonials, a founder photo and link, the active user count.
4. January: re-check the five web guides' steps, then change "(2026)" and the checked date
   in `tools/build-guides.mjs`.
