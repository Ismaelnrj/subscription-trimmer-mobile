# Session handoff

Written: 2026-12-15 (evening), by the Claude session on `claude/calendar-dot-4riizs`.
Read this right after CLAUDE.md. It can be stale: check `git log --since=2026-12-15`
before trusting it, and REWRITE it (do not append) before a session ends.
`docs/history.md` stays the append only log; this file is only "where we are".

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make
posts and videos that bring them. Alongside: move the app to Expo SDK 58 so the
iPhone build and the security fixes that need a native build can happen.

## 2. Current state

- SDK 58 IS ON MASTER (runtimeVersion 1.0.6, version 1.0.6, versionCode 43,
  `allowBackup: false`, SYSTEM_ALERT_WINDOW blocked, purchases 10.16.2, paywall
  Phase 1). Builds 40 to 42 get no more over the air updates; their last is the
  age check (Update ID `01a27a11-...`, confirmed on build 42).
- BUILD 43 is on Play's internal track and on the owner's phone (embedded
  `e624d72e`, nothing published for 1.0.6 yet). Internal testing done by the
  owner's report; production rollout not started.
- MONEY STYLES: all five declined by the owner; wait for their vision, do not
  re-pitch (history: INTERNAL TESTING DONE, AND THE FIVE MONEY STYLES).
- BUILD 44 is on master: Play in-app updates and the motion on the still
  screens (count up, rise, bars), 1.0.7 / 44, runtimeVersion kept 1.0.6
  (history: BUILD 44 PREPARED; BUILD 44 READY WITH MOTION). The owner builds
  it on Codemagic from master, then internal testing, then production instead
  of 43 (owner's yes, 2026-12-16; history: BUILD 44 REPLACES 43).
- THE TRIMIO JOURNAL: C01 live on Instagram (`Dg9OA8bAPPE`); S02 live since
  2026-12-15 09:50Z (`Dg9vumNm6VX`); the C01 reel recut waits for the owner's
  yes; S01 not before 2026-12-22.
- E01: A and C posted on Instagram, private on YouTube until the owner ticks
  Uso de IA and makes them public (`qp_v_CiL8hs`, `lAKDrmRFb60`). B ("The Tap")
  waits for the owner's watch.
- INSTAGRAM IS RUN BY CLAUDE UNTIL 2026-12-31 (owner, 2026-12-12): weekly
  batches on the review page; the owner's "yes, schedule week N" covers exactly
  those posts.

- THE SITE REDESIGN (real app screenshots, history: THE SITE SHOWS THE REAL
  APP) is on master since 17:48Z 2026-12-16 at the owner's yes, checked on
  their phone. Open ideas, the owner's call: shorten the page's end (the
  final call to action and the account section ask twice), Google Play as the
  main button. Measure Play button clicks two weeks either side.
- THE `eas update` FOR BUILDS 43/44 (yearly plan in money, What's new card)
  LANDED: `01a27fd5-...`, 2026-12-16T17:10:15Z, read off build 44 (history:
  THE PAYWALL MONEY PUBLISH LANDED). Publish with `--environment production`.

## 3. Active files

- `lib/paywall.ts`, `app/upgrade.tsx`, `__tests__/paywall-phase1.test.js`.
- `components/KeyboardSafe.tsx` (KeyboardSafe, ModalFrame) and the eight Modals.
- `store-assets/release-notes/1.0.6.txt`.
- `store-assets/social/trimio-journal/` (templates/build.py, qa.js, copy/).
- Review page: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW.

## 4. Changes made

All on master, CI green on each SHA, fast forwarded: the SDK 58 upgrade and
its fixes (autolinking output race, AndroidImportance import,
SYSTEM_ALERT_WINDOW), purchases 10.16.2, paywall Phase 1, the age check card
re-dated to its publish, the funnel leaving out `@inbox.testmail.app`, and the
records of build 43 (source tag `build-43` at `4940f4bb`, on the phone).

## 5. What failed + why

- `expo install` against `api.expo.dev`: refused by the sandbox network. Use
  `EXPO_OFFLINE=1 npx expo install --fix`.
- TypeScript 5.3 cannot read React Native 0.88's types: 5.9 is required.
- The plugins `expo install` appended: the Sentry one would have broken every
  release build without a token. Read what a plugin does with no options before
  keeping it.
- A local Gradle build against Maven Central: 429 Too Many Requests from the
  sandbox's shared egress. A Gradle init script in `~/.gradle/init.d` that puts
  Google's mirror of Central first (and keeps the plugin portal after it) gets
  through. Never commit it.
- The autolinking block read its script's stdout with `consumeProcessOutput`
  then `waitFor`: an empty read. Fixed; do not "simplify" it back.
- The Journal's first S02 trap (bait under the metal) and the teal bell recolour:
  the owner's catch, re-shot and regraded.

## 6. Next step

0. Build 44 on Codemagic from master; on the phone, Build Info should read
   1.0.7, native build 44, runtime 1.0.6, and "Play updates: up to date".
   Watch the dashboard open: the total counts once the launch screen fades.
1. Before promoting build 44: confirm a license tester purchase and a restore
   on it (asked twice, not yet answered), and read Play's pre-launch report.
   Then production at 20% for 3 days at 99.5% crash free, then 100%;
   `MIN_ANDROID_VERSION_CODE` to 44 two weeks after 100%, once Play Console's
   installs by app version show who is left.
2. Every later publish needs a What's new entry dated at the publish and is
   confirmed on a build 43 phone.
3. Read C01 and S02 (`Dg9vumNm6VX`) on 2026-12-22, C01 against 5 saves and
   2 shares. Week 1's Instagram post (vidIQ `fe95dc25`, 17:00Z 2026-12-15):
   read and record it.
4. Owner's dashboard items: Railway healthcheck path `/health`; PostHog
   "Discard client IP data"; the backup restore test; Apple Developer
   enrollment; the demo account in Play Console App access.
