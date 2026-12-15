# Session handoff

Written: 2026-12-15, by the Claude session on `claude/calendar-dot-4riizs`.
Read this right after CLAUDE.md. It can be stale: check `git log --since=2026-12-15`
before trusting it, and REWRITE it (do not append) before a session ends.
`docs/history.md` stays the append only log; this file is only "where we are".

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make
posts and videos that bring them. Alongside: move the app to Expo SDK 58 so the
iPhone build and the security fixes that need a native build can happen.

## 2. Current state

- THE SDK 58 UPGRADE IS CODED on `claude/sdk-58-upgrade` (history: THE SDK 58
  BRANCH, AND WHAT EDGE TO EDGE TOOK AWAY). Versions 1.0.6 / 43 / runtimeVersion
  1.0.6, `allowBackup: false`, SYSTEM_ALERT_WINDOW blocked. Jest and the typecheck pass on it, and a real
  `bundleRelease` built in the sandbox on 2026-12-15 (no emulator, so not run). IT MUST NOT
  REACH MASTER BEFORE THE OWNER'S AGE CHECK `eas update`: its runtimeVersion
  would strand that publish for builds 40 to 42. Whether the branch is on the
  remote: check `git ls-remote --heads origin claude/sdk-58-upgrade`; pushing
  it needed the owner's yes (a branch other than the session's own).
- THE AGE CHECK OTA is built and merged, waiting only for the owner's
  `eas update` at home (history: THE AGE POLICY, 13 TO 15 BLOCKED). What's new
  `2026-12-12-age-check` is dated 2026-12-14T17:29:55Z: re-date it to the
  publish if that is more than a day later.
- SECURITY: the competitor audit's fixes are live on Railway (history: THE
  AUDIT AS A COMPETITOR, SESSIONS END AT ONCE). Open, waiting for the SDK build:
  the deep link URI freeze, the build tool advisories, `allowBackup` (now in
  the branch).
- THE TRIMIO JOURNAL: C01 live on Instagram (`Dg9OA8bAPPE`); S02 with the
  re-shot wooden trap live since 2026-12-15 09:50Z (`Dg9vumNm6VX`); the C01 reel recut waits for the owner's yes (recommended:
  YouTube Shorts first); S01 not before 2026-12-22.
- E01: A and C posted on Instagram, private on YouTube until the owner ticks
  Uso de IA and makes them public (`qp_v_CiL8hs`, `lAKDrmRFb60`). B ("The Tap")
  waits for the owner's watch.
- INSTAGRAM IS RUN BY CLAUDE UNTIL 2026-12-31 (owner, 2026-12-12): weekly
  batches on the review page; the owner's "yes, schedule week N" covers exactly
  those posts. Week 1's Instagram post was scheduled for 2026-12-15 18:00 Berlin.

## 3. Active files

- The SDK branch: `package.json`, `pnpm-lock.yaml`, `app.json`, `tsconfig.json`,
  `babel.config.js`, `jest.config.js`, `fix-gradle.sh`,
  `plugins/withAutolinkingConfigFix.js`, `components/KeyboardSafe.tsx`,
  `components/CustomTabBar.tsx`, `app/_layout.tsx` (SystemBarFrame),
  `app/(tabs)/subscriptions.tsx` (ReanimatedSwipeable), the eight Modals.
- `store-assets/release-notes/1.0.6.txt`.
- `store-assets/social/trimio-journal/` (templates/build.py, qa.js, copy/).
- Review page: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW.

## 4. Changes made

On master (deployed to Railway with each push, nothing to phones): the
`/health` coalescing and X-Powered-By off; sessions revoked at once on a
password change or reset, and a reused refresh token ending every session; the
Journal pilot and its brand palette; the SDK decision and the rules "directed
before it is shown" and "music is for reels".
On `claude/sdk-58-upgrade` only (ships with build 43, never over the air to
older builds): the SDK 58 dependencies and their breaking changes, the plugin
list kept at build 42's five, `edgeToEdgeEnabled` removed, `fix-gradle.sh`
gated on the React Native version, KeyboardSafe and ModalFrame, the
autolinking output race, the 1.0.6 release notes.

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

1. The owner runs the age check publish at home (PowerShell, in
   `C:\Users\ismae\subtrimio-clone`): `git pull`, `git rev-parse HEAD`, then
   `eas update --channel production --message "Age check: under 16 blocked where Google Play reports it"`.
   Confirm with the Build Info share text through `tools/read-image.py`.
   It cannot carry the SDK, `allowBackup` or a permission: those reach phones
   only through build 43 (history: SYSTEM_ALERT_WINDOW IS BLOCKED IN BUILD 43).
   Expected `git rev-parse HEAD` is master's head; the update's app content
   is the age check only (history: PAYWALL PHASE 1 AND PURCHASES 10.16.2).
2. Build 43 also carries purchases 10.16.2 and the paywall Phase 1; the
   internal test adds: yearly first, View all plans, the charge line, a license
   tester purchase of each plan, restore, and Play's pre-launch report.
   Build 43 is the owner's ONE exception made from the branch (history: BUILDS
   COME FROM MASTER, ALWAYS); from now on Codemagic builds master only.
   Only after the publish is confirmed: merge `claude/sdk-58-upgrade` into master (rebase it on
   master first, CI green on its head), add a What's new entry dated the
   release, and hand the owner the Codemagic build for Play's internal track in
   the first week of January. Test on a phone: sign in (email and Google), the
   keyboard on login and the add form, every modal's edges, adding a
   subscription, a reminder firing, purchase and restore, the age check, an OTA
   received. Then 20% for 3 days at 99.5% crash free before 100%;
   `MIN_ANDROID_VERSION_CODE` to 43 two weeks after 100%.
3. Read C01 and S02 (`Dg9vumNm6VX`) on 2026-12-22, C01 against 5 saves and
   2 shares. Week 1's Instagram post is scheduled for 17:00Z today (vidIQ
   `fe95dc25`): read and record it after.
4. Owner's dashboard items: Railway healthcheck path `/health`; PostHog
   "Discard client IP data"; the backup restore test; Apple Developer enrollment.
