# Trimio mobile app

Durable facts worth having on record across sessions. Conversation memory
resets between sessions and can lose detail even within one long session
(context compaction is lossy), this file is the place that doesn't.

## Owner's local setup

- Local clone lives at `C:\Users\ismae\subtrimio-clone` on Windows, worked in
  from PowerShell. Use Windows-style paths and PowerShell syntax when giving
  commands meant to run there.
- Any cloud/sandbox Claude Code session (like this one) has its own separate
  checkout and cannot see or reach the owner's machine. Commands that need to
  run locally (`eas update`, `eas build`, anything hitting `api.expo.dev`)
  must be handed to the owner to run themselves, not executed from here, see
  "Network limits" below for why.

## Branching, and who else works on this

- THE DEFAULT BRANCH IS `master`, not `main`. `git fetch origin main` fails
  quietly and, worse, a comparison against the non-existent `origin/main`
  resolves to an empty ref and lists the ENTIRE history as "not merged",
  which reads like catastrophic divergence and is an artefact. Compare
  against `origin/master`.
- EVERYTHING GOES ON `master`. ALWAYS. This is a STANDING INSTRUCTION from the
  owner, given 2026-09-11 ("everything should be always on master") and
  restated in stronger terms on 2026-09-20 ("it needs to be everything on
  master always", "lock this in"). It is not a preference to weigh against
  tidiness, and it is not re-negotiated per session.
  THIS ENTRY USED TO END "Never push to master without asking first." THAT
  LINE IS REVOKED, by the owner, on 2026-09-20. It was causing the exact
  failure it was written to prevent: finished, verified work sitting on a
  `claude/` branch across sessions while a fresh session read master and
  believed that was the state of the project. Asking every time also trained
  the answer, which makes the question theatre.
  WHAT TO DO NOW, as a cloud session: work still lands on the
  `claude/<something>` branch you were handed, because a sandbox writing
  straight to master is how an unreviewed mistake reaches a production deploy.
  When the work is DONE AND GREEN, fast-forward master onto it and push,
  WITHOUT ASKING. Do not leave it on the branch. Do not wait to be prompted.
  `git merge --ff-only` is the verb: it keeps history linear and FAILS LOUDLY
  if the branch is not a strict descendant, which is exactly what you want,
  since a merge commit or a force push to master is never the answer here.
  THE THREE CONDITIONS, and they are not negotiable either, because they are
  what makes standing authorisation safe rather than reckless:
    1. The Checks workflow is GREEN on the exact head commit you are merging.
       Not on an earlier commit of the branch, not "it was green before the
       last push". Read the run for that SHA.
    2. `git merge --ff-only` succeeds. If it refuses, master has moved:
       rebase onto it, let CI go green again, then merge. Never `--force`,
       never `-X ours`, never a merge commit to "get around" it.
    3. You have said out loud, in your report, what the push will DEPLOY.
       Master is wired to the Railway deploy, so a backend change goes live
       the moment you push. That is the point of the rule and also its one
       real hazard.
  WHAT STILL NEEDS ASKING, and this is a short list: running `eas update`,
  anything that changes `runtimeVersion` or triggers a native build, deleting
  or force pushing anything, and any change whose failure mode is a broken
  production deploy that the owner has not already been told about. Pushing
  finished green work to master is NOT on that list any more.
  AND FIX WHAT MATTERS WITHOUT BEING ASKED. STANDING INSTRUCTION from the owner,
  2026-10-01, on being asked whether to fix a defect found mid-task: "Always fix
  what you think is important for trimio!" So a real defect found while doing
  something else is FIXED, in its own commit with its own CI run, not parked
  waiting for permission. Judge importance by the axis the 2026-09-29 review set
  [grep: THE REVIEW'S PRIORITY ORDER WAS WRONG FOR THIS PRODUCT]: what sits on the path users and money travel, what can lose data, what
  can take the service down. Cosmetic tidy-ups are not that.
  IT DOES NOT WIDEN THE ASK-FIRST LIST ABOVE, it works inside it. `eas update`,
  runtimeVersion, native builds, deletes, force pushes and anything scheduled
  (see NEVER CREATE A SCHEDULED ANYTHING) still get asked first. And every fix
  made this way is REPORTED with what it deploys, so "fixed without asking"
  never means "fixed without telling".
  ONE STEP THAT IS EASY TO DROP, and it is what keeps the above working on the
  NEXT session rather than only this one: after the merge, push master back to
  the working branch as well, `git push origin master:claude/<branch>`. Without
  it the branch falls behind the moment anything else lands, and the session
  after you inherits a stale one. Not hypothetical: on 2026-09-20 a session was
  handed a branch 44 commits behind master with nothing of its own on it.
  INHERITING A STALE BRANCH IS CHEAP TO FIX AND EASY TO GET WRONG. `git checkout
  -B claude/<branch> origin/master` recreates it, and that is safe ONLY when the
  branch carries nothing unmerged. Measure before assuming, with `git rev-list
  --left-right --count origin/master...HEAD`, and if the right hand number is
  not zero those commits are yours alone: rebase them, never discard them. Note
  that this is an ancestry question, so the shallow clone entry below applies
  and the count LIES until you have unshallowed.
- CHATGPT ALSO WORKS ON TRIMIO. The owner has given it access to read and
  review this codebase, so it is a second assistant on the same repo, not a
  bystander. Practical consequences: changes may arrive that this session
  did not make, so re-read a file before editing it rather than trusting a
  stale copy in context; `git log` and `git status` are the source of truth
  about what is actually in the repo; and if something looks unfamiliar or
  contradicts a note here, the likely explanation is work from the other
  assistant or the owner, not a mistake, so check the history before
  "correcting" it. Keep this file accurate for whoever reads it next.

## Stack

- Expo SDK 58 (~58.1), React Native 0.88.2, React 19.3, Expo Router, on master
  since 2026-12-15 (build 43). Builds 40 to 42 run SDK 53 and React Native 0.79.6.
- Package manager is **pnpm** (`packageManager: "pnpm@9.15.0"` in
  package.json), lockfile `pnpm-lock.yaml`. The stray root `package-lock.json`
  was deleted 2026-10-18 [grep: DONE 2026-10-18 in `1ce1ff48`].
  `backend/package-lock.json` is different: the backend's own lockfile, which
  its Dockerfile's `npm ci` needs. Keep it.
- Backend: `backend/server.js`, Express + PostgreSQL, deployed on Railway at
  `subscription-trimmer-mobile-production.up.railway.app`. Transactional
  email via Brevo/Sendinblue.
- Analytics: PostHog, EU region (`https://eu.i.posthog.com`), wired in
  `lib/analytics.ts`. Session replay and autocapture are deliberately off,
  the app's positioning is "we never see your data."

## EAS Update (OTA)

This project uses **channel-based** updates, not branch-based. `app.json`
sends `expo-channel-name: production` as a request header, so the correct
publish command is:

```bash
eas update --channel production --environment production --message "..."
```

`--environment production` answers the "Select environment" question newer
Expo CLIs ask; the app reads no EAS variables, so it changes nothing else.

`--branch production` happens to work too since EAS auto-links a same-named
branch to a channel on first publish, but `--channel` is the one that
actually matches how this app checks for updates, use it, not `--branch`.

`BUILD_GUIDE.md`'s example (`eas update --platform android`, no channel
flag) is imprecise, don't copy it as-is.

### runtimeVersion is FROZEN at 1.0.1, and that is load bearing

FROM BUILD 43 (SDK 58, merged 2026-12-15) app.json carries 1.0.6. Builds 40 to 42
keep asking for 1.0.1 and get no more updates, on purpose; their last is the
age check [grep: THE AGE CHECK PUBLISH LANDED]. What follows is why the value
is a literal, and it holds for 1.0.6 exactly as it did for 1.0.1.

`app.json` carries `"runtimeVersion": "1.0.1"` as a hardcoded string, not a
policy. It is deliberately NOT the same as `version` (1.0.5 since build 42), and it
must not be "tidied up" to match.

EAS Update matches an update to a build by **runtimeVersion**, never by
`version`. Build 40 has 1.0.1 baked into it, so it asks the server for
updates tagged 1.0.1, and a publish carries the same 1.0.1. They match, so
the update lands. Set runtimeVersion to 1.0.5 and every existing build would
still ask for 1.0.1, find nothing, and silently stop receiving OTA updates
forever. Seeing "Runtime version: 1.0.1" in the app is the mechanism working.

THE RULE THIS IMPLIES: runtimeVersion exists to stop a JS bundle reaching a
native build that lacks the native code that JS needs. Frozen, that guard is
off and every build gets every update. That is safe only while nothing native
changes. **When a native change does happen (a new native dependency, an
app.json native config change, a new permission), bump runtimeVersion in the
same commit as that change.** Skip it and an old build pulls JS that calls
native code it does not have, and crashes on launch, for everyone.

### Verifying an OTA actually landed

Help & Support has a Build Info panel (`app/help-support.tsx`) that answers
this without guessing. `Embedded launch (no OTA applied)` should read
`false`, `Update ID` should be a UUID rather than `none`, and
`Update published` should match the publish timestamp. If it says embedded
with no update ID, the app is running the bundle baked into the build: the
update downloads in the background and applies on the NEXT launch, so force
close and reopen before concluding anything is broken.

READING ONLY `Embedded launch: false` IS NOT ENOUGH, and on 2026-09-25 that
warning finally caught something rather than being theoretical. An OLD update
still applied satisfies that line perfectly. Compare the Update ID against the
previous one recorded in this file, every time.

TWO SEPARATE CHECKS, and this file used to have a command for only one of them.
`eas channel:view production` answers whether the bundle ever reached the
channel, on the owner's machine. The Build Info panel answers whether it reached
the phone. A publish can pass the first and fail the second, which is exactly
what happened on 2026-09-25. There is now a CHECK FOR UPDATES button in that
same panel which collapses the two launch wait to one tap
[grep: THE APP NOW HAS A CHECK FOR UPDATES BUTTON].

## Network limits in cloud/sandbox sessions

Outbound access to `api.expo.dev` is blocked by this environment's network
policy (confirmed via repeated 403 "policy denial" entries in the agent
proxy status). This is independent of whether an Expo token is valid, so if
`eas` commands fail here with auth-looking errors, the fix is not a new
token, it's running the command on the owner's own machine instead.

It is NOT only `api.expo.dev`. The Railway backend
(`subscription-trimmer-mobile-production.up.railway.app`), `www.subtrimio.com`
and the bare `subtrimio.com` are all refused the same way, confirmed
2026-09-10 by `curl` returning HTTP 000 on every path and the proxy log
showing `403 to CONNECT (policy denial)` for all three hosts, and still so
for Railway on 2026-12-10. So a sandbox
session CANNOT check whether the backend or the site is up. Getting nothing
back here says nothing about their health: do not report them as down. Read
the proxy's own verdict with
`curl -sS "$HTTPS_PROXY/__agentproxy/status"` before drawing any conclusion,
and hand live checks to the owner (Railway dashboard, or just load the site).

## Native build notes

- `fix-gradle.sh` pins Kotlin to `2.0.21` on purpose (the Compose plugin), for
  React Native before 0.80 only; on SDK 58 it leaves SDK, AGP and Kotlin to React Native. A
  dependency whose AAR needs a newer Kotlin crashes `compileReleaseKotlin` with
  "Module was compiled with an incompatible version of Kotlin": check that first.
- Codemagic is the ONLY native build path: `codemagic.yaml` runs `expo
  prebuild`, then `fix-gradle.sh`, then Gradle. The GitHub `build-android.yml`
  is deleted on purpose [grep: `build-android.yml` IS DELETED].
- OTA FIRST, CODEMAGIC ONLY WHEN OTA CANNOT DO IT, the owner's rule
  (2026-09-20); `needs_native_build.py` decides, and a build is the exception.
- Build 41's OkHttp 4.12.1 pin (Fix 10, the eMudhra CA compromise) shipped; the
  proof line in the Codemagic log is still unread [grep: BUILD 41 IS PREPARED].

## Backend API convention

Every `/api/trpc/*` endpoint wraps its response with the `trpc()` helper in
`backend/server.js` (`res.json(trpc(data))` → `{ result: { data } }`), and
the frontend reads `res.data.result.data` everywhere to match. A handwritten
endpoint that skips `trpc()` will crash any screen that reads it (this
already happened once with `referrals.me`, fixed).

## Copy and content rules

No dash, em dash or hyphen used as clause-separating punctuation, in any
Trimio-facing marketing or UI text: Play Store copy, in-app strings, video
captions, ASO copy. Use a colon, comma, or period instead. This does not
apply to code comments or internal docs like this file.

## Localization

Everything user facing is German as well as English, as of 2026-09-12:

- The app (`locales/en.json` and `locales/de.json`, the same keys and
  `{{...}}` tokens in both, checked by `check_copy.py --parity`).
- The Play Store listing (uploaded 2026-09-10).
- The website. `/` is English, `/de` is German, generated together by
  `tools/build-landing.py` from `tools/landing-de.json` and paired with
  hreflang. Two URLs rather than a client side toggle, because a toggle
  leaves Google one page and the German copy effectively unindexed.
- The legal documents. `/privacy-policy` and `/terms` in English,
  `/de/datenschutz` and `/de/nutzungsbedingungen` in German, the German copy
  in `backend/legal-de.json`.

Terminology is shared across all four so the product says one thing: Abo and
Abonnement, Testphase not Probeabo, Verlaengerung for a renewal, informal du
throughout, including in the legal copy. Register does not affect
enforceability, and switching to Sie only there would read as a different
product.

## Which skill fires when

A skill is loaded per invocation, into the turn that needs it. There is no
setting that pins them on, and loading all of them at once is actively harmful:
they compete for the same context the actual work needs. So this table is the
durable version of "have them active", and it survives a context reset in a way
a loaded skill does not.

| Skill | Load it before |
|---|---|
| `trimio-design` | any colour, screen, store copy, locale string, caption or landing page text |
| `trimio-release` | an `eas update`, a runtimeVersion or versionCode decision, a Play Console upload |
| `trimio-verify` | claiming ANY suite passes, and before saying a guard would have caught something |
| `code-review` | a second pass on a diff that is about to merge |
| `security-review` | an audit of a branch, as its own pass |
| `dataviz` | the Stats split bar or any chart |
| `trimio-social` | any Instagram or YouTube post, reel script, caption, comment, reply or DM, any vidIQ publish call, and any generated image or video meant for a post |
| `trimio-founder` | a business question rather than code: pricing, positioning, competitors, unit economics, the trial or offer, a marketing, launch or business plan |
| `trimio-lean` | writing, fixing, refactoring or reviewing code, and a long tool heavy task: the smallest complete change and the token habits |
| `grilling` | an owner decision with several open branches (the age policy, the iPhone order, the SDK upgrade), or the owner types `/grill-me`: one round of questions, each with a recommended answer |

THE REST DO NOT APPLY HERE. xlsx, pptx, docx, pdf, morning, keybindings and the
artifact skills have nothing to do with this repo, and reaching for one is a
sign of having misread the task.
Read and declined 2026-12-12: Find Skills, Agent Browser, Frontend Design and
HyperFrames, whose safe zone numbers became `safe_zone.py` [grep: FIVE SKILLS FROM THE LEADERBOARD].

WHAT `trimio-design` DOES NOT COVER, learned 2026-09-22 the expensive way: it
had no ASO check at all, so it returned CLEAN on a short description carrying
zero category terms. Loading a skill proves you ran ITS checks, never that its
checks are the right ones. When a skill passes something that later turns out
broken, the gap is the finding: close it in the skill rather than remembering
to look harder next time. That is where `--keywords` came from.

## NEVER CREATE A SCHEDULED ANYTHING WITHOUT ASKING FIRST

STANDING INSTRUCTION from the owner, given 2026-09-28, in response to a Routine
they had not agreed to waking their phone at 07:00 on a Monday: "never create
scheduled things without asking please".

IT COVERS EVERY FORM OF IT, so nobody reads the word "Routine" narrowly and
creates the same surprise wearing another name: a Routine or scheduled trigger
(`create_trigger`), a self check-in or deferred message (`send_later`,
`ScheduleWakeup`), a `/loop`, a cron entry, a background task set to re-invoke,
or a repository workflow on a schedule. If it can run when the owner is not
looking, ask BEFORE creating it, every time. Their yes is per thing, not a
standing licence, and "it would be useful" is not consent.

TELL THEM WHAT IT WILL DO TO THEIR PHONE. A Routine defaults to push
notifications ON, and that is what made this one land as an ambush rather than a
convenience. If you are ever authorised to create one, say in the same breath
what it will do, when it fires, and whether it will notify them.

THE ROUTINE THAT PROMPTED IT, `trig_01GqW4M3kJfG4wmeF36zx7m5` (Mondays 07:00
UTC), is DISABLED, not deleted, at the owner's choice. Why it failed on its own
merits, and the record once written before the delete had worked, are in the
history [grep: THE ONE THAT WAS SWITCHED OFF]. The rule that story left: never
write down an outcome in the same breath as the action meant to produce it.

IF ONE IS EVER AUTHORISED: a fresh session per fire starts with no repository
and no connectors unless the task stores them, and a run logged `SUCCEEDED`
only means the turn ended, never that it did its job. Check all three
[grep: IT FIRED WITH NO REPOSITORY ATTACHED].

## History lives in docs/history.md

Everything dated (every publish, audit, incident, measurement and decision
record) is in `docs/history.md`, moved there word for word on
2026-11-23. Grep it, never read it whole. A "see the X entry" anywhere in this
file means grep that file for X.

SESSION HANDOFF, ONE FOR EACH CHAT (owner, 2026-12-05 and 2027-01-01: "both must live in harmonie and
help each other"): `docs/handoff.md` is the app chat's (app, backend, website), `docs/handoff-videos.md` the
video chat's (YouTube, posts). Each holds six sections (the goal, current state, active files, changes made,
what failed and why, next step). Read BOTH right after this file, check `git log` since their dates, and before
a session ends REWRITE ONLY YOUR OWN, never the other's. What the other chat should know goes under "For the other
chat" in your own. The history stays the append log.

THE RULE THAT KEEPS THIS FILE SMALL: a new dated entry goes at the end of
`docs/history.md`, a few lines. This file changes only when "Current state"
changes, or when a new rule must keep holding, as ONE line in "Do not undo"
ending in a `[grep: ...]` phrase copied from the entry. `__tests__/claude-md-size.test.js`
fails if this file passes 60 KB or a grep phrase matches nothing in the
history. It had reached 505 KB, about 126,000 tokens read into every session.

## Current state

Keep this short and current. As of 2027-01-01.

- BUILD 45 IS IN PRODUCTION ON PLAY since 2026-12-30 (owner's report, internal test done;
  versionCode 45 SPENT, next is 46): 1.0.8, runtimeVersion KEPT 1.0.6, the first build whose
  fresh installs open the four questions and the offer that can be skipped, with the recheck's
  fixes and the apricot buttons [grep: BUILD 45 IS IN PRODUCTION] [grep: APRICOT IS THE BUTTON, CORAL IS THE ALARM].
  AGREED (owner, 2026-12-28): if none of the next 30 new accounts (that saw the offer) pays,
  new accounts must subscribe after their 14 free days, no card at the start; existing accounts
  keep the free version; bar 2 of 30 paid [grep: THE FOUR QUESTIONS AND THE OFFER YOU CAN SKIP].
- THE PLAY SCREENSHOTS, third set, in build 45's look, six per language, made 2026-12-30, same
  captions; the owner uploads them [grep: THE THIRD PLAY SCREENSHOT SET].
- THE WEBSITE AUDIT is applied (2026-12-27), the monthly and yearly price shown since
  2026-12-28; lifetime, testimonials, user count and founder
  photo are null in `tools/site-content.json` until the owner gives them, never invented
  [grep: THE WEBSITE AUDIT IS APPLIED].
- PHONES run the update published `2027-01-01T22:09:39.480Z`, `Update ID:
  01a2d34d-2a98-736c-9549-0c36bd495762`, read off the owner's build 45 screenshot
  2027-01-01 (1.0.8, runtime 1.0.6, not embedded), from `f18dc78c`: the free Premium reminder
  with an empty list [grep: THE EMPTY LIST REMINDER PUBLISH LANDED]. The one before it was
  `01a2d330-b6a8-7089-b7df-32c5e84e63df`, from `2dfc233e` [grep: THE AXIOS PUBLISH LANDED].
  Builds 40 to 42 stay on the age check, `01a27a11-264f-7109-ba5e-faee8d035ff2` of
  2026-12-15T14:17:53.999Z, their last [grep: THE AGE CHECK PUBLISH LANDED].
  The owner reported setting `MIN_ANDROID_VERSION_CODE=42` in Railway (not
  read from here), so builds 40 and 41 are asked to update; it goes straight to 45 a day
  or two after build 45 is at 100%.
- BEFORE IT, BUILD 44 was at 100% on Play from 2026-12-16 to 2026-12-30 (owner's report) [grep: BUILD 44 IS LIVE ON PLAY, AT 100%].
  BEFORE IT, BUILD 42 (owner's report 2026-11-26): 1.0.5, runtimeVersion KEPT at
  1.0.1, the launch screen on the light ground, the launch motion, Play Age
  Signals 0.0.6 in `modules/trimio-age-signals` with no prompt anywhere yet (see
  BUILD 42 IS LIVE ON PLAY in the history). Build Info read off a phone
  2026-11-26, the age module answering. Release notes: `store-assets/release-notes/`. The age policy is DECIDED
  and BUILT, 13 to 15 blocked like under 13 since 2026-12-14, waiting for the
  owner's `eas update` [grep: THE AGE POLICY, 13 TO 15 BLOCKED]. THE SDK UPGRADE IS DECIDED (owner, 2026-12-15): age
  check OTA first, then SDK 53 to 58 with the runtimeVersion bump and
  `allowBackup: false`, internal track early January, production by mid January
  [grep: THE SDK UPGRADE IS DECIDED]. CODED on `claude/sdk-58-upgrade`, merged
  only after the owner's age check publish; keyboard and modal insets are the
  app's job from SDK 58 [grep: THE SDK 58 BRANCH, AND WHAT EDGE TO EDGE TOOK AWAY].
  Play had 1.0.5 / versionCode 42 until 2026-12-16. BUILD 43 (1.0.6, SDK 58, purchases 10.16.2,
  paywall Phase 1) was built on Codemagic 2026-12-15 from the branch, the owner's
  one exception, for Play's internal track [grep: THE AGE CHECK PUBLISH LANDED];
  internal testing done by the owner's report the same day [grep: INTERNAL TESTING DONE, AND THE FIVE MONEY STYLES].
  BUILD 44 (1.0.7, Play in-app updates, motion on the still screens, runtimeVersion
  KEPT 1.0.6) was built on Codemagic 2026-12-16 and runs on the owner's phone,
  purchase and restore fine by the owner's report; it replaces 43 for production
  [grep: BUILD 44 PREPARED, PLAY IN-APP UPDATES] [grep: BUILD 44 READY WITH MOTION].
- THE SITE shows the real app (Android frame, real screenshots in `backend/site/`)
  since 2026-12-16, pass 20 of `tools/build-landing.py`, checked on the owner's
  phone [grep: THE SITE SHOWS THE REAL APP].
- PRICES: Premium 3.99 a month, 24.99 a year, lifetime 29.99 (Play showed 30.99 on 2026-12-28, the owner's to settle). Every
  new account gets 14 days of Premium free. Free tier 5 active rows.
- STORY REELS: Parts 1 to 6 are public on YouTube and on Instagram (Part 5
  on Instagram 2026-11-23, `DgFdY-NAWhh`; Part 6 on Instagram 2026-11-24,
  `DgIdGcRGTUt`, AI label on). Part 7, Part 8 (her ex's Netflix) and "The
  announcement" (standalone), all 2026-11-23, and "The friend" (first of the
  one new friend at a time ensemble) are on YouTube: Part 8 `KVCpOx62eBE`
  PUBLIC since 2026-11-24 19:25Z and on Instagram (`DgIvCkKmX11`, before Part 7
  at the owner's word); the friend `abof1xwBNXA` public 2026-11-25 10:00Z and
  on Instagram (`DgLPHB9hVoT`); the announcement `lgSW8rKscgk` public 14:00Z,
  NOT YET ON INSTAGRAM (the only reel left); Part 7 `sM0eh-rPY9k` public
  2026-11-26, on Instagram 2026-12-01 (`Dga-GlXvmPz`). Review page:
  https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW. The German Amazon Prime reel is on
  YouTube (`0o1UXbSXcg4`, public 2026-11-28) and on Instagram since 2026-11-23 13:33Z
  (`DgFfz_fAGKo`, AI label on). Each step needs the owner's yes naming the platform
  (`trimio-social`). THE JANUARY SERIES (three reels) and KEEP OR
  CANCEL (two), rethought 2026-12-09, are scripted and checked in
  `tools/reels/README.md`; generation waits for Higgsfield credits (~14 Dec).
- HOW-TO VIDEOS, made 2026-12-03 from the real app (Disney+, Spotify, Netflix
  DE, a 16:9 YouTube Premium): REJECTED by the owner 2026-12-05 ("it needs to
  be something different"). Do not post them or make more [grep: The owner rejected the how-to].
  Files stay in `tools/reels/howto/`. vidIQ had 30 credits on 2026-12-10;
  150 renewable come back 2026-12-13.
- THE CODE MADE VIDEO (`tools/reels/motion`, three.js, the real app on a 3D
  phone), "What do 5 subscriptions cost you in a year?", two cuts on
  @gettrimio, both uploaded PRIVATE 2026-12-05, no AI label (nothing generated):
  the NORMAL POST `kJrlzJqo7zw`, made PUBLIC by the owner 2026-12-05 and on
  Instagram the same day (`DgkUWJxoCtA`, no AI label), the one measured; the
  AD CUT `1YMYYqw2TTE` stays PRIVATE for the paid test. EPISODE 2, "Your free
  trial ends in 3 days" (`trial.html`), on YouTube PRIVATE since 2026-12-05,
  `UF-vAfdNFFA`, and it STAYS private by the owner's choice (2026-12-06: what
  is not public is not public on purpose); do not ask about it. EPISODE 3,
  "Netflix went up $2 this year", SWAPPED 2026-12-07 for the story loop version
  (`price-loop.html`): LIVE, YouTube `yBEeZ5W1iGU` public and Instagram
  `DgpmRfWP95q` (both read 2026-12-07); v1 `O9zObegHVw0` stays private. EPISODE 4,
  "Your 2026 in subscriptions" (`year.html`, a card deck, no phone, synthesised
  music), LIVE 2026-12-08: YouTube `t4Jlq5IiLAI` public, Instagram `DgsBFtuIyd_`,
  no AI label; read it 2026-12-15 against its bar [grep: WHY THE CODE MADE VIDEOS CHANGED SHAPE].
  EPISODE 5, "I'll cancel it next month" (`later.html`, sticky notes), LIVE
  2026-12-09: YouTube `4r6qptKGULM` public, Instagram `Dguf1i2hUv0`, no AI
  label; read it with episode 4. EPISODE 6, "Free for 7 days. Card required."
  (`trap.html`, the subscription trap, the app's current look), LIVE
  2026-12-12: YouTube `huqBntrzYmk` public, Instagram `Dg1skFvvh52`, no AI
  label [grep: EPISODE 6 IS LIVE]. THE FIRST
  CAROUSEL, "Before you cancel subscriptions, check these 6 things", is on
  Instagram since 2026-12-05 (`DgkbROnFj6A`), files and caption in
  `store-assets/social/2026-12-06-cancel-checklist/`; the owner answers each
  CANCEL comment with the Play link by DM. THE SECOND, "Found all your
  subscriptions? Check these 6 places", since 2026-12-06 (`DgnniGSFOEW`, ask
  Comment LIST), files in `store-assets/social/2026-12-06-find-subscriptions/`.
- INSTAGRAM IS RUN BY CLAUDE (owner, 2026-12-12; extended 2026-12-25 through the
  January series and its 2027-01-30 read [grep: CLAUDE KEEPS RUNNING INSTAGRAM IN JANUARY]): a weekly
  batch on the review page, the owner's "yes, schedule week N" is the consent
  for exactly those posts, scheduled in vidIQ on Instagram (YouTube is the anime chat's since 2026-12-21);
  Higgsfield up to 120 credits a month, 400 for December (owner, 2026-12-21); comments and DMs stay the owner's.
  Plan, research and bars: `tools/reels/README.md` [grep: CLAUDE RUNS INSTAGRAM UNTIL 31 DECEMBER].
  WEEK 1: the free trial checklist reel, YouTube `P1wKTSMVVDc` PUBLIC (read
  2026-12-14 about 17:35Z, oEmbed 200), Instagram LIVE since 2026-12-15 17:04Z
  (`Dg-haYryp9i`, read from vidIQ) [grep: WEEK 1 IS ON INSTAGRAM].
  THE STRATEGY FOR FOLLOWERS (2026-12-25, 9 followers, 13 profile visits in 30
  days): the Committee on Fridays 17:15 UTC, episode 4 Saturday 2 January, 5 and 6
  on 8 and 15 January, ending on a follow card; EPISODE 4 "Resolution" MADE and
  SCHEDULED in vidIQ for Instagram 2027-01-02 17:15 UTC, post `300c9bd1`
  [grep: COMMITTEE EPISODE 4 IS SCHEDULED]; EPISODE 5 "The Annual" and COUNTDOWN C07
  MADE 2026-12-25 [grep: COMMITTEE EPISODE 5 AND C07 ARE MADE], SCHEDULED in vidIQ for
  Instagram 8 and 12 January 17:15 UTC, posts `5687df4d` and `61660452`
  [grep: COMMITTEE EPISODE 5 AND C07 ARE SCHEDULED]; an extra without a number, "Profile Two",
  SCHEDULED at the owner's yes for Instagram 2027-01-03 17:15 UTC, post `efc5c4af`, so "One Sofa" (script only)
  is now episode 6, due 15 January [grep: PROFILE TWO IS SCHEDULED FOR 3 JANUARY]; still posts and carousels are back, a
  carousel each Wednesday: the January check and Journal S01 are SCHEDULED in vidIQ for
  Instagram 6 and 4 January [grep: THE JANUARY CHECK AND S01 ARE SCHEDULED, THREE YEAR-END POSTS ARE DRAFTS],
  the Play screen post LIVE since 2026-12-28 17:15 UTC (`DhgA_iACS1Y`) [grep: THE PLAY SCREEN POST went out], three year-end posts LIVE 29, 30, 31 December [grep: THE THREE YEAR-END POSTS ARE SCHEDULED]; the clay countdowns stay, every other
  Tuesday, about 46 Higgsfield credits in January [grep: THE CLAY COUNTDOWNS STAY]; bars read 2027-01-30, in
  `tools/reels/INSTAGRAM-STRATEGY.md` [grep: THE INSTAGRAM STRATEGY FOR FOLLOWERS].
- THE RENEWAL COMMITTEE and EXPERIMENT E01 (`tools/reels/committee/`, the plan
  in `tools/reels/experiments/E01-free-trial/`): one free trial three ways, A
  (episode 1, re-rendered with brows and the new sound), B and C, made
  2026-12-14, VOICED the same day at the owner's ask and RECAST with British
  voices (ElevenLabs through vidIQ, `committee/voices/VOICES.md`); then B and C
  SPLIT (the owner: almost the same), C the money math with George saying the
  total [grep: E01 B AND C SPLIT, B TOLD BACKWARDS]; B then REPLACED by "The
  Tap" (`e01-b-tap.html`, Higgsfield footage, Lily narrating) after the owner's
  watch [grep: E01 B REPLACED BY THE TAP]. AI label on for all three. POSTING, the owner's order A, C,
  then B once they have watched it: A on Instagram 2026-12-14 (`Dg7_AMLty_R`,
  AI label on), on YouTube PRIVATE `qp_v_CiL8hs` by the owner's choice
  [grep: E01 POSTING STARTED, A FIRST]; C on Instagram
  2026-12-14 (`Dg8dHtDB-NY`, AI label on), YouTube PRIVATE `lAKDrmRFb60`, the
  same [grep: E01 C POSTED]. B, THE TAP: YouTube PRIVATE
  `kyB0G_w2Oog`, on Instagram since 2026-12-17 13:40Z (`DhDT17kQG0j`, AI label
  on), read from vidIQ [grep: THE TAP IS ON INSTAGRAM]. Committee EPISODE 2
  "Day Six" made with the Codex pass [grep: THE CODEX PASS AND EPISODE 2], on
  Instagram since 2026-12-17 (`DhCrkPzNhQH`, AI label on)
  [grep: DAY SIX IS ON INSTAGRAM], on YouTube PRIVATE `SO_l8_k3Nt8`, the same
  [grep: DAY SIX ON YOUTUBE, PRIVATE]. All four stay private on YouTube: the
  format does not work there, the videos are fine [grep: THE COMMITTEE FORMAT IS INSTAGRAM ONLY].
  BUT READ 2026-12-22: Day Six, E01 A and `UF-vAfdNFFA` are public there
  [grep: THREE VIDEOS RECORDED AS PRIVATE ARE NOT].
  EPISODE 3 "One Show" made 2026-12-18 [grep: COMMITTEE EPISODE 3 IS MADE], on
  Instagram since 2026-12-19 (`DhH_c0LzRIJ`, AI label on), Instagram only,
  read about 2026-12-26 [grep: COMMITTEE EPISODE 3 IS ON INSTAGRAM].
- COUNTDOWN REELS (`tools/reels/countdown/`), from the owner's cardinal.io
  screenshot, not parked (owner, 2026-12-21): C01 "4 places your subscriptions
  hide" MADE 2026-12-21 (26.75 Higgsfield, 5 vidIQ) [grep: COUNTDOWN C01 IS MADE], on
  Instagram since 2026-12-22 (`DhPs4wEhw1z`, regular reel, AI label on; a trial
  reel was refused), read about 2026-12-29 [grep: COUNTDOWN C01 IS ON INSTAGRAM].
  AUDITED 2026-12-22: number 4 came at 8.2 s, viewers left at 4.9 s; `make.py`
  now refuses a late count [grep: THE COUNTDOWN AUDIT, AS A RIVAL WOULD]. C02 "4
  cancel mistakes" MADE the same day, 22.5 Higgsfield, 4 vidIQ [grep: COUNTDOWN C02 IS MADE],
  SCHEDULED in vidIQ for Instagram 2026-12-23 07:15 UTC at the owner's yes, post
  `842512b8` [grep: C02 IS SCHEDULED FOR INSTAGRAM]. C03 "4 free trial traps"
  MADE the same day, 22.5 Higgsfield, 4 vidIQ, keyword TRIAL [grep: COUNTDOWN C03 IS MADE],
  SCHEDULED in vidIQ for Instagram 2026-12-23 17:15 UTC, moved from 26 December
  at the owner's word, post `de51a9ce` [grep: C03 IS RESCHEDULED FOR 23 DECEMBER].
  C04, C05 and C06 MADE the same day, 71.5 Higgsfield [grep: COUNTDOWNS C04, C05 AND C06 ARE MADE],
  SCHEDULED in vidIQ for Instagram on 24, 25 and 26 December 07:15 UTC at the
  owner's yes [grep: C04, C05 AND C06 ARE SCHEDULED FOR INSTAGRAM]. DECEMBER'S HIGGSFIELD SPEND IS
  579.45 OF 400 (both chats, after the whole Wooden Horse); none more this month without the owner's word
  [grep: DECEMBER'S HIGGSFIELD CAP WAS CROSSED] [grep: COMMITTEE EPISODE 5 AND C07 ARE MADE].
- THE ANIME SERIES (Mia, YouTube only): pilot 2026-12-21, Muse won; EPISODE 1
  "Just two" MADE the same day [grep: ANIME EPISODE 1 IS MADE], PUBLIC on
  @gettrimio with the AI disclosure at the owner's word, 2026-12-22, `jsuWmnUPEig`; read at
  7 days against the channel's Shorts median [grep: ANIME EPISODE 1 IS PUBLIC].
  EPISODE 2 "How hard can it be?" MADE 2026-12-22, 24.5 credits [grep: ANIME EPISODE 2 IS MADE],
  PUBLIC the same day with the AI disclosure, `_16T_IkzvN0`; read both about
  2026-12-29 [grep: ANIME EPISODE 2 IS PUBLIC].
  EPISODE 3 "Day 29" (how to cancel an Amazon Prime trial) MADE 2026-12-22, 24
  credits; YouTube search only brings views to a title naming one service
  [grep: ANIME EPISODE 3 IS MADE], PUBLIC the same day with the AI disclosure, `ybE7lAuKiq8`;
  bar: 30 search views by 2027-01-05, under 10 rethink [grep: ANIME EPISODE 3 IS PUBLIC].
  EPISODE 4 "Free Trial, Hidden Dragon", the owner's two Isekai clips made with Codex
  mixed with Mia, MADE 2026-12-22, 9.5 credits, not posted, no draft
  [grep: THE ISEKAI CROSSOVER, IS MADE]. POSTING ORDER (owner, 2026-12-22): episode 3 (done), the
  dragon on its own (done: PUBLIC with the AI disclosure 2026-12-22, `--jGZdv6z5w`, bar over 50
  views by 2026-12-29 [grep: THE DRAGON IS PUBLIC ON YOUTUBE]), then episode 4, on its own yes,
  not before about 2026-12-26 [grep: THE ANIME POSTING ORDER, AND THE DRAGON].
  EPISODES 5 TO 9 (ChatGPT, CapCut, Adobe, Canva, Chess.com, one service each) MADE
  2026-12-22, 94 credits, on the review page [grep: ANIME EPISODES 5 TO 9 ARE MADE]. EPISODE 9
  (Chess.com) PUBLIC 2026-12-23 with the AI disclosure, `wVUz-eqvAyc`, bar 30 search views by
  2027-01-06 PASSED (175 by 26 December); EPISODE 7 (Adobe) PUBLIC 2026-12-28, `Llij_kYOlis`, same bar by 2027-01-11
  [grep: THE ADOBE EPISODE IS PUBLIC]; 5, 6 and 8 REBUILT 2026-12-30 with open and closed loops, 0 credits
  [grep: OPEN AND CLOSED LOOPS IN EVERY NEW VIDEO]; 5 (ChatGPT) PUBLIC the same day, `ViJ5ur7OY6w`, read 2027-01-06
  [grep: ANIME EPISODE 5 IS PUBLIC ON YOUTUBE]; 6 (CapCut), `9OHsZrOUotc`,
  PUBLIC since 2027-01-01, read 01-08 [grep: THE CAPCUT SHORT IS SCHEDULED];
  8 (Canva), `lK9RPR-LHGE`, SCHEDULED the same way for 2027-01-03 15:00 UTC, read 01-10 [grep: THE CANVA SHORT IS SCHEDULED];
  each ends on the next. CHANNEL READ the same day: search carries it, the
  Play link is not reached [grep: THE CHANNEL CHECK, SEARCH WORKS AND THE LINK IS NOT REACHED]. THE LONG 16:9 MIA VIDEO
  (six free trials, 0 credits), `TTWW1MIhsHQ`, PRIVATE since 2026-12-29 at the owner's word ("really bad")
  [grep: THE FIRST LONG VIDEO IS PRIVATE]; the new one, "The Wooden
  Horse" (58 s, Amazon Prime), MADE whole 2026-12-29 at the owner's "just do it now", 66.50 credits,
  PUBLIC the same day with the AI disclosure, `k-BP3LAiTj8`, bar by 2027-01-26: 100 views, half watched, 3 link
  taps [grep: THE WOODEN HORSE IS PUBLIC]. THE GERMAN
  YOUTUBE PREMIUM SHORT "Diesmal nicht" MADE 2026-12-24 from episode 3's clips, 0 Higgsfield, a draft on
  the review page; "Not yet, maybe later" (owner, the same day), so do not ask [grep: THE GERMAN YOUTUBE PREMIUM SHORT IS MADE].
  TWO CHRISTMAS SHORTS on the Amazon Prime trial MADE 2026-12-24 [grep: TWO CHRISTMAS SHORTS ARE MADE]: the couple,
  the owner's one exception to Mia only (15.5 credits), PUBLIC on YouTube since 2026-12-26 15:00 UTC with the AI
  disclosure, `vFw4WrX3MjE`, 55 at 48 hours against a bar of 66 [grep: THE COUPLE IS SCHEDULED ON YOUTUBE];
  Mia (0) PUBLIC with the AI disclosure since 2026-12-24, `aFu6R84aVO8`, 11 views at 48 hours against the couple's 55; Mia's Chess.com went 17 to 269 in search, so the service decides and titles stay
  as they are until a video is 7 days old [grep: TITLES STAY, AND CHESS.COM TOOK OFF].
  At the same age Mia gets about a quarter of the older Shorts on the same service; a how-to
  goes in Howto & Style, not Film & Animation [grep: MIA AGAINST THE OLDER SHORTS AT THE SAME AGE]. DECEMBER'S 400 HIGGSFIELD CREDITS ARE SPENT,
  579.45 over all chats; the plan renews 2027-01-14 and wipes the leftover
  [grep: HIGGSFIELD RENEWS ON 14 JANUARY AND THE LEFTOVER IS WIPED]. At the owner's yes (up to 210) 182 were spent
  2026-12-30, 238.55 left: EPISODES 10 TO 14 (ElevenLabs, LinkedIn, Apple TV, Claude, Crunchyroll) and five spare
  stories without a service, MADE, not posted; a yes each, in that order, from about 5 January
  [grep: FIVE MORE MIA SHORTS AND FIVE SPARE STORIES ARE MADE].
- THE FOUNDER VIDEO, planned 2026-12-17, not made: 3 minutes on YouTube for people
  with the problem, the owner's reason as text on screen, a vidIQ narrator for the
  tips, the first minute tested on Instagram first; plan in `tools/reels/README.md`
  [grep: THE FOUNDER VIDEO IS PLANNED].
- THE TRIMIO JOURNAL (`store-assets/social/trimio-journal/`, ChatGPT's brief V3):
  the pilot, posts S01 and S02 and carousel C01, made 2026-12-14 for 6.25
  Higgsfield credits, Nano Banana 3 the default at 0.75 an image. C01 is LIVE
  on Instagram as a carousel since 2026-12-15 (`Dg9OA8bAPPE`, no AI label: the
  API has none for images) [grep: C01 IS ON INSTAGRAM]; S02 (the re-shot trap) is LIVE on Instagram since 2026-12-15 09:50Z
  (`Dg9vumNm6VX`) [grep: S02 IS ON INSTAGRAM]. The C01
  reel recut (no counter, brand colours) waits too; S01 not before 2026-12-22
  [grep: THE JOURNAL PILOT]. From S01 on
  the Journal wears Trimio's palette [grep: THE JOURNAL WEARS TRIMIO'S COLOURS].
- INSTAGRAM CLEANUP is the owner's call, advised 2026-11-18: seven posts with
  invented UI and two avatar testimonials (`Deb0LEtgvBV`, `DetTd7Nj70M`) were
  still live. Do not nag.
- SCHEDULED TASKS: none live. `trig_01UnCeR8VS6EXyKRXZhF5g3r`, the one-off check-in
  for The Tap, was switched off (not deleted) 2026-12-17 when the owner moved to a
  new chat; the new chat read the status instead [grep: A ONE-OFF CHECK-IN FOR THE TAP]. `trig_01Mmpqc5cXXyUmtsxZm6tkmp` (the German
  Instagram post) fired once and ended, `run_once_fired`. The Part 2 and Part 3 posts
  (`trig_01GQy8Cut5TJYTWJ4LMZYscZ`, `trig_01BjGYp1RZ22eLJYRzwfHDSW`) are
  disabled, the 22 Nov reminder fired and ended.
- PRIVACY POLICY additions made 2026-11-28 in `76d4ed93` at the owner's yes
  (name, language, Google id, referrals, IPs; the win-back email with its
  basis and the right to object; Expo; Frankfurter; dated 28 November), the
  website copy live with the Railway deploy, the app copy on phones since the
  11:21Z publish. Sentry "United States" and export "regardless of tier" were left on
  purpose [grep: TWO OF THE FIVE WERE NOT ISSUES]. Done: RevenueCat erasure 2026-11-23, one refresh
  token per session 2026-11-24 (rolling the backend back signs people out once).
- OWNER'S DASHBOARD ITEMS, open: a leftover Railway environment named JWT_SECRET fails on every
  push, never deleted before the database is found [grep: DO NOT DELETE THE JWT_SECRET ENVIRONMENT];
  which Dockerfile Railway builds and its
  `/health` healthcheck; a backup restore test (steps in
  `docs/backup-restore-test.md`, the owner wants help); PostHog "Discard client IP
  data"; (2FA IS ON everywhere, owner's report 2026-11-29: Expo, ChatGPT,
  cron-job.org, RevenueCat, and the Google or email account behind Codemagic
  and Claude, which have no switch of their own
  [grep: NEITHER HAS A TWO FACTOR SWITCH]); disconnecting the personal YouTube channel from vidIQ; the
  keystore move to `$HOME\trimio-keys` (unconfirmed).
- READ DATES: OVERDUE and owed by the owner (never read, as of 2026-12-10):
  Search Console guide impressions, at least 100 a week by the end of November;
  store listing conversion around 2026-12-08. Ahead: by 2026-12-13 one
  reel at 500+ views or one share or save, and 5+ link taps in 30 days; one
  Play install tagged `youtube` / `channel` by 2026-12-15; reverse trial, at
  least 1 in 15 started trials paid, read 30 days after signups
  (`/api/admin/funnel`).
- DATES THAT TURN THINGS RED: from 2027-03-05 the checked catalogue prices
  start going quiet; on 2027-04-12 the five published guides fail
  `cancel-guide-pages.test.js` ON PURPOSE (re-check or unpublish, never freeze
  the clock); from 2027-06-28 `site-articles.test.js` does the same for the comparison pages.

## Do not undo

Rules from the history that still hold, each a past mistake or a decision.
One line each; the grep phrase finds the full reasoning in `docs/history.md`.
A rule a test can enforce lives in a test, not here (pstack's no-prose): see
`__tests__/do-not-undo-guards.test.js`, whose failures name the grep phrase.

### Working
- Claude Code usage is the owner's weekly budget: one version, one task per
  session, no unasked passes; the levers are in `trimio-lean`. [grep: THE WEEKLY BUDGET]
- grilling, code-review, security-review and dataviz load without asking when
  their table trigger fires; the reply says which and why. [grep: FOUR SKILLS ARE USED, NOT OFFERED]
- Before telling the owner something is ok, fine or plausible, rethink it once
  and say if the answer changed (owner, 2026-12-18). [grep: RETHINK BEFORE SAYING OK]
- Finished work lands with `bash tools/land.sh`, never by hand: it rebases before it pushes and stops at the
  first failure, so two chats need no force push. [grep: TWO CHATS, ONE HISTORY FILE]

### Release and over the air

- Codemagic builds master, always; a runtimeVersion change reaches master right
  after the last publish for the older builds, then the build. [grep: BUILDS COME FROM MASTER, ALWAYS]
- A publish is confirmed by a screenshot of the Build Info panel or its shared
  text, never a paraphrase: new Update ID, later time. [grep: A REPORTED VALUE IS NOT A READ VALUE]
- The channel and the phone are two checks: `eas channel:view production`,
  then the panel. [grep: A PUBLISH CAN BE LIVE ON THE SERVER AND NOT ON THE PHONE]
- `eas update` uploads the working tree: the owner pulls and compares
  `git rev-parse` first; the publish time pins the baseline. [grep: PULLING FIRST IS PART OF THE PROCEDURE]
- Master ahead of the baseline is usually docs: check what the gap holds before
  asking for a publish. [grep: check WHAT the gap contains]
- `needs_native_build.py <last published commit>` before a publish, bare before
  a build. [grep: PASS IT THE RIGHT BASELINE]
- A change to the first session (onboarding, sign up, the first dashboard) reaches new
  installs only in a native build; an update applies from their second launch. [grep: A FRESH INSTALL OPENS THE BUNDLE BAKED INTO ITS BUILD]
- After an OTA, a build 40 phone still says Native build 40 and 1.0.3; that is
  correct. [grep: THE BUILD INFO PANEL READ THE WRONG BUILD NUMBER]
- No `Updates.reloadAsync` anywhere until expo-asset 12: it crashed a phone
  with SIGBUS. [grep: A SIGBUS IN FREETYPE]
- The Build Info field labels stay English. [grep: THE BUILD INFO FIELD LABELS STAY ENGLISH ON PURPOSE]
- Raise `FREE_SUBSCRIPTION_LIMIT` only after a publish lands; lower it any time.
  It stays 5 until the owner says. [grep: IT STAYS AT 5 FOR NOW]
- Reminders are scheduled from useQuery `onSuccess`, which react-query v5
  removes: move it before upgrading. [grep: was REMOVED from useQuery in v5]
- The ask-first list is also a hook; change both together. [grep: THE ASK-FIRST LIST IS A HOOK NOW]
- Every publish people can see adds a What's new entry at the top of
  `ANNOUNCEMENTS`. [grep: EVERY UPDATE IS ANNOUNCED, the owner]

### The money path

- `PRODUCT_IDS` keep Play's base plan suffix and the tier match stays
  `.includes()`. [grep: DO NOT "TIDY" EITHER OF THOSE TO THE BARE ID]
- `fetchPremiumEntitlementFromRevenueCat` throws on a non-ok answer, so an
  outage never cancels a customer. [grep: THROWS on a non-ok response]
- verify-premium never trusts the posted `isPremium`; it answers 503 without
  the key. [grep: THE FAIL-OPEN ON ENTITLEMENT IS CLOSED]
- Every RevenueCat event, purchases included, is settled by asking RevenueCat, never by its
  name, order or `cancel_reason`; `syncPremiumFromRevenueCat` alone writes `is_paid`.
  [grep: THE FIX DOES NOT BRANCH ON] [grep: EVERY REVENUECAT EVENT IS A PROMPT TO ASK]
- SUBSCRIPTION_PAUSED falls through on purpose. [grep: IS SETTLED AND THE FALL-THROUGH IS CORRECT]
- A failed restore lookup never posts false to the server. [grep: THE ERROR PATH IS THE ONLY ONE THAT DOES NOT SYNC]
- Only the purchase screen names a price, and only Play's own string
  (loading, real, unavailable). [grep: THE PURCHASE SCREEN SHOWED HARDCODED USD]
- The price and the reverse trial are decided; reopen them only with funnel
  numbers, never a reel or a simulated panel. [grep: THE OWNER RAISED IT, 2026-11-07]
- The number 14 lives in five places; change them together. [grep: THE NUMBER 14 NOW LIVES IN FIVE PLACES]
- A refund in RevenueCat must revoke access, or nothing reaches the handler. [grep: a process rule for whoever issues refunds]

### Backend and data

- `settings.update` and `notifications.updatePreferences` are partial: send
  only the fields being edited, never resend a neighbour. [grep: IS A PARTIAL UPDATE, and every caller must send ONLY]
- Which day: `parseApiDate` and `daysUntil`, never `new Date()` on an API date.
  The remaining 86400000 uses are durations. [grep: DO NOT GO HUNTING FOR]
- An update resubmitting the stored date keeps `billing_anchor_day`. [grep: THE FIX COMPARES THE CALENDAR DAY]
- A date is valid only if day, month and year read back unchanged; `isNaN`
  accepts 31 February. [grep: A BILLING DATE THE CALENDAR DOES NOT HAVE WAS ACCEPTED]
- `isPhantomOccurrence` and the anchor clamp stay as they are. [grep: TO CHASE THAT CASE]
- A row shows its own currency; totals convert in the app; the server holds no
  rates. A missing rate is not 1. [grep: A ROW SHOWS ITS OWN CURRENCY AND IS NEVER CONVERTED]
  Every total converts each row once (dashboard, Stats, calendar, weekly chart,
  tips); the export and Cancelled show one total per currency on purpose.
  [grep: THE CURRENCY GAP WAS ALREADY CLOSED]
- A schema is built by running the real initDB, and a CREATE comes before
  anything touching its table. [grep: COULD NOT BUILD AN EMPTY DATABASE]
- Count and insert run in one transaction under the per user lock, every
  statement through the checked out client. [grep: withSubscriptionLimitLock]
- A create refusal other than the free limit is 409, never 403. [grep: THE ACCOUNT CEILING WEDGED THE OFFLINE QUEUE]
- `'Email already registered'` and machine codes stay English. [grep: STAYS ENGLISH ON PURPOSE]
- The login error stays generic; Google sign in stays app only. [grep: Do not "fix" this in server.js]
- `JWT_SECRET` is required with no fallback. [grep: IT IS NOW REQUIRED UNCONDITIONALLY]
- `tokenLimiter` is loose on purpose (CGNAT); login does not validate the
  password rules. [grep: THE ONE THAT COULD HAVE BROKEN THE APP]
- `secretMatches` refuses when the secret is unset. [grep: single most dangerous line in the change]
- Guess limits claim a number in the database before comparing. [grep: GUESS LIMITS DID NOT HOLD FOR A BURST]
- The unsubscribe GET only shows a button. [grep: OPENING THE UNSUBSCRIBE LINK UNSUBSCRIBED YOU]
- Rate limits key IPv6 on the /64. [grep: EVERY RATE LIMIT COUNTED EACH IPv6 ADDRESS ALONE]
- Rate limits key on X-Real-IP, not req.ip (Railway puts two hops in front);
  `trust proxy` changes only from `/api/admin/proxy-probe`. [grep: RATE LIMITS NOW KEY ON X-REAL-IP]
- Sentry gets no body, query, user, IP or breadcrumbs; never pass an email or
  user id. [grep: decides what leaves]
- `DATABASE_CA_CERT` stays unset, and the private database address is not
  retried without checking the projects first. [grep: DO NOT TRY THE PRIVATE ADDRESS AGAIN]
- Never rotate `CRON_SECRET` to get past a 401. [grep: Do NOT rotate CRON_SECRET]
- The funnel leaves out Play's pre-launch robots (`@cloudtestlabaccounts.com`);
  readings before 2026-12-05 are not comparable. [grep: GOOGLE'S PRE-LAUNCH ROBOTS WERE COUNTED AS SIGNUPS]
- Audit npm with the lockfile; a root Dependabot PR is never merged from the
  button; overrides stay inside the major. [grep: NEVER MERGED FROM GITHUB'S BUTTON]

### The app's code

- An exported signature change: grep the whole repo, tests included.
  `buildTips` takes no new parameter. [grep: WITHOUT REPEATING ITS OWN CRASH]
- Screens gate on `isLoadingError`, not `isError`. [grep: SCREENS GATE ON]
- Every list fetch goes through `lib/subscription-list.ts`. [grep: EVERY LIST FETCH GOES THROUGH]
- `subscriptions.list` returns paused rows on purpose; anything planned (reminders,
  calendar, charts, tips) reads `livePlanned`, including a new screen the test's
  file list does not name. [grep: PAUSED ROWS GENERATED PLANNED ACTIVITY ON THE PHONE]
- AsyncStorage loads lazily inside a try. [grep: is LOADED LAZILY inside a try]
- Hermes: no Unicode property escapes, no `TextEncoder`. [grep: a Unicode property escape Hermes cannot parse]
- Brand marks come from the generator, never hand edited or drawn; the app
  mark is never redrawn. [grep: DO NOT HAND EDIT THE DATA FILE]
- A template price is prefilled only in the currency it is saved in. [grep: A TEMPLATE PRICE IS ONLY PREFILLED]
- A price gets a `verified` date only from two sources checked that day. [grep: PRICE VERIFICATION IS POSSIBLE FROM A SANDBOX]
- A number in marketing copy is counted by listing, never by grepping a field:
  36 guides, "over 30". [grep: THE GUIDE COUNT WAS 41 IN THIS FILE AND IT IS 36]
- "Your data never leaves your phone" is false. [grep: IS FALSE AND MUST NEVER BE WRITTEN]
- The parser takes no bare Monat or Jahr. [grep: ARE DELIBERATELY NOT IN THE FIX]
- A fixture you wrote is reported as your test input, never as the user's data. [grep: a fixture you wrote is not evidence about the user's data]
- A shared `textTransform` breaks on a sentence. [grep: a text transform is a layout decision applied to language]
- A test whose answer depends on today freezes the clock at file scope. [grep: A TEST WRITTEN AGAINST "TODAY" EXPIRES]
- Locale parity compares the `{{...}}` tokens, not only the keys. [grep: LOCALE PARITY NEEDS TWO CHECKS, NOT ONE]
- The category palette's declaration order is load bearing. [grep: THE DECLARATION ORDER IS PART OF]
- Nothing puts text on or in `primary`; a RefreshControl sets
  `progressBackgroundColor`. [grep: No screen now puts text on or]
- Montserrat through `type`; a bare fontWeight is Roboto. [grep: a fontWeight with no family]
- Apricot `#FFB56B` is only the button to press, app and site; coral is the one alarm,
  used rarely; no amber (owner, 2026-12-30). [grep: APRICOT IS THE BUTTON, CORAL IS THE ALARM]
- The launch ground follows the build: grey from build 42, cream on 40 and 41,
  chosen by `nativeBuild()`. [grep: THE GROUND FOLLOWS THE BUILD]
- While runtimeVersion is shared with older builds, a native module is loaded
  with `requireOptionalNativeModule`. [grep: A MODULE OLDER BUILDS LACK IS LOADED OPTIONALLY]
- `.gitignore`'s android/ and ios/ stay anchored to the root, or a local module's
  native code is silently left out. [grep: THE IGNORES ARE ANCHORED TO THE ROOT]
- A completeness claim ("every screen", "nothing else") is checked by a scan. [grep: a completeness claim is the single most dangerous kind of entry]
- From an owner's mock, keep every part no measured rule forbids; taste is
  theirs. [grep: TASTE IS THE OWNER'S]

### Accounts, dashboards and the repository

- Never delete the "Trimio Web" OAuth client; never press "Actualizar clave". [grep: NEVER DELETE "Trimio Web"]
- The upload key is Expo's keystore, so Expo's 2FA matters most. [grep: THE UPLOAD KEY IS EXPO'S KEYSTORE]
- Play Integrity off and billing unlinked, on purpose. [grep: PLAY INTEGRITY API IS OFF ON PURPOSE]
- Never a second `v=spf1` record. [grep: Never create a second]
- Brevo only delivers mail: no templates there, no third party access. [grep: DO NOT HAND BREVO ACCESS TO A THIRD PARTY]
- Count accounts in the database, installs in Play Console and PostHog; never
  trust Brevo's zero or an ad platform's own figure. [grep: A NUMBER AN AD PLATFORM REPORTS ABOUT ITSELF IS NOT AN INSTALL]
- A missing PostHog event is probably unflushed. [grep: A MISSING POSTHOG EVENT IS PROBABLY JUST UNFLUSHED]
- Rotating the database password: psql first, then the variables. [grep: THE RAILWAY PASSWORD STEP HAS ONE TRAP]
- The repository is public on purpose; do not raise it. [grep: THE REPOSITORY IS PUBLIC ON PURPOSE]
- The name stays Trimio; the trademark waits for the first customer. [grep: THE NAME STAYS TRIMIO]
- `tools/build-landing.py` is the only editor of the landing pages. [grep: is the only thing]
- The English legal `SECTIONS` arrays keep their shape; German comes from
  `backend/legal-de.json`. [grep: MUST KEEP ITS SHAPE]

### Posts and marketing

- Content is about the customer's problem, mostly; the app is the last beat,
  never the subject. [grep: THE CUSTOMER'S PROBLEM IS THE SUBJECT]
- Every post and reel is judged as its director, content creator and art director
  before it is shown: objects that work, no leftovers, on brand. [grep: DIRECTED BEFORE IT IS SHOWN]
- Reels made for Instagram go to Instagram only; YouTube gets only the anime
  series, from its own chat (owner, 2026-12-21). [grep: YOUTUBE IS THE ANIME CHAT'S, INSTAGRAM IS OURS]
- Renewal Committee episodes go to Instagram only: the format does not work
  on YouTube (owner, 2026-12-17). [grep: THE COMMITTEE FORMAT IS INSTAGRAM ONLY]
- The anime series (Mia, the style of the 2026-12-21 pilot) goes to YouTube only,
  to bring people to the app (owner, 2026-12-21). [grep: THE ANIME SERIES IS YOUTUBE ONLY]
- A private YouTube upload is the owner's choice, not a step waiting on them:
  never list it as an owner's item. [grep: WHAT IS NOT PUBLIC IS NOT PUBLIC ON PURPOSE]
- Every video script follows the story loop (stakes, question, head fake, re-hook,
  payoff) and passes `story_loop.py`. [grep: THE STORY LOOP IS THE RULE FOR EVERY VIDEO]
- New videos keep a question open to the end: open the next before closing the last, the app
  in the middle, the next video in the last 2 seconds (owner, 2026-12-30). [grep: OPEN AND CLOSED LOOPS IN EVERY NEW VIDEO]
- Every video and reel has music or audio, checked with `has_audio.py`; made in
  code when there is no track. [grep: EVERY VIDEO AND POST HAS MUSIC OR AUDIO]
  Still posts and carousels need none (owner, 2026-12-15). [grep: MUSIC IS FOR REELS]
- The music is free to use: ours, made in code, or a track with a written
  commercial licence. [grep: THE MUSIC MUST BE FREE TO USE]
- Higgsfield at the highest quality, then the fewest credits and tokens; quote
  first, premium only for the shot a video stands on. [grep: HIGGSFIELD AT THE HIGHEST QUALITY]
  The best AND the cheapest: Muse Video 2.0 (1 credit a second) is the default
  clip model (owner, 2026-12-21). [grep: MUSE VIDEO 2.0 IS THE DEFAULT]
  Once Higgsfield is no longer available: the repo Anil-matcha/Open-Generative-AI (owner,
  2026-12-30); the app is free, its cloud models are not. [grep: AFTER HIGGSFIELD, THE OPEN GENERATIVE AI REPO]
- No TikTok: do not recommend or plan for it unless the owner raises it.
  [grep: NO TIKTOK, the owner]
- Generated video never shows the app, a screen or a wordmark; real
  screenshots in, the model never invents the screen. [grep: GENERATED VIDEO MUST NEVER TOUCH THE UI]
- No avatar posing as a customer. [grep: UCPD]
- Never post to the owner's personal YouTube channel. [grep: NEVER POST TRIMIO THERE]
- The vidIQ sign in link dies in minutes: make it when the owner is ready,
  send it as a code block. [grep: EXPIRES WITHIN MINUTES]
- Videos go to the owner on a page, each with a Download button, never as a
  bare MP4. [grep: THE OWNER CANNOT PLAY AN MP4 SENT AS A FILE]
- The English and German taglines differ on purpose. [grep: THEY DO NOT BACK TRANSLATE INTO]
- Store titles stay; one variable at a time. [grep: BOTH TITLES ARE DELIBERATELY UNCHANGED]
- Linktree stays in the bio. [grep: LINKTREE STAYS]
- The "17 users" line is not re-added unasked. [grep: THE 17 USERS HONESTY BLOCK IS GONE]
- iOS is decided (owner, 2026-12-05): SDK upgrade first, TestFlight to the people
  who asked, then the App Store; posts stay Android only until then. [grep: THE OWNER DECIDED TO BUILD FOR IPHONE]

### Verifying from a sandbox

- A sandbox can install, typecheck, run jest, render the app in Chromium and
  boot the real backend on PostgreSQL. [grep: A SANDBOX CAN NOW INSTALL, TYPECHECK, RUN JEST AND SEE THE APP]
- The clone may be shallow: check `git rev-parse --is-shallow-repository` and
  unshallow before trusting any ancestry answer. [grep: THE SANDBOX CLONE IS SHALLOW]
- The web preview's traps (Switch, Alert, RefreshControl, prices). [grep: WEB PREVIEW TRAP]
