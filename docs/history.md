# Trimio history

The dated record behind `CLAUDE.md`, moved here word for word from its "Where
things stand" section on 2026-11-23, so that `CLAUDE.md` stays small enough to
read at the start of every session (it had reached 505 KB, about 126,000
tokens, re-read after every compaction too).

How to use it:

- Grep it for the entry you need, never read it whole.
- Where an entry here and `CLAUDE.md` disagree, `CLAUDE.md` is current. Entries
  here also correct each other: a later "SUPERSEDED" or "THIS ENTRY USED TO
  SAY" wins over the text it corrects.
- Entries sit roughly by topic, in the order they were written into that
  section, not strictly by date.
- A new dated entry goes at the END of this file, a few lines, with its date.
  If it creates a rule that must keep holding, add one line to "Do not undo" in
  `CLAUDE.md` with a phrase from the entry to grep. `__tests__/claude-md-size.test.js`
  fails if that phrase is not in this file.
- The first line below is the old section's own instruction to "update this
  section"; it now means `CLAUDE.md`'s "Current state" instead.

## Where things stand (marketing push)

Update this section as things move, so a fresh session picks up where the
last one left off without needing a recap typed out.

- A 90 day growth plan exists as a published artifact (solo operator,
  zero to modest budget, sequenced ASO, referral, content, then a small
  paid track). Ask the owner for the link if it's needed again, or check
  `Artifact` with `action: "list"`.
- Done: store listing rewrite, German locale note, referral nudges
  (savings toast + dashboard banner), Codemagic build fix, backend
  connection pool fix, privacy policy PostHog disclosure. All shipped, in
  production, confirmed via an `eas update` the owner ran plus Railway
  auto-deploys.
- REBRAND LIVE (2026-09): version 1.0.2, versionCode 38, approved by
  Google and published. It carries the ink navy palette across the app,
  the splash and notification tint, the error states for calendar,
  subscription details and notification settings, and the RECEIPT icon,
  which is the mark live on phones right now. No `eas update` was run for
  it and none is needed.
- MARK, and how it is reproduced: `tools/trace-mark.py` lifts the two
  shapes out of the approved artwork as soft alpha masks
  (`tools/mark-chevron.png`, `tools/mark-triangle.png`) and records their
  proportions in `tools/mark.json`. Every generator scales and tints
  those masks. NOTHING redraws the outline: two earlier attempts did,
  from measurements and then from a simplified polygon, and both drifted
  into an inverted Pac-Man. The generated icon now matches the artwork to
  3.9/255 mean per channel across its interior.
- Three details of the artwork that are easy to miss and were each worth
  a visible error: the mark is NOT centred in the tile, it sits +2.20%
  right and -1.29% high (fixing that alone took the difference from 24.1
  to 3.9); the field is a diagonal far deeper than the UI's Ink Navy,
  running #051E2F top left to #00101E bottom left; and the triangle
  carries a vertical ramp, #4FEEC3 down to #24D2A4. The chevron is flat
  warm white.
- Shapes are separated during extraction by GREENNESS, not colour
  distance. A half covered white edge over navy is a mid grey which sits
  nearer mint than paper, so distance leaks the whole chevron outline
  into the triangle mask.
- 1.0.3 / versionCode 40 IS LIVE in the Play Store, with an `eas update`
  on top of it (2026-09-05). 39 carried the chevron and the buildTips
  crash; 40 is the same build with the crash fixed. A versionCode can
  only ever be uploaded to Play once, which is why 39 was not reused.
- PUBLISHED THROUGH ef7a2853 (2026-09-12). Earlier runs went out through
  0163d23 and then cc285cd. Backend changes ride the Railway auto-deploys.
- EVERYTHING IS PUBLISHED AGAIN, through 8c002028 (2026-09-17), and the Railway
  deploy for the same range is green. The owner ran `tools/typecheck.py` on their
  machine first and it came back clean, which matters because three screens
  changed and no sandbox can run it.
  That publish finally shipped `df2db7a5`, the fourteen localised screen headers,
  which had been sitting unpublished since BEFORE the 2026-09-17 session started.
  It was only caught by checking whether it was an ancestor of the stated
  baseline rather than trusting the note that said everything was published.
  THE LESSON: `git merge-base --is-ancestor <commit> <publish baseline>` is how
  you find out, and "everything is published" in this file is a claim to verify,
  not a fact to rely on.
- PUBLISHED THROUGH bd6d683f AND CONFIRMED ON A REAL DEVICE (2026-09-18). The
  owner ran `tools/typecheck.py` on their machine first and it came back clean,
  which matters because seven JS files changed and no sandbox can run it.
  The evidence is read off the Build Info panel, not inferred from a publish that
  exited zero: `Embedded launch (no OTA applied): false`, `Update ID:
  01a0b41b-04ce-7439-8dd9-4a6a36d15b07`, `Update published:
  2026-09-18T10:41:04.718Z`, against `Native build: 40`, `Channel: production`
  and `Runtime version: 1.0.1`. That pairing is the frozen runtimeVersion proving
  itself once more: a build carrying 1.0.1 asked for updates tagged 1.0.1 and got
  one.
  MASTER IS AT 889b5c22, ONE COMMIT AHEAD OF THAT BASELINE, and it does not
  matter: 889b5c22 touches CLAUDE.md alone, and documentation never enters a JS
  bundle. bd6d683f is the last commit carrying anything a phone runs. Do not
  "fix" the gap with another publish.
  Verified OTA-safe before pushing any of it: zero files touched under android/,
  assets/, app.json, package.json or eas.json, so runtimeVersion correctly stayed
  1.0.1. The frontend files that went out were `lib/api.ts`, `lib/auth-store.ts`,
  `lib/query-client.ts`, `lib/parse-subscription.ts`, `app/_layout.tsx`,
  `app/(tabs)/subscriptions.tsx` and both locale files.
- PUBLISHED THROUGH 81b709ba (2026-09-18, second publish of the day). The owner
  ran `tools/typecheck.py` clean and the full jest suite green first: 20 suites,
  231 tests. Verified OTA-safe across the widest range, `bd6d683f..HEAD`: zero
  files touched under android/, assets/, app.json, package.json or eas.json, so
  runtimeVersion correctly stayed 1.0.1 and no native build was needed.
  NOT YET CONFIRMED ON A DEVICE. The publish exited zero and that is ALL that is
  known so far. This file's own rule applies: read `Embedded launch (no OTA
  applied): false` and a real `Update ID` off the Build Info panel before calling
  it landed. Fill that in when it is read, or delete this sentence and say it was
  never checked. Do not quietly upgrade "published" into "confirmed".
  THE LAST COMMIT CARRYING ANYTHING A PHONE RUNS IS 43e0df2f. `dba47863` and
  `81b709ba` are a test file and CLAUDE.md, which never enter a JS bundle, so a
  future session finding master ahead of the publish baseline should check WHAT
  the gap contains before publishing again. This is the same shape as the
  889b5c22 note above and it keeps recurring because the fix for a documentation
  commit looks identical to the fix for a missed screen.
- PUBLISHED THROUGH 39a58081 (2026-09-18, third publish of the day), which
  supersedes the baseline above. It carried exactly ONE client file,
  `lib/language-store.ts`, the skip-when-preferences-unloaded fix. Everything
  else in `81b709ba..39a58081` is backend, tests and this document. Native
  check across that range: zero files under android/, assets/, app.json,
  package.json or eas.json, so runtimeVersion stayed 1.0.1 and no build was
  needed. The backend half rides the same Railway deploy.
  THE OWNER CONFIRMED IT ON A DEVICE, and the specific values were not captured
  here. That is a weaker record than the bd6d683f entry above, which carries the
  Update ID and timestamp read off the panel, and the difference is worth being
  honest about: "the owner said yes" and "these are the numbers that were read"
  are not the same evidence. Next time, write the Update ID down.
- PUBLISHED THROUGH 189e6490 AND CONFIRMED ON A REAL DEVICE (2026-09-19), which
  supersedes every baseline above. The owner ran `tools/typecheck.py` clean and
  the jest suite green first. Read off the Build Info panel rather than inferred
  from a publish that exited zero: `Embedded launch (no OTA applied): false`,
  `Update ID: 01a0b959-30d8-7e66-882e-dd589fb2b232`, `Update published:
  2026-09-19T11:07:05.304Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`. That pairing is the frozen
  runtimeVersion working again: a build carrying 1.0.1 asked for updates tagged
  1.0.1 and got one.
  THE NUMBERS ARE WRITTEN DOWN THIS TIME, which the entry above says to do and
  the three publishes of 2026-09-18 did not.
  WHAT WENT OUT: `app/(tabs)/calendar.tsx`, `components/MonthCalendarGrid.tsx`
  and both locale files, so the even day cells and the next-up list. Native check
  across `39a58081..189e6490`: zero files under android/, assets/, app.json,
  package.json or eas.json, so runtimeVersion correctly stayed 1.0.1 and no build
  was needed.
  MASTER IS AT a090cd85, ONE COMMIT AHEAD OF THAT BASELINE, and it does not
  matter: a090cd85 untracks three compiled `.pyc` files, which never enter a JS
  bundle. 189e6490 is the last commit carrying anything a phone runs. This is now
  the third time the gap has looked like a missed publish and has not been one,
  so check WHAT the gap contains before reaching for another `eas update`.
- PUBLISHED THROUGH 09ffa716 AND CONFIRMED ON A REAL DEVICE (2026-09-20), which
  supersedes every baseline above. Read off the Build Info panel rather than
  inferred from a publish that exited zero: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a0bf83-5c05-76fd-9a5b-7fcc552a721e`, `Update published:
  2026-09-20T15:50:52.165Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  THE NUMBERS ARE WRITTEN DOWN, and the entry spent a few hours saying NOT YET
  CONFIRMED before they were read, which is the right order. A publish exiting
  zero means EAS accepted it and nothing more.
  WHAT WENT OUT, thirteen client files and the largest client range since the
  baseline: the calendar dot legend (`app/(tabs)/calendar.tsx`,
  `components/MonthCalendarGrid.tsx`), the category and cycle localisation
  (`app/(tabs)/analytics.tsx`, `app/(tabs)/subscriptions.tsx`,
  `lib/category-label.ts`, `lib/cycle-label.ts`), the password byte limit
  (`components/PasswordStrength.tsx`, `app/register.tsx`,
  `app/forgot-password.tsx`, `app/account-settings.tsx`), the API base URL guard
  (`lib/api.ts`) and both locale files.
  NATIVE CHECK ACROSS `189e6490..09ffa716`: zero files under android/, assets/,
  app.json, package.json or eas.json, so runtimeVersion correctly stayed 1.0.1
  and no build was needed. That is the frozen runtimeVersion doing its job for
  the sixth recorded time: a build carrying 1.0.1 asks for updates tagged 1.0.1.
  THE BACKEND HALF WAS ALREADY LIVE before this publish, via the Railway deploy
  on `c42c6216`, and the owner confirmed the Railway variables are set. What was
  NOT separately confirmed is that the deploy which made `JWT_SECRET` a hard
  startup requirement actually booted; "the variables are set" and "the service
  is running" are different claims and a sandbox can check neither.
  UNLIKE EVERY EARLIER PUBLISH IN THIS FILE, this one went out behind a GREEN CI
  RUN on the exact commit: run 340 on 09ffa716, with the typecheck on the pinned
  compiler, the full jest suite and lint all passing on a real runner. Before
  today the typecheck only ever ran on the owner's machine and the jest suite had
  never run in CI at all.

- PUBLISHED THROUGH cbcc9802 (2026-09-20, second publish of the day), which
  supersedes the baseline above.
  CONFIRMED ON A REAL DEVICE, read off the Build Info panel rather than inferred
  from a publish that exited zero: `Embedded launch (no OTA applied): false`,
  `Update ID: 01a0bf98-7859-79b5-bd10-02e49a783e9f`, `Update published:
  2026-09-20T16:13:55.673Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  THE UPDATE ID IS WHAT MAKES THIS A SECOND PUBLISH RATHER THAN THE FIRST ONE
  SEEN AGAIN, and it is the check worth copying, because two publishes on the
  same day otherwise look identical on that panel: the 09ffa716 update was
  `01a0bf83-...` at `15:50:52.165Z` and this one is `01a0bf98-...` at
  `16:13:55.673Z`. Different id, later timestamp, so the phone really did pick
  up the newer bundle. Reading only `Embedded launch: false` would have been
  satisfied by the OLDER update still being applied.
  THIS ENTRY SPENT ABOUT TWENTY MINUTES SAYING NOT YET CONFIRMED before those
  numbers existed, which is the order to keep. A publish exiting zero means EAS
  accepted it and nothing more.
  WHAT WENT OUT, exactly two client files: `app/(tabs)/calendar.tsx` and
  `lib/recurrence.ts`, so the phantom dot fix and nothing else. Verified with
  `git diff --name-only 09ffa716..cbcc9802` over app/, lib/, components/ and
  locales/ rather than assumed from the commit message.
  NATIVE CHECK ACROSS `09ffa716..cbcc9802`: zero files under android/, assets/,
  app.json, package.json or eas.json, so runtimeVersion correctly stayed 1.0.1
  and no build was needed. Seventh recorded time.
  NOTHING DEPLOYED WITH IT: zero backend files in that range, so Railway had
  nothing to redeploy and the running service is still the one from `c42c6216`.
  CI WAS GREEN ON THE EXACT PUBLISHED COMMIT, run 344 on cbcc9802, all ten steps
  including the typecheck on the pinned compiler. That is now the second publish
  in a row to go out behind a real CI run rather than a laptop.

- PUBLISHED THROUGH e76cc0f5 AND CONFIRMED ON A REAL DEVICE (2026-09-21), which
  supersedes every baseline above. Read off the Build Info panel rather than
  inferred from a publish that exited zero: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a0c237-2b2e-70a3-b279-e575abd0cbe1`, `Update published:
  2026-09-21T04:26:30.574Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than the 2026-09-20 update
  (`01a0bf98-...` at `16:13:55.673Z`), which is the check that distinguishes a
  new update from the previous one still being applied. Reading only
  `Embedded launch: false` proves an OTA landed, never WHICH one.
  WHAT WENT OUT, three client files: `app/upgrade.tsx` and both locale files.
  The purchase screen no longer names a price Google Play did not supply, and
  the three English strings in the premium comparison table are localised.
  NATIVE CHECK ACROSS `dc500210..e76cc0f5`: zero files under android/, assets/,
  app.json, package.json or eas.json, so runtimeVersion correctly stayed 1.0.1
  and no build was needed. Eighth recorded time.
  NOTHING DEPLOYED WITH IT: zero backend files, so Railway had nothing to
  redeploy and the running service is still the one from `c42c6216`.
  CI WAS GREEN ON THE EXACT PUBLISHED COMMIT, run 357 on e76cc0f5, with the
  typecheck on the pinned compiler, the full jest suite and lint all passing.
  MASTER IS AT `ee1cfb60`, ONE COMMIT AHEAD OF THIS BASELINE, and it does not
  matter: that commit touches CLAUDE.md alone. `e76cc0f5` is the last commit
  carrying anything a phone runs. This is the fifth time the gap has looked
  like a missed publish and has not been one, so check WHAT the gap contains
  before reaching for another `eas update`.

- PUBLISHED THROUGH 01e1a18e AND CONFIRMED ON A REAL DEVICE (2026-09-21, second
  publish of the day), which supersedes every baseline above. Read off the Build
  Info panel rather than inferred from a publish that exited zero: `Embedded
  launch (no OTA applied): false`, `Update ID:
  01a0c3f0-5f6c-78b9-ab99-79ee01b25208`, `Update published:
  2026-09-21T12:28:25.324Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than this morning's update
  (`01a0c237-...` at `04:26:30.574Z`), which is the check that distinguishes a
  new update from the previous one still being applied. Two publishes on the
  same day are otherwise identical on that panel.
  THE BASELINE IS `01e1a18e` AND NOT `d63c07ba`, WHICH THE TIMESTAMP CAUGHT.
  This entry first said d63c07ba because that was master when the owner
  reported publishing. The panel says the update was published at 12:28:25Z and
  d63c07ba was not pushed until 12:30:31Z, so the tree that went up was
  01e1a18e. It changes nothing about what a phone runs, since d63c07ba touches
  the trimio-release skill alone, but a baseline is a claim about WHICH COMMIT
  and it should be the right one. `eas update` uploads the working tree, so the
  publish timestamp bounds what can possibly have been in it: that is a free
  cross-check and worth doing every time.
  WHAT WENT OUT, exactly ONE client file: `app/(tabs)/subscriptions.tsx`, the
  ICS export fix and nothing else. Verified with
  `git diff --name-only e76cc0f5 01e1a18e` over app/, lib/, components/ and
  locales/ rather than assumed from the commit messages.
  MASTER IS NOW AHEAD OF THIS BASELINE BY DOCUMENTATION ONLY, `d63c07ba` and
  `89ad1ecf`, the release skill and this file. Seventh time that gap has looked
  like a missed publish and has not been one.
  NATIVE CHECK ACROSS `e76cc0f5..01e1a18e`: zero files under android/, assets/,
  app.json, package.json or eas.json, so runtimeVersion correctly stayed 1.0.1
  and no build was needed. Ninth recorded time. This one was decided by
  `needs_native_build.py` pointed at the publish baseline rather than by reading
  the diff by hand, which is the habit to keep.
  THE BACKEND HALF WENT LIVE SEPARATELY via the Railway deploys on `f952104e`,
  `3ab5bd10` and `01e1a18e`: the TRANSFER fix, the refund fix and the
  price_history indexes.
  CI WAS GREEN ON EVERY COMMIT IN THE RANGE, runs 366, 368, 370, 372 and 374,
  each on its own exact SHA with the typecheck on the pinned compiler, the full
  jest suite and lint.

- PUBLISHED THROUGH 251242e2 (2026-09-21, third publish of the day), which
  supersedes every baseline above.
  NOT YET CONFIRMED, and for this one that phrase carries TWO claims rather than
  the usual one. The owner reported the publish went through, which means EAS
  accepted the bundle and nothing more.
  CHECK ONE, the usual: `Embedded launch (no OTA applied): false` and an
  `Update ID` DIFFERENT from `01a0c3f0-5f6c-78b9-ab99-79ee01b25208`, which is
  the 12:28:25Z update. Same panel, same rule as every entry above.
  BOTH CHECKS ARE NOW SETTLED, 2026-09-22, read off PostHog's own event list
  rather than inferred: `cancel_guide_viewed` appears THREE times, alongside
  `app_opened` and `subscription_added`, all against one person. So the bundle
  landed AND the events reach PostHog, which is what check two was for. The
  publish itself is therefore confirmed, and the ads have the measurement they
  were waiting on.
  CHECK TWO, AND IT IS THE ONE THAT MATTERED HERE: that the new events actually
  REACH PostHog. This publish exists to measure an ad campaign, and a landed
  bundle whose events go nowhere is the worst possible outcome, because the
  money gets spent believing the data is arriving. `initAnalytics()` returns
  early if the key is absent and `track` is `client?.capture(...)`, so EVERY
  event is a SILENT NO-OP when the client is null. Nothing anywhere would say
  so.
  HOW TO CHECK IT: open the app after the update applies, then look at PostHog
  Activity or the live events view for `app_opened`. Then tap a subscription's
  cancel guide and look for `cancel_guide_viewed` with `matched: true`. Two taps
  and it is settled. Do this BEFORE the ads run, not after.
  WHAT WENT OUT, three client files: `app/_layout.tsx`, `app/cancel-guide.tsx`
  and `lib/cancellation-guides.ts`. The two new analytics events and the
  matchGuideKey extraction, nothing else.
  NATIVE CHECK ACROSS `01e1a18e..251242e2`: zero files under android/, assets/,
  app.json, package.json or eas.json, so runtimeVersion correctly stayed 1.0.1
  and no build was needed. Tenth recorded time, and decided by
  `needs_native_build.py 01e1a18e` rather than by reading the diff by hand.
  CI WAS GREEN ON THE EXACT COMMIT, run 380 on 251242e2, all ten steps with the
  typecheck on the pinned compiler, which mattered because three TypeScript
  files changed.
  VERIFY THE BASELINE AGAINST THE PUBLISH TIMESTAMP when the panel is read. That
  trick caught a one commit error earlier today: `eas update` uploads the
  working tree, so the publish time bounds what can possibly have been in it.

- PUBLISHED THROUGH ad525837 AND CONFIRMED ON A REAL DEVICE (2026-09-22), which
  supersedes every baseline above. Read off the Build Info panel rather than
  inferred from a publish that exited zero: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a0c92d-35a4-7276-853c-b3f5bc2df68b`, `Update published:
  2026-09-22T12:52:58.404Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than the 2026-09-21 update
  (`01a0c3f0-...` at `12:28:25.324Z`), which is the check that distinguishes a new
  update from the previous one still being applied. Reading only
  `Embedded launch: false` proves an OTA landed, never WHICH one.
  THE TIMESTAMP CROSS-CHECK WAS RUN AND IT HOLDS, which is the habit to keep
  rather than a formality. `eas update` uploads the WORKING TREE, so the publish
  time bounds what can possibly have been in it: the publish was 12:52:58Z,
  `ad525837` was committed 12:45:06Z so it COULD be in the bundle, and the next
  commit `52a305f2` was committed 12:54:56Z so it could NOT. The baseline is
  therefore ad525837 by measurement rather than by assumption. The same check
  caught a one commit error on 2026-09-21.
  `ad525837` TOUCHES CLAUDE.md ALONE, so the last commit carrying anything a
  phone runs is `76b738e7`. Eighth time that gap has looked like a missed publish
  and has not been one.
  WHAT WENT OUT, fourteen client files and the largest client range since the
  baseline. The per-row currency rule (`lib/currency-store.ts`, `app/insights.tsx`
  and four screens), the contrast tokens (`lib/theme.ts`), onboarding landing on
  `/register` instead of `/login` (`app/onboarding.tsx`), the cancellation
  lifecycle (`app/cancelled.tsx`, `app/(tabs)/subscriptions.tsx`,
  `app/(tabs)/profile.tsx`, `app/_layout.tsx`), the analytics flush fix
  (`lib/analytics.ts`) and both locale files.
  NATIVE CHECK ACROSS `251242e2..ad525837`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion correctly
  stayed 1.0.1 and no build was needed. Eleventh recorded time, decided by
  `needs_native_build.py 251242e2` rather than by reading the diff by hand.
  THE BACKEND HALF WENT LIVE SEPARATELY via the Railway deploy on `4e35d47b`, the
  cancellation migration: `subscriptions.cancelled_at` plus a partial index on
  `(user_id) WHERE cancelled_at IS NULL`. initDB runs at boot, so a green deploy
  proves the migration did not throw. THE COLUMN IS CONFIRMED PRESENT in the
  Railway database (owner, 2026-09-22), which is the separate claim a green
  deploy never establishes on its own.
  CI WAS GREEN ON EVERY COMMIT IN THE RANGE, runs 396, 398, 400, 403, 405 and 407,
  each on its own exact SHA with the typecheck on the pinned compiler, the full
  jest suite and lint. Three of those runs went red first: 395 and 401 and 402 on
  the typecheck, which is the CI typecheck earning its place twice in one day on
  errors no sandbox check could see.
  WHAT TO ACTUALLY LOOK AT ON THE DEVICE, beyond the panel, because this range is
  unusually visible: a subscription card should show its price in the currency it
  was ENTERED in rather than a conversion; Profile should carry a "Cancelled
  subscriptions" row; and the delete dialog should offer three buttons, with
  "I cancelled it" in the rightmost, prominent slot.

- PUBLISHED THROUGH eac1d7d3 AND CONFIRMED ON A REAL DEVICE (2026-09-22, second
  publish of the day), which supersedes every baseline above. Read off the Build
  Info panel rather than inferred from a publish that exited zero: `Embedded
  launch (no OTA applied): false`, `Update ID:
  01a0c9b4-b48e-78c5-9a84-9060faea3ce5`, `Update published:
  2026-09-22T15:20:58.254Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than this morning's update
  (`01a0c92d-...` at `12:52:58.404Z`), which is the check that distinguishes a
  new update from the previous one still being applied. Two publishes on the
  same day are otherwise identical on that panel.
  THE TIMESTAMP CROSS-CHECK PINNED THE BASELINE BY MEASUREMENT rather than by
  assumption, which is the habit to keep. The publish was 15:20:58Z,
  `eac1d7d3` was committed 14:44:45Z so it COULD be in the bundle, and the next
  commit `c3c7487b` was committed 15:22:26Z so it could NOT. `eas update`
  uploads the WORKING TREE, so the publish time bounds what can possibly have
  been in it. The same check caught a one commit error on 2026-09-21.
  `eac1d7d3` AND `b58a0856` CARRY NOTHING A PHONE RUNS, documentation and the
  landing page generator respectively, so the last commit carrying client files
  is `b198c794`. Ninth time that gap has looked like a missed publish and has
  not been one.
  WHAT WENT OUT, thirteen client files across two commits. The configurable free
  tier cap (`app/(tabs)/subscriptions.tsx`, `app/cancelled.tsx`,
  `app/upgrade.tsx` and both locale files), including the subscriptions meter
  that was a bare English JSX text node; and the design sweep, twelve touch
  targets and three font sizes (`components/CustomTabBar.tsx`,
  `components/MonthCalendarGrid.tsx`, `app/login.tsx`, `app/register.tsx`,
  `app/forgot-password.tsx`, `app/verify-email.tsx`, `app/onboarding.tsx`,
  `app/refer-a-friend.tsx`).
  NATIVE CHECK ACROSS `ad525837..eac1d7d3`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion
  correctly stayed 1.0.1 and no build was needed. Twelfth recorded time, decided
  by `needs_native_build.py ad525837` rather than by reading the diff by hand.
  THE BACKEND HALF WENT LIVE SEPARATELY via the Railway deploy on `42161a41`,
  `FREE_SUBSCRIPTION_LIMIT` and the limit carried on the 403. The landing page
  rebuild on `b58a0856` rides the same deploys.
  CI WAS GREEN ON EVERY COMMIT IN THE RANGE, runs 410, 414, 416 and 417, each on
  its own exact SHA with the typecheck on the pinned compiler, the full jest
  suite and lint. The typecheck mattered: eleven TypeScript files changed.
  `FREE_SUBSCRIPTION_LIMIT` IS NOW SAFE TO RAISE IN RAILWAY, which it was not
  before this update was confirmed. An older bundle draws its own 5 and blocks
  the add form locally, so raising it early makes the server's gate and the
  screen drawing the gate disagree, which is the failure the configurable limit
  entry below exists to prevent. That is what the confirmation above unblocks.
  LOWERING was always safe, since the client lets the attempt through and the
  403 is already handled. The rule generalises to every future raise: it reaches
  only phones carrying the new bundle, so raise after a publish lands and lower
  whenever.
  THE TAB BAR IS NOT VISIBLE ON EVERY SCREEN, which cost a round trip when the
  owner went looking for it. Help & Support, where the Build Info panel lives,
  is a Stack screen pushed OVER the tabs, so the row of icons is hidden there
  and the black strip underneath is ANDROID's navigation bar rather than
  Trimio's. The tab bar draws on the four tab routes only: Dashboard, Calendar,
  Stats and Settings. `subscriptions` is a fifth route carrying `href: null`,
  so it never draws a tab at all, which `components/CustomTabBar.tsx` reads
  off `tabBarItemStyle` rather than from a hardcoded route list.

- PUBLISHED THROUGH a6aad8fc (2026-09-22, third publish of the day), which
  supersedes every baseline above. The owner ran `tools/typecheck.py` and it came
  back clean, which mattered here because the one client file is TypeScript.
  CHECK ONE IS SETTLED, read off the Build Info panel rather than inferred from a
  publish that exited zero: `Embedded launch (no OTA applied): false`, `Update ID:
  01a0ca7d-15fa-7988-83d4-a2e7a1b6307e`, `Update published:
  2026-09-22T18:59:50.394Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than this afternoon's update
  (`01a0c9b4-...` at `15:20:58.254Z`), which is the check that distinguishes a
  new update from the previous one still being applied. Three publishes on the
  same day are otherwise identical on that panel.
  THE TIMESTAMP CROSS-CHECK PINNED THE BASELINE BY 48 SECONDS, which is the
  tightest margin this check has ever had to work with and exactly why it is
  worth running every time. The publish was 18:59:50.394Z, `a6aad8fc` was
  committed 18:52:44Z so it COULD be in the bundle, and the next commit
  `9d2caca5` was committed 19:00:38Z, FORTY-EIGHT SECONDS AFTER the publish, so
  it could NOT. `eas update` uploads the WORKING TREE, so the publish time bounds
  what can possibly have been in it. Without the timestamp the baseline would
  have been recorded as 9d2caca5 on the reasonable-looking grounds that it was
  master at the time.
  `9d2caca5` TOUCHES CLAUDE.md ALONE, so nothing a phone runs is missing either
  way. Eleventh time that gap has looked like a missed publish and has not been
  one.
  CHECK TWO IS STILL OPEN, AND IT IS THE ONE THAT MATTERS HERE: that the parser
  actually behaves differently. A parser fix has no visible effect until somebody
  exercises it, which puts it in the same class as an analytics change: landed
  and working are independent claims, and the panel can only ever settle the
  first. Paste the refurbed screenshot text again. BEFORE: name "Apple", price
  12.00. AFTER: no name, price 429.00, no cycle. Then paste any German receipt
  carrying `15,99 € pro Monat` and confirm the price AND the cycle both fill,
  since that is the case that was completely broken. Do not quietly upgrade
  "the bundle landed" into "the fix works".
  WHAT WENT OUT, exactly ONE client file: `lib/parse-subscription.ts`. Everything
  else in `eac1d7d3..a6aad8fc` is tests, this document, `video-rerecord-brief.md`
  and `cuts/short-lens-paste.json`, none of which enter a JS bundle. Verified
  with `git diff --name-only eac1d7d3..a6aad8fc` over app/, lib/, components/
  and locales/ rather than assumed from the commit messages.
  NATIVE CHECK ACROSS `eac1d7d3..a6aad8fc`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion correctly
  stayed 1.0.1 and no build was needed. Thirteenth recorded time, decided by
  `needs_native_build.py eac1d7d3` rather than by reading the diff by hand.
  NOTHING DEPLOYED WITH IT: zero backend files in that range, so Railway had
  nothing to redeploy and the running service is still the one from `42161a41`.
  CI WAS GREEN ON THE EXACT COMMIT, on `a6aad8fc`, with the typecheck on the
  pinned compiler, the full jest suite and lint.
  VERIFY THE BASELINE AGAINST THE PUBLISH TIMESTAMP when the panel is read.
  `a6aad8fc` was committed 18:52:44Z and pushed a few seconds later, so any
  publish after that could carry it and any publish before could not. `eas
  update` uploads the WORKING TREE, so the publish time bounds what can possibly
  have been in it. That check caught a one commit error on 2026-09-21.

- PUBLISHED THROUGH d50ffd9c (2026-09-23), which supersedes every baseline above.
  NOT YET CONFIRMED. The owner reported the publish went through, which means EAS
  accepted the bundle and nothing more.
  CHECK ONE, the usual: `Embedded launch (no OTA applied): false` and an
  `Update ID` DIFFERENT from `01a0ca7d-15fa-7988-83d4-a2e7a1b6307e`, which is the
  2026-09-22T18:59:50.394Z update.
  CHECK ONE WAS STILL OPEN ON 2026-09-25, AND THE REASON IS NOW KNOWN: the bundle
  is live on the channel and simply had not reached the device. `eas
  channel:view production` confirms the newest group on runtime 1.0.1 is this
  publish, so nothing is wrong with it. See the two separate checks entry below,
  and prefer the new Check for updates button over the two cold launches.
  CHECK TWO, AND IT IS THE ONE THAT MATTERS: that the NAME field now fills on a
  paste the catalogue does not recognise. This publish exists for exactly that,
  so the panel settles nothing on its own. Paste the refurbed text again: the
  price was already right before this update, and the name was blank. It should
  now carry the merchant, read off the first line of the paste.
  WHAT WENT OUT, exactly ONE client file: `lib/parse-subscription.ts`. Everything
  else in `a6aad8fc..d50ffd9c` is tests, this document and
  `store-listing-positioning-test.md`, none of which enter a JS bundle. Verified
  with `git diff --name-only a6aad8fc..d50ffd9c` over app/, lib/, components/ and
  locales/ rather than assumed from the commit messages.
  NATIVE CHECK ACROSS `a6aad8fc..d50ffd9c`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion correctly
  stayed 1.0.1 and no build was needed. Fourteenth recorded time, decided by
  `needs_native_build.py a6aad8fc`.
  NOTHING DEPLOYED WITH IT: zero backend files in that range, so Railway had
  nothing to redeploy and the running service is still the one from `42161a41`.
  CI WAS GREEN ON THE EXACT COMMIT, on `d50ffd9c`, with the typecheck on the
  pinned compiler, the full jest suite and lint.
  VERIFY THE BASELINE AGAINST THE PUBLISH TIMESTAMP when the panel is read.
  `d50ffd9c` was committed 2026-09-23T15:30:26Z and master has not moved since,
  so any publish after that carries it and there is no later commit to confuse it
  with. That is the easiest this cross-check will ever be; it pinned a baseline by
  48 seconds on 2026-09-22.

  I QUOTED A PRICE OF MY OWN INVENTION BACK AT THE OWNER FOR FOUR TURNS, and it
  is worth recording because it is a failure of exactly the discipline this file
  is made of. The refurbed example, `429,00 €` on an iPhone 13, was a FIXTURE I
  wrote from the owner's description. I then reported "BEFORE: name Apple, price
  12.00. AFTER: no name, price 429.00" as though it described their paste. It
  described my test input. The owner asked "why the 429 tho" and that is what
  exposed it.
  NOTHING IN THE CODE WAS WRONG BECAUSE OF IT, which is the only reason it stayed
  cheap: the fixture exercised the real defect and the fix is measured against the
  real module. What it cost was a diagnostic. "The price is right and only the
  name is missing" was the owner's information and it arrived four turns late,
  because I had been asking them to confirm a number that was never theirs.
  THE RULE: a fixture you wrote is not evidence about the user's data, and the
  two must never be reported in the same voice. Say "on my test input" every
  single time, or ask for the real paste before inventing one. This file already
  says measure rather than reason; the missing half is to be clear about WHAT was
  measured.

- PUBLISHED THROUGH 77dd14a3 AND CONFIRMED ON A REAL DEVICE (2026-09-25), which
  supersedes every baseline above. Read off the Build Info panel rather than
  inferred from a publish that exited zero: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a0d9d7-2c73-77a0-8926-4a0f6013025c`, `Update published:
  2026-09-25T18:32:32.627Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than `01a0ca7d-...` at
  `2026-09-22T18:59:50.394Z`, which is the a6aad8fc update the phone had been
  stuck on for THREE DAYS. That is the check earning itself twice in one day:
  this morning it caught the phone sitting on an old bundle while
  `Embedded launch: false` read perfectly healthy, and this evening it is what
  proves the new one really landed.
  THE d50ffd9c PUBLISH IS ALSO ON THE PHONE NOW, since this bundle carries the
  whole range. That entry sat as NOT YET CONFIRMED from 2026-09-23 to here, and
  the reason was never the publish: it was on the channel the whole time.
  THE TIMESTAMP CROSS-CHECK PINNED THE BASELINE BY MEASUREMENT. The publish was
  18:32:32.627Z, `77dd14a3` was committed 17:47:58Z, 44.6 minutes BEFORE, so it
  could be in the bundle, and the next commit `69df8267` was committed 18:54:14Z,
  21.7 minutes AFTER, so it could not. `eas update` uploads the WORKING TREE, so
  the publish time bounds what can possibly have been in it. `69df8267` touches
  CLAUDE.md alone, so nothing a phone runs is missing either way. Twelfth time
  that gap has looked like a missed publish and has not been one.
  IT TOOK THE TWO COLD LAUNCHES, as expected, because the button that removes the
  need for them was inside the bundle being landed. From here, Check for updates
  in the Build Info panel does it in one tap.
  CHECK TWO IS SETTLED, 2026-09-30, AND THE PARSER FIX WORKS. The owner pasted
  the refurbed text on the real device and reported it recognised correctly.
  That closes a check that had been open since 2026-09-23, across two publishes,
  and it is the second half of the parser work rather than the bundle landing:
  `d50ffd9c` shipped the first-line name fallback and `77dd14a3` was the bundle
  that finally carried it to a phone.
  WHAT IS RECORDED IS THE OWNER'S REPORT, not a value read off a panel, and the
  two are different evidence. This file already records paying for that
  distinction in the opposite direction: I quoted a price of my own invention
  back at the owner for four turns because a FIXTURE was reported in the same
  voice as their data. Here the direction is honest, the owner exercised their
  own paste, so the claim is theirs and stands. The specific name that filled was
  not captured, so do not later report a particular string as measured.
  THE OPEN PARSER QUESTION IS NOW A DIFFERENT ONE, and it is not urgent: the
  ordinary-word keys still in KNOWN_SERVICES (bear, calm, cursor, overcast, zoom,
  slack, notion, proton, paramount, peacock and `claude`) are unmeasured rather
  than known good. `nord` was the one that was measured misfiring, in German, and
  it moved. The rest wait on real receipts.
  CHECK THREE IS SETTLED, 2026-09-30, AND THE BUTTON WORKS. Tapped on a bundle
  that was already current, it renders `You are on the latest version.` rather
  than doing nothing, which is the whole reason it has four states instead of
  being a boolean: "found nothing" and "silently failed" look identical
  otherwise. Read off a screenshot of the panel rather than reported.
  WHAT WENT OUT, three client files across the whole range `d50ffd9c..77dd14a3`:
  `app/help-support.tsx` and both locale files, so the parser fix from d50ffd9c
  plus the update check. Everything else in that range is tests, `tools/` and this
  document, none of which enter a JS bundle. Verified with
  `git diff --name-only d50ffd9c..77dd14a3` over app/, lib/, components/ and
  locales/ rather than assumed from the commit messages.
  NATIVE CHECK ACROSS `d50ffd9c..77dd14a3`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion correctly
  stayed 1.0.1 and no build was needed. Fifteenth recorded time, decided by
  `needs_native_build.py d50ffd9c`, which answered OTA IS ENOUGH.
  NOTHING DEPLOYED WITH IT: zero backend files in that range, so Railway had
  nothing to redeploy and the running service is still the one from `42161a41`.
  CI WAS GREEN ON THE EXACT COMMIT, run 449 on `77dd14a3`, all ten steps with the
  typecheck on the pinned compiler. That mattered more than usual: the one client
  screen is TypeScript and a sandbox cannot compile this project, so CI was the
  only thing that could settle it.
  THE TIMESTAMP CROSS-CHECK IS TRIVIAL THIS TIME and worth stating anyway.
  `77dd14a3` was committed 2026-09-25T17:47:58Z and master has not moved since,
  so any publish after that carries it and there is no later commit to confuse it
  with. It pinned a baseline by 48 seconds on 2026-09-22, so run it whenever the
  panel is read.

- THIS ENTRY IS DONE. The publish happened at 19:27Z the same day and is
  confirmed on a device; see the baseline entry below, which supersedes it.
  Kept because the reasoning is what made the publish necessary rather than
  optional, and because the thirteenth gap being real is the point.
- AN `eas update` WAS GENUINELY OWED, 2026-09-30, AND THIS TIME IT WAS NOT THE
  DOCUMENTATION GAP. Master is at `3b2fe722` and the publish baseline is still
  `77dd14a3`. The FILE LIST below is unchanged at fifteen, but both locale
  files have moved again since it was written (the referral copy), so the
  range is the same names carrying more. TWELVE TIMES this file has recorded master sitting ahead of the
  baseline and the gap turning out to be CLAUDE.md or a test. THIS IS THE
  THIRTEENTH AND IT IS DIFFERENT: the range carries FIFTEEN CLIENT FILES.
  `git diff --name-only 77dd14a3..40562f4c` over app/, lib/, components/ and
  locales/ gives `app/(tabs)/analytics.tsx`, `app/(tabs)/calendar.tsx`,
  `app/(tabs)/index.tsx`, `app/(tabs)/subscriptions.tsx`, `app/_layout.tsx`,
  `app/alerts.tsx`, `app/insights.tsx`, `app/upgrade.tsx`,
  `lib/currency-store.ts`, `lib/iap.ts`, `lib/notification-scheduler.ts`,
  `lib/recurrence.ts`, `lib/utils.ts` and both locale files. Read the list, do
  not assume either way: the habit of checking WHAT the gap contains is what
  makes the twelve previous non-publishes correct and this one necessary.
  THE LAST THREE OF THOSE ARE THE PAYMENT PAIR, `40562f4c`, added after this
  entry was first written, which is why the count grew from twelve. See its own
  entry below: it is the half of this range that touches money, so a reader
  deciding whether the publish is worth asking for should weigh it first.
  NOT YET PUBLISHED AND NOT YET ASKED FOR. Running `eas update` is on the short
  list of things that still need the owner's word, and they were mid marketing
  work when this landed.
  NATIVE CHECK ACROSS `77dd14a3..631e7fa5`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion
  correctly stays 1.0.1 and NO native build is needed. OTA is enough.
  THE BACKEND HALF IS ALREADY LIVE, via the Railway deploy on `631e7fa5`. It is
  additive and cannot change what an installed build reads: two NEW fields on
  `analytics.summary` (`monthlyByCurrency`, `categoryByCurrency`) with every
  existing field untouched, plus a stricter date guard on subscriptions.create
  and subscriptions.update that refuses 31 February and its relatives. No
  migration, no startup change, so a green deploy is the whole check here.
  WHAT THE PUBLISH WILL ACTUALLY CHANGE ON A PHONE, worth reading before
  confirming it landed: alert rows get their real icons and a translated
  severity badge; pausing a subscription stops its reminders, calendar dots,
  weekly bars and next-payment line; the add form refuses an impossible date;
  the dashboard total stops adding currencies together and carries a `~` when
  its parts are mixed; and Load examples seeds three rows in the user's own
  currency at catalogue prices rather than three USD rows.
  CI WAS GREEN ON THE EXACT COMMIT, run 458 on `631e7fa5`, including the
  typecheck on the pinned compiler, which mattered more than usual: eight
  TypeScript files changed and no sandbox can compile this project. Run 457 on
  `99dcd71c` went red first on ONE assertion of 683, the dependency-array pin
  described above, and the typecheck passed on that run too. Run 462 on
  `40562f4c` is green as well, which is the one that covers the payment pair,
  and its typecheck is the only thing that could settle those three TypeScript
  files.

- THE PAYMENT PAIR, F01 AND F02 FROM THE SAME REVIEW, fixed 2026-09-30 in
  `40562f4c`. Both were about a boolean carrying two different facts, in the one
  place in this product where being wrong costs somebody money they already
  spent.
  F01, THE CLIENT DISCARDED THE SERVER'S VERDICT. `/auth/verify-premium`
  deliberately IGNORES the `isPremium` it is posted: it asks RevenueCat itself
  with the secret key, writes what comes back, and returns the updated user.
  `syncPremiumWithBackend` returned a bare boolean meaning "the POST did not
  throw", and the purchase screen then wrote `isPaid: true` locally off the back
  of it. So a server answering 200 with `isPaid: false` produced a Premium
  welcome and a user who silently lost Premium the next time anything loaded
  them from the server. The response body was already there and was being
  thrown away.
  IT IS NOW A TAGGED RESULT, `PremiumSync`, which is the same discipline as the
  purchase screen's three price states and for the same reason: verified carries
  the user the server returned, unverified carries whether the refusal was a 503
  (no RevenueCat secret key in Railway) or a network failure, and a 200 with no
  usable user in it is UNVERIFIED rather than a verdict, because treating it as
  one reinstates the bug one level down.
  THE SCREEN APPLIES WHAT CAME BACK AND NOTHING ELSE. `applyServerVerdict`
  returns `boolean | null`, null meaning "no verdict", and it CHECKS THE USER ID
  AGAINST THE CURRENT SESSION before writing: this resolves after several
  awaits, so a sign-out and a sign-in underneath it would otherwise write one
  account's entitlement onto another's. `app/_layout.tsx` does the same on the
  launch retry, re-reading the id at APPLY time rather than capturing it above.
  THE LAUNCH RETRY USED TO DROP ITS ANSWER ENTIRELY, which is the part worth
  keeping: `retryPendingPremiumSync` exists for a purchase that was CHARGED on a
  previous run and never reached the account, so a verdict arriving there is the
  whole point, and the user stayed unpaid on screen until something unrelated
  happened to refetch them.
  F02, A FAILED LOOKUP WAS REPORTED AS NO PURCHASE. `restorePremium` returned
  `{ active: false, synced: false }` from its catch, which is BYTE FOR BYTE the
  value an account with genuinely nothing to restore returns. So "you never
  bought this", "your phone is offline" and "RevenueCat is down" all produced
  the same "No purchase found" alert. The screen already had a separate retry
  message and it was simply unreachable.
  FOUR OUTCOMES NOW, `restored`, `none`, `cancelled` and `error`, and `cancelled`
  is its own outcome so the app stays quiet about a failure the person chose.
  `checkIsPremium` returns `boolean | null` for the same reason, null meaning the
  lookup failed, and every caller treats null as unchanged rather than as no.
  THE ERROR PATH IS THE ONLY ONE THAT DOES NOT SYNC, and that asymmetry is
  deliberate rather than an oversight. Posting `false` after a successful lookup
  that found nothing is how a client that is WRONG gets corrected UPWARD, since
  the server does not trust the posted value. Posting `false` after a FAILED
  lookup would take Premium away from a paying customer because their train went
  into a tunnel. I got this the wrong way round in a first draft and reasoned it
  back.
  `isUserCancelled` REPLACES A STRING SEARCH OVER SDK TEXT. The call site did
  `e.message.toLowerCase().includes("cancel")`, on a message the SDK is free to
  localise or reword, so the day it does, a cancelled purchase starts showing a
  purchase-failed alert. react-native-purchases carries a typed `userCancelled`
  flag, read FIRST, with the string check kept underneath only so behaviour
  cannot get worse than today if that field is ever absent.
  BOTH HANDLERS NOW REFUSE TO RE-ENTER, `if (loading || restoring) return`, since
  two overlapping purchase flows writing entitlement is the same class of race as
  the notification generation bug above.
  WHAT THIS DOES FOR A REFERRAL-PREMIUM USER, which the review did not mention
  and is the case most likely to exist today: `formatUser` computes
  `isPaid: u.is_paid || hasBonusPremium(u)`, so somebody premium through
  referrals has never purchased anything. Tapping Restore Purchase told them
  "No purchase found", which is technically true of Play and reads as a denial of
  the access they can see they have. They now get the server's verdict.
  MEASURED AGAINST MASTER, not reasoned about. The real `lib/iap.ts` was executed
  on Node type stripping with ONLY its import specifiers rewritten, six changed
  lines proven by diff, across 17 outcomes. Against the previous code 7 of 8
  scenarios differ, and the ORDINARY SUCCESSFUL PURCHASE is unchanged, which is
  the property that makes this safe to ship rather than a rewrite of the money
  path.
  `__tests__/premium-verdict.test.js` pins it, 13 assertions, ALL THIRTEEN
  failing against `origin/master`. It is source-reading and says so in its own
  header, because the behavioural half cannot run under jest here, and it records
  that the behaviour was measured separately rather than leaving a reader to
  assume the assertions cover it.
  NOTHING DEPLOYED WITH IT: zero backend files, so Railway had nothing to
  redeploy. All three changed files are client, so none of it reached a phone
  until the publish. IT IS LIVE NOW, in the 2026-09-30T19:27:24.524Z update.

- PUBLISHED THROUGH 218c1df2 AND CONFIRMED ON A REAL DEVICE (2026-09-30), which
  supersedes every baseline above. Read off the Build Info panel rather than
  inferred from a publish that exited zero: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a0f3c9-336c-76a3-89a1-596902389fc4`, `Update published:
  2026-09-30T19:27:24.524Z`, against `App version: 1.0.3`, `Native build: 40`,
  `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than `01a0d9d7-...` at
  `2026-09-25T18:32:32.627Z`, which is the check that distinguishes a new update
  from the previous one still being applied.
  BOTH CHECKS WERE RUN THIS TIME, which the 2026-09-25 entry says to do and
  nothing had done in one sitting before. The panel answers whether it reached
  the PHONE. `eas channel:view production` answers whether it reached the
  CHANNEL, and it did: branch `production`, runtime `1.0.1`, group
  `04ab00e8-2ea1-48a9-bcc4-b6caac015745`, carrying this publish's own message
  verbatim. A publish can pass one and fail the other, so agreeing is the
  strongest confirmation this file has recorded.
  THE TIMESTAMP CROSS-CHECK IS THE WIDEST MARGIN IT HAS EVER HAD. The publish
  was 19:27:24.524Z and `218c1df2` was committed 09:35:25Z, 592 minutes before,
  with NO later commit on master at all. Compare 2026-09-22, where the same
  check pinned a baseline by 48 seconds. Run it regardless: it is free, and the
  day it is not trivial is the day it earns itself.
  WHAT WENT OUT, fifteen client files across the whole range `77dd14a3..218c1df2`
  and the largest client range in this file: alert icons and the translated
  severity badge; paused rows no longer generating reminders, calendar dots,
  weekly bars or a next-payment line; the impossible-date guard on the add form;
  the dashboard total no longer adding currencies together, with a `~` when its
  parts are mixed; Load examples seeding the user's own currency at catalogue
  prices; the payment pair; and the referral copy saying up to 30 days rather
  than promising a flat month.
  NATIVE CHECK ACROSS `77dd14a3..218c1df2`: zero files under android/, assets/,
  app.json, package.json, pnpm-lock.yaml or eas.json, so runtimeVersion
  correctly stayed 1.0.1 and no build was needed. Sixteenth recorded time,
  decided by `needs_native_build.py 77dd14a3`, which answered OTA IS ENOUGH.
  THE BACKEND HALF WENT LIVE SEPARATELY, via the Railway deploys on `631e7fa5`
  (the additive analytics fields and the date guard) and `3b2fe722` (the referral
  transaction, the reward email and the `language` column).
  CI WAS GREEN ON EVERY COMMIT IN THE RANGE, including the typecheck on the
  pinned compiler, which mattered: eleven TypeScript files changed across the
  range and no sandbox can compile this project.
  PULLING FIRST IS PART OF THE PROCEDURE AND IS EASY TO SKIP. `eas update`
  uploads the WORKING TREE, so the owner's clone has to be at the commit being
  published before the command runs, not merely aware of it. `git pull origin
  master` then `git rev-parse --short HEAD` and compare, before publishing.
  A REPORTED VALUE IS NOT A READ VALUE, and that cost a round trip here. The
  owner first said the Update ID was the old one, I diagnosed a failed landing
  from that sentence, and the screenshot then showed a new id and a new
  timestamp: the publish had been fine the whole time. This file is full of
  "read it off the panel" discipline and the failure was accepting a paraphrase
  OF the panel instead. Ask for the screenshot or the three lines verbatim, and
  do not start diagnosing from a summary of them. It is the fixture lesson
  inverted: there I reported my own test input as the user's data, here I took
  the user's recollection as the panel's output.

- PUBLISHED THROUGH 5c803d5c AND CONFIRMED ON A REAL DEVICE (2026-10-04), which
  supersedes every baseline above. Read off a SCREENSHOT of the Build Info
  panel, the discipline the entry above asks for: `Embedded launch (no OTA
  applied): false`, `Update ID: 01a10724-658f-7a70-b70f-e77a3a397a90`,
  `Update published: 2026-10-04T13:39:48.239Z`, against `App version: 1.0.3`,
  `Native build: 40`, `Channel: production` and `Runtime version: 1.0.1`.
  DIFFERENT ID AND A LATER TIMESTAMP than `01a0f3c9-...` at
  `2026-09-30T19:27:24.524Z`, so it is the new bundle and not the old one
  still applied. The same screenshot shows the update button rendered as
  `Nach Updates suchen`, so the phone it was read on runs the app in German.
  THE TIMESTAMP CROSS-CHECK CANNOT SAY WHETHER THE TREE WAS `506d6b95` OR
  `981d8690`, and it does not need to. `981d8690` was committed 13:34:04Z,
  under six minutes before the publish, and the owner was told to expect
  `506d6b95`, so either is possible. Both are CLAUDE.md only. The last commit
  carrying anything a phone runs is `5c803d5c`, which is why the baseline is
  named by it.
  WHAT WENT OUT, six client files across `218c1df2..5c803d5c`:
  `lib/notification-scheduler.ts` and the new `lib/currencies.ts` (reminders
  in each row's own currency), `lib/currency-store.ts` (re-exports the list),
  `app/register.tsx` and `app/verify-email.tsx` (no English placeholder
  errors), and `lib/api.ts` (a comment). Verified with `git diff --name-only`
  over app/, lib/, components/ and locales/.
  NATIVE CHECK ACROSS `218c1df2..5c803d5c`: OTA IS ENOUGH per
  `needs_native_build.py 218c1df2`, so runtimeVersion correctly stayed 1.0.1.
  Seventeenth recorded time.
  THE BACKEND HALF WENT LIVE BEFORE IT via Railway, on `a09e17ce` (German
  server error text) and the 2026-10-01/02 email and notification commits.
  CI WAS GREEN ON EVERY COMMIT IN THE RANGE, runs 484, 486, 487 and 490,
  including the typecheck on the pinned compiler.
  NOT YET EXERCISED, and it is the half that matters: the panel proves the
  bundle landed, not that a reminder now names the right currency. That needs
  a row whose currency differs from the account's, with a reminder scheduled,
  and the notification read when it fires. Nobody has done that, so do not
  record the fix as observed working.

- A SANDBOX CAN RUN A REAL POSTGRESQL, AND THAT CHANGES WHAT IS VERIFIABLE
  HERE. Learned 2026-09-30, and it is the biggest correction to this file's
  own verification section since the Node type stripping entry.
  THIS FILE HAS SAID FOR WEEKS that a cloud session cannot run the jest suites
  and must fall back to source reading plus type stripping. True for the app.
  FALSE for anything whose real behaviour lives in the DATABASE, which is most
  of `backend/server.js`. Whether GREATEST/LEAST shortens an expiry, whether a
  BEGIN actually rolls back, whether make_interval refuses a value: none of
  those can be settled by reading JavaScript, and all three were settled in
  about twenty minutes.
  WHAT IS ACTUALLY INSTALLED: `psql` and a full server under
  `/usr/lib/postgresql/16/bin` (16.13 on the 2026-09-30 image), and
  `npm install pg --no-save --prefix /tmp/pgs` SUCCEEDS through the agent
  proxy. So a real cluster plus the real driver are both available.
  THREE THINGS THAT WILL WASTE TIME IF NOBODY WRITES THEM DOWN, and each cost
  a round trip:
    1. `initdb` and `pg_ctl` REFUSE TO RUN AS ROOT and the session is root.
       There is an unprivileged `postgres` user already on the image, so
       everything goes through `su postgres -s /bin/bash -c "..."`, and the
       data directory has to be chowned to it first.
    2. THE UNIX SOCKET PATH HAS A 107 BYTE LIMIT and the scratchpad path is
       longer than that on its own, so `-k` pointed at the scratchpad fails
       with "socket path is too long" AFTER the server appears to start. Put
       the socket somewhere short, `/tmp/pgs/run`, and it works.
    3. `pg_ctl ... >/dev/null 2>&1` HIDES THE REASON initdb never ran, and
       then the failure presents as "server not accepting connections", which
       sends you looking in the wrong place. Let it print the first time.
  THE TECHNIQUE, which is the reusable half: pull the real function out of
  `backend/server.js` with indexOf rather than a regex, hand it a real `pg`
  Pool through `new Function('pool', ..., src + '; return fn;')`, and drive it
  against a table you create. That is the revenuecat-webhook eval trick with a
  REAL database under it instead of a stub, so the SQL is exercised rather than
  imagined.
  AND THE NEGATIVE TEST COMES FREE: `git show <ref>:backend/server.js` gives
  the previous version of the same function, so both can be driven through the
  same scenarios in one script. That is how "the old code granted MINUS 170
  days" became a measured sentence rather than an argument.
  EXTRACT THE SQL, DO NOT RETYPE IT. The comparison that proved the cap fix
  lifted both expressions out of the two files by string index. Retyping them
  would have tested a copy, which is this file's own "verify the file, never a
  copy of it" lesson.
  WHAT THIS DOES NOT CHANGE: a committed test still cannot depend on it,
  because CI has no PostgreSQL. So the suite that ships stays source reading,
  says so in its header, and RECORDS what was measured separately. Both halves
  are needed: the measurement is the evidence, the committed test is the guard.

- THE REFERRAL REWARD WAS SILENT, AND THREE THINGS UNDER IT WERE BROKEN, fixed
  2026-09-30 in `3b2fe722`. The owner asked for the email; the email is why the
  rest had to be fixed, because it has to name a real number.
  NOTHING TOLD ANYBODY THEY HAD EARNED IT. Five emails existed in the whole
  backend (verification, password reset, account deleted, renewal reminder,
  win-back) and none was about referrals. The bonus simply appeared on the
  referral screen for whoever thought to look, which for the INVITER is a
  screen they have no reason to open again after sharing their code. The one
  person whose behaviour the programme exists to change was the one person
  never told it worked.
  THE CAP COULD REVOKE BONUS PREMIUM, which is worse than the review that
  prompted this said. `parseInt(process.env.X, 10) || 12` passes a NEGATIVE
  through, because parseInt("-5") is -5 and -5 is truthy, and
  `make_interval(months => -5)` is five months in the PAST. Measured on real
  PostgreSQL: an expiry of 2026-11-09 becomes 2026-04-30, for BOTH
  participants. A typo in a Railway variable deleting earned access, not a cap
  granting less. All digits is not enough either: a long enough run parses to
  1e21, and a merely large value makes make_interval answer
  `ERROR: timestamp out of range`, so EVERY reward fails rather than one. It is
  a safe integer between 1 and 1200 now, mirroring FREE_SUBSCRIPTION_LIMIT,
  which had this exact guard two hundred lines away and was never swept back.
  `LEAST` WAS A CAP THAT POINTED BACKWARDS. With an existing expiry already
  past the ceiling it picked the ceiling and SHORTENED access. Measured, old
  against new, six scenarios: five identical, and the sixth (ceiling lowered to
  one month, inviter holding 200 days) granted MINUS 170 days. The fix is
  GREATEST on the OUTSIDE against the existing value. The comment that stood
  there said "Someone already at the ceiling keeps what they have rather than
  losing any of it", the exact opposite of the code, and the FOURTH time this
  file has recorded a comment documenting an intention rather than a behaviour.
  THE REWARD WAS TWO WRITES AND COULD HALF HAPPEN. The flag claim and the grant
  were separate `pool.query` calls and the flag is the ONLY idempotency guard.
  Injected a failure between them against a real database: `referral_rewarded`
  true, nothing granted, and the retry returns false. Permanent, silent,
  unrecoverable, and nobody would ever find out. One transaction on one checked
  out client now. A POOL IS NOT A CONNECTION: `pool.query` inside a BEGIN can
  land on a different connection and cover nothing, so every statement goes
  through `client`.
  ROLLING BACK IS ONLY WORTH SOMETHING IF SOMETHING RETRIES, which is why
  rewardReferral SWALLOWS its own failure rather than throwing. Throwing would
  500 the verification that triggered it, and the client's retry hits
  `if (user.is_verified) return ...`, which succeeds without ever reaching the
  reward again: the reward is lost AND the screen breaks. So verify-email now
  reconciles before that early return, and `referrals.me` reconciles a pending
  claim, which is the screen somebody opens precisely because they are
  wondering where their bonus is. No cron, no job, no scheduled anything.
  A `language` COLUMN, because a referral rewards TWO people and only one is
  holding the phone. Accept-Language answers for the requester and says nothing
  about the other, so without it the inviter is always written to in English on
  the one email that says they earned something. Additive, NULL reads as
  English exactly as today, recorded fire and forget at register, verify,
  redeem and referrals.me. THE BULK EMAILS WERE ENGLISH ONLY when this was
  written; they were localised on 2026-10-01, see the scheduled emails entry.
  THE COPY PROMISED A MONTH THE CALCULATION COULD NOT KEEP, since near the cap
  the real grant is smaller. Both locales say up to 30 days now. The German
  also said "erhalten ihr beide", which is the wrong person: it is "erhaltet".
  MY OWN EMAIL COPY HAD THE SAME CLASS OF ERROR and rendering it once is what
  caught it: "30 days of Premium has been added" and, in German, "1 Tag ...
  wurden". Both are fixed by moving the count into the object of a verb that
  does not agree with it ("We have added ...", "Wir haben dir ..."). RENDER THE
  EMAIL, do not just read the template.
  WHAT WAS DELIBERATELY NOT DONE, so nobody re-litigates it from the brief: the
  qualification change (requiring a subscription to be added before granting)
  is abuse prevention on a funnel with ZERO redemptions, and referral abuse
  costs almost nothing because Premium's marginal cost is near zero. The line
  taken was "fix what can take access away from a real person, defer what makes
  earning harder". The ledger table, offer versioning and rollout flags are
  deferred with it.
  MEASURED: 21 assertions against the real function on a real PostgreSQL 16,
  covering the grant maths, the cap, stacking, zero days sending no mail, the
  language, the rollback and the retry after it. `__tests__/referral-reward.test.js`
  is source reading with 28 assertions, 27 of which fail against `ca029a18`,
  and its header records what was measured separately so a green run here is
  not mistaken for proof of the database behaviour.
  THE COPY IS LIVE ON PHONES from the 2026-09-30T19:27:24.524Z publish, and the
  backend half went live with the deploy on `3b2fe722` before it.
  THE EMAIL ITSELF IS STILL UNEXERCISED, which is a different claim and must not
  be collapsed into the one above. It has never been sent. `Email sent:
  <messageId>` in the Railway log is what will settle it, and the first real
  referral is the only thing that can produce it. Same shape as the analytics
  entry: shipped and working are independent here.

- BREVO SHOWING ZERO IS NOT EVIDENCE OF ZERO ACCOUNTS, and that is the trap to
  remember from the first day this product had real traffic. 2026-10-01, the
  owner ran an ad, reported 22 installs, and Brevo's dashboard read 0.
  WHY IT PROVES NOTHING ON ITS OWN: `POST /api/auth/google` inserts a user with
  `is_verified = TRUE` and sends NO EMAIL AT ALL. It never calls
  sendVerificationEmail, because a Google account needs no code. So every
  account created through Continue with Google is invisible to Brevo by design.
  A Brevo count of zero and twenty-two real accounts are fully consistent.
  THE AUTHORITATIVE COUNT IS THE DATABASE, never the mail provider.
  `SELECT count(*) FROM users;` and
  `SELECT count(*) FROM users WHERE google_id IS NOT NULL;` in the Railway
  console settle it in one go, and the second number is the one that explains a
  silent Brevo. Getting there: Railway > Database > Console is a SHELL, so run
  `psql -U postgres` first, see the account deletion entry for the rest.
  AND IT IS THE TRANSACTIONAL TAB, NOT CAMPAIGNS. `sendEmail` posts to
  `https://api.brevo.com/v3/smtp/email`, which is Brevo's transactional
  endpoint, so Campaign statistics are permanently zero and correctly so.
  Transactional > Statistics for the aggregate, Transactional > Logs for the
  per-email list.
  NO TAGS ARE SENT, so the only discriminator in those logs is the SUBJECT
  LINE. Worth knowing before trying to filter: `Verify your Trimio account` is
  a registration, `Your bonus Premium is active` is a referral reward,
  `Trimio: N subscriptions renewing soon` is the cron.
  THE API IS FASTER THAN THE DASHBOARD for a count, and needs no sandbox:
  `GET /v3/smtp/statistics/aggregatedReport?startDate=&endDate=` with the
  `api-key` header returns requests, delivered, hardBounces, softBounces,
  blocked and spamReports for a day, and `GET /v3/smtp/emails?limit=100`
  grouped by subject gives the per-email breakdown. BREVO_API_KEY is in
  Railway.
  TWO SOURCES THAT MUST NOT BE CONFLATED: Brevo counts what BREVO ACCEPTED, the
  Railway log's `Email sent: <messageId>` counts what OUR SERVER HANDED OVER. A
  gap between them is a send failure on our side and
  `Email send attempt N/3 failed:` names it; requests without deliveries is the
  receiving mailbox instead.

- THE VERIFICATION EMAIL WAS ENGLISH ONLY, fixed 2026-10-01 in `dc3bb299`,
  found while answering a question about Brevo rather than by any sweep. It is
  the single worst place in the product for that defect and it had been there
  from the beginning.
  WHY IT MATTERS MORE THAN ITS SIZE: it is the FIRST thing a German user ever
  receives from Trimio, and it sits on the step that gates everything behind
  it. `is_verified` controls the referral reward and BOTH bulk email queries,
  so a German reader met an English code email at the exact point where giving
  up costs them the bonus. Every other email in the backend already had a
  German version; the first one anybody receives did not.
  THE PASSWORD RESET HAD THE SAME DEFECT and went in the same pass. A fix
  applied to the email that was REPORTED is not a fix applied to the class,
  which this file has recorded paying for twice (parseApiDate, and the
  describe-scoped clock freeze).
  THE LANGUAGE COMES FROM THE REQUEST, not from `users.language`, and the split
  is the reusable part. Both of these are triggered by the person who will READ
  the mail, from the app they are holding, so `Accept-Language` is the most
  current signal there is and costs no extra query. `users.language` exists for
  the opposite case, the referral email, whose inviter is not holding a phone
  at all. At register time the column is not even written yet.
  VERIFIED THAT THE HEADER IS ACTUALLY THERE, rather than assumed: all four
  paths (register, google, forgot-password, resend-verification) go through
  `apiClient`, and `lib/api.ts` sets Accept-Language UNCONDITIONALLY and before
  the auth token, so it rides unauthenticated requests too. Without that check
  the whole change would have been inert and looked complete.
  AN UNKNOWN LANGUAGE FALLS BACK TO ENGLISH RATHER THAN THROWING, deliberately:
  a renderer that throws sends NO code to anybody, which is strictly worse than
  sending an English one.
  GOOGLE SIGN IN NOW RECORDS THE LANGUAGE TOO. It is the only account path that
  never reaches `/register` and never needs verify-email, so it was the one path
  leaving `users.language` NULL, which reads as English on the referral reward
  email. The call sits OUTSIDE the `if (!user)` block so a returning Google user
  is covered, and `recordLanguage` no-ops when the value has not changed. Login
  was deliberately left alone: `referrals.me` already records it and is the
  screen you must open to get your code, so the one consumer is covered without
  an UPDATE on the hottest path in the app.
  `lib/api.ts:58` STILL SAYS "There is no language column on the user", which
  became false on 2026-09-30. Left stale ON PURPOSE: correcting a comment there
  would put a client file in the publish gap for zero user benefit, which is the
  exact ambiguity this file has mis-read twelve times. It should ride the next
  real client change.
  THE TEST IS BEHAVIOURAL RATHER THAN SOURCE READING, and the reason is
  yesterday: the referral email shipped a subject-verb agreement error in both
  languages that was invisible in the template and obvious on the first render.
  `__tests__/code-email-localization.test.js` lifts the real const and the real
  renderer out by STRING INDEX and executes them against a captured sendEmail.
  12 assertions, ALL TWELVE failing against `dc41bf85`.
  ALL FOUR WERE RENDERED AND READ before anything was committed: umlauts
  intact, informal du throughout, no dash as clause punctuation, the code
  present in each, four distinct subjects.
  MY OWN ASSERTION FAILED AGAINST CORRECT CODE, for the sixth recorded time in
  this file and the same cause every time. It searched the WHOLE FILE for
  `'Reset your Trimio password',`, which legitimately still exists as the
  English subject inside the new const. It is scoped to the handler now and
  asserts the handler calls no raw `sendEmail` of its own, which is the thing
  that actually had to change.

- THE FUNNEL HAS TWO HALVES IN TWO TOOLS, and neither alone answers "where are
  the people going". Recorded 2026-10-01, the first day of real ad traffic.
  THE CLIENT HALF IS ALREADY IN POSTHOG AND NEEDS NO PUBLISH. The app tracks a
  complete funnel: `onboarding_started`, `onboarding_completed`,
  `sign_up_completed` (email), `google_auth_completed` (fires for RETURNING
  Google users too, `screen: "login"`, so it is not a signup count),
  `subscription_added`, `paywall_viewed`, `upgrade_completed`, plus
  `app_opened` on every cold start with an `authenticated` property.
  THE FUNNEL TO BUILD: eu.posthog.com > Product analytics > New insight >
  Funnels, steps `onboarding_started` > `onboarding_completed` >
  `subscription_added` > `paywall_viewed` > `upgrade_completed`. Start from
  onboarding_started, NOT app_opened: app_opened fires for every returning
  launch, so as step one it dilutes a new-user funnel with people who signed up
  in July. The signup step is left out on purpose because it is two events and
  PostHog funnel steps do not OR; `subscription_added` implies an account
  anyway, and the endpoint below splits Google from email.
  `app_opened` IS FOR RETENTION, read as a Trends insight with Unique users and
  a breakdown on `authenticated`. It counts COLD STARTS, not resumes, which is
  its own comment's warning and the definition to keep.
  THE OWNER'S OWN PHONE IS IN EVERY NUMBER, as one person. At 22 installs that is
  close to five percent, so subtract it rather than ignore it.
  THE SERVER HALF IS `GET /api/admin/funnel`, added in `03a22daa`, with the
  `x-cron-secret` header. COHORTS, NOT TOTALS: each window counts users CREATED
  inside it and how far those same users got. Rolling windows, last24h, last7d
  and allTime, plus `?since=<ISO>` for an exact moment such as an ad going live.
  It is the only place that says how many signed up by Google versus email, and
  how many email signups VERIFIED, which is the number that says whether the
  verification email works.
  `atFreeLimit` MIRRORS THE CREATE GATE EXACTLY, active rows against
  FREE_SUBSCRIPTION_LIMIT, and it is the population that has seen the price.
  The pricing entry above names it as the evidence that would reopen pricing.
  MEASURED ON REAL POSTGRESQL against the schema the real initDB builds: 13 of
  13, six SQL mutations all caught. The committed suite is half behavioural
  (stub pool) and records that, and ten handler mutations were all caught.
  FROM POWERSHELL, since a browser cannot send the header:
  `Invoke-RestMethod -Uri "https://subscription-trimmer-mobile-production.up.railway.app/api/admin/funnel" -Headers @{ "x-cron-secret" = "<CRON_SECRET>" } | ConvertTo-Json -Depth 5`
  `<CRON_SECRET>` IS A PLACEHOLDER, and on 2026-10-05 it was run literally and
  answered `Unauthorized`. The KNOWN-GOOD COPY of the secret is the
  `x-cron-secret` header saved in the cron-job.org jobs (Edit > Advanced >
  Headers), since those jobs demonstrably pass the same `secretMatches` check.
  Read it into a variable with `Read-Host` and `.Trim()` it rather than typing
  it into the command. Do NOT rotate CRON_SECRET to get past a 401: the
  cron-job.org jobs send the old one and the daily emails would stop.

- THE FIRST FUNNEL READING, 2026-10-06T12:49Z, from `/api/admin/funnel`.
  All time: 30 signups (14 Google, 16 email), 8 of 16 email signups verified,
  10 added a subscription, 3 at the free limit, `paid` 5. Last 7 days: ONE
  signup (Google, referred, rewarded), against roughly 22 installs from the
  2026-10-01 ad. So the leak is INSTALL TO ACCOUNT, before anybody sees a
  price. Next evidence: PostHog `onboarding_started` and
  `onboarding_completed` since 2026-10-01, which says whether installs opened
  the app at all.
  SETTLED THE SAME DAY: THE "22 INSTALLS" NEVER HAPPENED. The ad ran on
  zeely.ai, and 22 is ZEELY's own figure. PostHog `onboarding_started` on
  2026-10-01 was 0 (5 since 29 Sep, all on 30 Sep and 4 Oct, the owner's own
  publish and test days). Play Console > Base instalada read 12, 10, 11, 12
  devices on 1 to 4 October, FLAT, so no install wave reached Google Play.
  A NUMBER AN AD PLATFORM REPORTS ABOUT ITSELF IS NOT AN INSTALL. Play Console
  and PostHog are the two sources; a figure neither confirms did not happen.
  For Google Ads, link Play Console so the count comes from Play.
  ALSO FROM THAT SCREEN: 30 accounts against 12 installed devices, so most
  people who ever signed up have uninstalled. Retention, not the ad, is the
  open problem. Crash rate 0.00% in production, so it is not crashes.
  `paid` 5 IS PROBABLY NOT REVENUE: until 2026-09-17 verify-premium trusted the
  posted isPremium, so test purchases set is_paid. Play Console Order
  management settles it. Language: de 0, en 1, unknown 29, so 29 accounts have
  not launched since language recording began.
  GETTING THE SECRET INTO POWERSHELL took eight round trips. What works: paste
  `$s = (Get-Clipboard -Raw).Trim().Trim('"'); $s.Length` into PowerShell
  WITHOUT pressing Enter, copy CRON_SECRET in Railway, then press Enter. Copying
  the command from chat AFTER the secret overwrites the clipboard, and without
  `-Raw` Windows PowerShell returns lines, not a string. Expect length 64.

- PLAY CONSOLE, LAST 90 DAYS (20 Jul to 17 Oct 2026), read off the owner's
  screenshot of Aumentar usuarios on 2026-10-18, metrics by device: 2,840
  impressions (+817% on the previous 90 days), 6 acquisitions (-81%), 3 first
  opens, 6 monthly active devices, 7 day retention 5. Impressions peaked around
  140 a day in early August and have run near 10 a day since September.
  2,840 impressions to 6 installs is 0.2%, and half of those installs never
  opened the app. IMPRESSIONS ARE NOT STORE VISITORS: an impression is an
  appearance in a list or search, so this is not the positioning test's metric.
  That needs the store listing visitors and conversion rate report, still owed.
  WHAT IT SETTLES: at about two installs a month the positioning test cannot
  reach 300 visitors by 2026-10-20, and the first session success bar cannot be
  measured either. Traffic is the bottleneck, not copy or code.
  LAST 28 DAYS (20 Sep to 17 Oct), same screen, same day: 139 impressions
  (-81% on the 28 days before), 2 acquisitions, 2 first opens, 6 monthly active,
  7 day retention 1. No custom range exists on that screen, so BEFORE is 90 days
  minus 28: 2,701 impressions and 4 installs (0.15%); AFTER 139 and 2 (1.4%).
  A tenfold rate on TWO installs, measured on impressions rather than visitors,
  with the owner's own devices possibly among them: a weak positive sign, NOT a
  result (about 1 in 30 by chance if nothing changed). Keep the new copy; read
  store listing visitors when that report is found.
- THE LAUNCH RECORDED THE DEVICE LANGUAGE, NOT THE CHOSEN ONE, fixed
  2026-10-06 in `bfb399ce`, found from that funnel's de 0 while the owner's own
  app runs German. `app/_layout.tsx` ran restoreToken (which calls /auth/me,
  whose Accept-Language the server stores as users.language) BEFORE
  loadLanguage, and `lib/i18n.ts` starts on the device locale. So anyone on a
  non-German phone who chose German was re-recorded as English every cold
  start and got English scheduled emails. Language now loads first, its
  failure swallowed so it cannot block the restore.
  `__tests__/launch-language-order.test.js`, 5 assertions, 2 failing against
  `37152882`. CI run 500 green. CLIENT ONLY, NOT YET PUBLISHED: it needs an
  `eas update`, which the owner was told can ride the next publish.

- THE FIRST SESSION WAS REBUILT, 2026-10-06 in `364e4995`, from that funnel:
  20 of 30 accounts never added a subscription. Two causes found by walking
  the first session in code, since there is no session replay.
  NOTIFICATIONS WERE ASKED AT LAUNCH. `_layout.tsx` called
  registerForPushNotificationsAsync, which ASKS, so Android 13+ showed its
  dialog before onboarding. Launch now calls `prepareNotifications` (channel,
  plus the token only if already granted). The question comes after a
  subscription is saved, through `components/ReminderPrimer.tsx` naming it,
  and only while `getReminderPermission` says undetermined;
  `lib/reminder-primer.ts` holds Not now for 7 days. Measured on Node type
  stripping against stubbed permission answers, 10 of 10.
  AN EMPTY DASHBOARD WAS ZEROS, AN UPSELL AND A WARNING. While
  `subscriptions.length === 0` it now renders `components/FirstRunCard.tsx`:
  one promise, three steps, six one-tap tiles that OPEN THE FORM PREFILLED
  (never save), "Another service" and "Paste an email". Tiles prefer rows in
  `baseCurrencyCode`.
  A TEMPLATE PRICE IS ONLY PREFILLED IN THE CURRENCY IT IS SAVED IN, since
  submitData labels the number with `baseCurrencyCode`: a CHF or GBP user
  tapping Netflix used to save 15.99 euros as francs or pounds.
  NEW EVENTS: `first_run_action` (tile, other, paste; never which service)
  and `reminder_permission` (granted, denied, not_now). SUCCESS BAR: first
  session `subscription_added` from 33% of signups to at least 60%.
  PUBLISHED AND CONFIRMED ON A REAL DEVICE, read off a screenshot of the Build
  Info panel: `Embedded launch (no OTA applied): false`, `Update ID:
  01a1123d-88c7-714f-9c1c-572ddd9beaf6`, `Update published:
  2026-10-06T17:23:05.031Z`, build 40, runtime 1.0.1, channel production.
  DIFFERENT ID AND LATER than `01a10724-...` at 2026-10-04T13:39:48.239Z.
  Timestamp cross-check: `9c0ab22f` was committed 16:47:24Z with nothing after
  it, so the tree carried everything; the last client commit is `364e4995`,
  which names the baseline. It also carried `bfb399ce` and `afac9d16`.
  THE FIRST-RUN CARD WAS SEEN ON THE PHONE (owner's screenshot, an unverified
  email account). Two things it showed:
  THE TILE LOGOS ARE GENERIC CATEGORY ICONS, and so is every logo in the app:
  `components/LogoImage.tsx` loads `logo.clearbit.com`, which HubSpot shut
  down in December 2025, so every request fails and falls back to the
  category icon. Nothing crashed, which is why nobody noticed. Only 11
  catalogue rows carry a `domain` at all. DECIDED AND BUILT, see the brand
  marks entry below.
  THE VERIFY BANNER PUSHED THE TILES BELOW THE FOLD, fixed in the next commit
  by moving it under the tiles. Not yet published.
  NOT YET MEASURED: the 60% first-session bar, which needs new signups.

- LOGOS ARE BUNDLED BRAND MARKS NOW, 2026-10-06, the owner's choice over a
  third party logo service. `tools/build-brand-marks.js` generates
  `lib/brand-mark-data.ts` (46 marks, about 41KB) from simple-icons 16.34.0,
  whose data is CC0; `components/LogoImage.tsx` draws them with
  react-native-svg, which build 40 already carries (DonutChart uses it), so it
  is OTA safe. Nothing is fetched, so no third party learns which services a
  user pays for, and nothing can go dark the way Clearbit did.
  DO NOT HAND EDIT THE DATA FILE. Change the MARKS table in the generator and
  re-run it; its header has the exact command, and both npm packages must go in
  ONE `--no-save` install, because a second one prunes the first (cost a
  round trip).
  THE GROUND IS MEASURED: white when the brand colour reaches 3:1 on white,
  Ink Navy otherwise (Spotify 1.92 on white, 7.62 on navy). The generator exits
  1 if a mark reaches 3:1 on neither.
  WORDMARKS ARE REFUSED by the generator above 2.5 times wider than tall, since
  they render about 4dp high in a 36dp circle: RTL, YouTube TV, Zoom, Garmin and
  the "max" wordmark were measured and left out. Negative tested by adding RTL
  back: exit 1. Those rows keep the category icon.
  MATCHING IS BY THE START OF THE NAME, never a substring, with the next
  character not a letter or digit, so "Skype" is not Sky. Bare "max" and "ea"
  are absent on purpose. 73 of 127 catalogue names get a mark.
  TWELVE MARKS COME FROM OLDER simple-icons RELEASES, added 2026-10-06 when the
  owner asked for the real logo of every service: Amazon (for Amazon Prime,
  Kindle and Prime Video), Amazon Music, Xbox, Microsoft, OneDrive, Adobe
  Creative Cloud, Lightroom (Adobe Foto-Abo), LinkedIn, Canva, Slack, Nintendo
  Switch and Scribd. Those brands asked simple-icons to stop distributing them,
  so the current release lacks them; each row pins the last release carrying
  it (`from`, 12.4.0 or 14.15.0), same CC0 data. THE REMOVAL IS A SIGNAL THEY
  ENFORCE THEIR GUIDELINES: if one ever objects, delete its row, re-run, ship
  over the air. That is the whole remedy.
  MICROSOFT IS DRAWN IN ITS FOUR REAL COLOURS (`parts`), the real subpaths
  coloured in order, nothing redrawn. A grey grid read as a generic icon.
  89 of 127 catalogue names now get a mark.
  STILL NO MARK, AND NONE AVAILABLE OFFLINE: Disney+, Hulu, Peacock, Joyn, WOW,
  RTL+, Zoom, Garmin, Spiegel+, ZEIT+, Bild+, Calm, Blinkist, MasterClass and
  the Austrian and Swiss telcos, among others. Most are in no release at all;
  RTL, Zoom, Garmin, Spiegel, Hulu, Prime Video and the Amazon Prime wordmark
  exist but are wordmarks the 2.5 guard refuses. Wikimedia is egress blocked
  from a sandbox. DO NOT DRAW THEM BY HAND, which is the mark lesson above: a
  redrawn logo drifts. They get their first letter, see below.
  THE TILE ROWS CHANGED WITH IT: DACH now reads Netflix, Amazon Prime,
  Spotify, YouTube Premium, Xbox, Microsoft 365; US the same with Adobe
  Creative Cloud in the last slot. Disney+, DAZN and iCloud+ left the tiles
  (still one search away), because marksFirst puts every marked row first.
  TILES NOW LEAD WITH MARKS (`marksFirst`) from the reader's OWN regional
  catalogue (`getRegionalPopularTemplates`), so a US reader is no longer
  offered DAZN in euros. Measured on the real modules: DACH gets Netflix,
  Spotify, YouTube Premium, iCloud+, DAZN, Disney+; US gets Netflix, Spotify,
  YouTube Premium, iCloud+, Disney+, Amazon Prime.
  YOUTUBE PREMIUM BECAME POPULAR and both prices were wrong: US 13.99 to 15.99
  (9to5Google, TechAdvisor, Ubergizmo, April 2026), DACH 11.99 to 14.99
  (teltarif, PC-Welt, June 2026). Verified 2026-10-06. A blog claiming 16.99
  US was not corroborated and was not used.
  DAZN NOW SITS ON THE DACH TILE ROW with its contested 29.99 (see the
  catalogue's own comment on resisting verification). The form shows the price
  before saving, so it is a visible default, not a silent one.
  `needs_native_build.py 364e4995` said OTA IS ENOUGH. Contact sheet of every
  mark on both card grounds was rendered in Chromium and read before shipping.
  PUBLISHED THROUGH 427bf193 AND CONFIRMED ON A REAL DEVICE (2026-10-06), read
  off a screenshot of the Build Info panel: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a11270-ce8c-7214-a779-cc53dec6a82b`, `Update
  published: 2026-10-06T18:19:05.228Z`, build 40, runtime 1.0.1, channel
  production. DIFFERENT ID AND LATER than `01a1123d-...` at 17:23:05.031Z.
  Timestamp cross-check: `427bf193` was committed 18:03:53Z with nothing after
  it on master, so the tree carried it, and with it the banner move
  (`795803ef`). A second screenshot shows the DACH tile row exactly as
  measured: five marks plus Disney+ on its category icon.
  THE OWNER READ THE DISNEY+ ICON AS A FAILED LOGO. It is the designed
  fallback (no mark exists, and Disney+'s logo is a wordmark the 2.5 guard
  would refuse anyway). Worth knowing: beside five real logos, a category icon
  reads as broken rather than as a fallback.
  THE SAME SCREENSHOT SHOWED "Another servi..." TRUNCATED on the first-run
  card, at the phone's system font size. The two action labels now wrap to two
  lines; not yet published.
  THE OWNER CHOSE A LETTER OVER THE CATEGORY ICON, 2026-10-06. A service with
  no mark now gets its first letter (`monogramFor` in `lib/brand-marks.ts`),
  Ink Navy on the same white circle the marks use, 14.62:1, fixed size so
  system font scaling cannot push it out of the circle. That is EVERY row
  without a mark, app wide, not only the tiles: custom names included. The
  category icon remains only for a name with nothing visible in it.
  NO `\p{L}` IN IT ON PURPOSE: a Unicode property escape Hermes cannot parse
  is a bundle syntax error that crashes every launch, so the helper compares
  upper and lower case instead, and a test forbids the escape in that file.
  Rendered beside the real marks in Chromium, both themes, before shipping.
  PUBLISHED THROUGH bf262721 AND CONFIRMED ON A REAL DEVICE (2026-10-10), read
  off a screenshot of the Build Info panel: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a11658-3f72-7474-affe-88ec8fe11ca2`, `Update
  published: 2026-10-07T12:30:44.594Z`, build 40, runtime 1.0.1, channel
  production. DIFFERENT ID AND LATER than `01a11270-...` at
  2026-10-06T18:19:05.228Z. Timestamp cross-check: `bf262721` was committed
  2026-10-06T19:37:52Z and the next master commit, `33c1b727`, not until
  2026-10-09, so the tree carried it. That one publish took the monogram
  letters, the twelve restored marks and the wrapping first-run labels
  (`dca7ad10`) to phones. `Check for updates` reads `You are on the latest
  version.`

- BEING OFFLINE NO LONGER SIGNS ANYBODY OUT, fixed 2026-10-11 in `c485074a`,
  found by a review of the session path since retention is the open problem.
  `restoreToken` deleted both tokens on ANY error from `/auth/me`, and the 401
  interceptor read any failed refresh as a refused one, so launching offline,
  with an expired access token on a flaky connection, or during the minute a
  Railway deploy restarts the server (every push to master) sent the person to
  the login screen with their session gone.
  THE RULE IS `lib/session-errors.ts`: only an answer FROM the server refusing
  the credentials (400, 401, 403, 404) ends a session. No response, a 5xx or a
  429 keeps the tokens, and the last user `/auth/me` returned, kept in
  SecureStore as `auth_user`, opens the app signed in. Every sign out path
  deletes that key. A stale 401 whose refresh could not run is tagged
  `SESSION_UNVERIFIED` so `restoreToken` does not read it as a refusal.
  MEASURED on Node type stripping against the real `api.ts` and
  `auth-store.ts` with stubbed storage and server: 10 of 10 scenarios pass, and
  the previous versions fail the six offline and deploy ones. CI run 526 green
  with the typecheck. CLIENT ONLY, NOT YET PUBLISHED: it rides the same `eas update` as the
  2026-10-11 audit entry below.

- AN AUDIT ON 2026-10-11 FOUND FIVE THINGS, all fixed in `5a1d7b35` and
  `83d84bdf`, CI runs 530 and 531 green. The backend half is LIVE via Railway.
  GOOGLE SIGN IN COULD HAND AN ACCOUNT TO A STRANGER. Registration does not
  require verification, so anybody can create an account under somebody else's
  address and pick its password. `/api/auth/google` linked onto that account
  when the real owner later signed in with Google and KEPT the password, so the
  stranger could read everything the owner tracked. An UNVERIFIED password and
  its refresh token are now dropped on link; a VERIFIED one proved ownership
  through the code email and stays.
  A RESET CODE HAD NO PER ACCOUNT LIMIT, only the per IP limiter, so guesses
  spread over many addresses were bounded only by the code's hour. Five wrong
  guesses now burn it (`RESET_MAX_ATTEMPTS`, an in-memory Map, so a restart
  forgets counts, which only ever helps a guesser by a few tries).
  TURNING EMAIL REMINDERS BACK ON NEVER UNDID AN UNSUBSCRIBE. The footer link
  sets `users.email_opt_out`, both mail queries filter on it, the unsubscribe
  page tells people to switch reminders back on in the app, and nothing cleared
  the flag. An explicit `emailReminders: true` now does.
  `subscriptions.update` CAPPED NOTHING and category had no cap anywhere; an
  unreadable `trialEndDate` came back as a 500. `validateSubscriptionFields`
  runs on both. The category cap is 100 on the SERVER, not 40, because older
  custom categories had no cap and refusing them would block editing an
  existing row; the app's input stops at 40.
  THE CSV EXPORT ADDED CURRENCIES TOGETHER, the deferred export item from the
  2026-09-29 review. It now has a Currency column and one total per currency.
  The custom category placeholder was a bare English string, now localised.
  MEASURED by lifting the real handlers out of server.js onto a stub pool: 5 of
  5 pass, and the previous file fails the reset, Google and opt out cases. A
  real PostgreSQL was NOT used this time: the harness's `su postgres -c` script
  was refused by a safety check, so the SQL itself is unexercised beyond CI.
  PUBLISHED THROUGH 70064c84 AND CONFIRMED ON A REAL DEVICE (2026-10-11), with
  the offline session fix above, read off a screenshot of the Build Info panel:
  `Embedded launch (no OTA applied): false`, `Update ID:
  01a129e8-549e-7c9e-afad-7c04414f9109`, `Update published:
  2026-10-11T07:40:54.302Z`, build 40, runtime 1.0.1, channel production, group
  `b2b7c7a4-4ef3-412d-8f08-cdd0e85ef44c`. DIFFERENT ID AND LATER than
  `01a11658-...`. Timestamp cross-check: `70064c84` was committed 07:18:52Z
  with nothing after it, and the owner's `git rev-parse` read 70064c84. The last
  client commit is `83d84bdf`.
  THE CHECK FOR UPDATES BUTTON FAILED FIRST with `ExpoUpdates.fetchUpdateAsync
  has been rejected, Caused by: Failed to download new update`, while
  `update:list` showed the group clean. Two cold launches then applied it with
  no republish, so the likeliest reading is the button racing the launch's own
  background download. Not proven. If it recurs: two cold launches before
  anything else, and republish only if the Update ID still has not moved.
  ON THE SAME PHONE the Profile row "Refer a Friend, get up to 30 days free"
  ran UNDER its chevron (the label had no flexShrink); fixed in the next
  commit, not yet published.

- PUBLISHED THROUGH 6b536943 AND CONFIRMED ON A REAL DEVICE (2026-10-12), read
  off a screenshot of the Build Info panel: `Embedded launch (no OTA applied):
  false`, `Update ID: 01a13089-4a2c-73f1-95a1-5177434ccd47`, `Update
  published: 2026-10-12T14:34:26.220Z`, build 40, runtime 1.0.1, channel
  production. DIFFERENT ID AND LATER than `01a129e8-...` at
  2026-10-11T07:40:54.302Z. Timestamp cross-check: `6b536943` was committed
  08:53:27Z with nothing after it on master, so the tree carried it. The last
  client commit in the range is the profile row fix; `6b536943` itself is
  CLAUDE.md only.
  WHAT WENT OUT, three client files across `70064c84..6b536943`:
  `lib/cancellation-guides.ts` (the five verified guides with German button
  labels and amazon.de), `app/terms-of-service.tsx` (ODR sentence removed) and
  `app/(tabs)/profile.tsx` (the referral row no longer runs under its chevron).
  `needs_native_build.py 70064c84` said OTA IS ENOUGH; CI run 559 green on the
  exact commit. THE GERMAN GUIDE WAS OPENED ON THE PHONE and reads
  correctly (owner's report, 2026-10-12, not a screenshot).

- THE DAILY EMAIL JOBS ARE SCHEDULED ON CRON-JOB.ORG AND RUNNING, read off the
  owner's screenshot of its dashboard on 2026-10-06. Nothing in this repo
  schedules them. Two jobs, "Trimio renewal reminders" POSTing
  `/api/trpc/reminders.sendEmailReminders` and "Trimio win-back emails" POSTing
  `/api/trpc/reminders.sendWinBackEmails`, both daily at 9:00 in the owner's
  cron-job.org timezone, and the last four executions were all
  `Successful (200 OK)`. A 401 would show there, so the stored header matches
  Railway's CRON_SECRET.
  200 MEANS THE JOB RAN, NOT THAT ANYBODY WAS EMAILED. Both handlers answer
  `{ success: true, emailsSent: N }`, and N is in each run's DETAILS. With few
  Premium users the reminder legitimately sends 0, so read N before concluding
  anything about delivery. cron-job.org emails the owner on FAILURE by default,
  so silence from it is the healthy state.

- BREVO IS A DELIVERY PIPE AND NOTHING IS BUILT IN IT. Recorded 2026-10-01,
  when the owner asked whether the emails should be "created on Brevo" and was
  about to hire a Fiverr freelancer to "do the whole Brevo thing".
  EVERY EMAIL IS WRITTEN IN `backend/server.js` and posted to
  `https://api.brevo.com/v3/smtp/email` as finished HTML. There is no
  `templateId` anywhere. A template built in Brevo's editor would never be sent
  by anything, so paying somebody to build them buys nothing.
  THE DELIVERABILITY SETUP IS ALREADY DONE, and is the only Brevo work that
  ever mattered: the domain authentication (two `brevo*._domainkey` CNAMEs,
  DMARC, the single SPF record) is in the LIVE DOMAIN entry. A freelancer
  "optimising" that is the likeliest way to get a SECOND `v=spf1` record, which
  invalidates SPF and breaks every email this product sends.
  DO NOT HAND BREVO ACCESS TO A THIRD PARTY. The account holds every user's
  email address as a contact, plus the API key. Somebody with access is a data
  processor under GDPR who would need a written agreement, which a Fiverr gig
  is not.
  WHAT BREVO STILL RECEIVES: the emails themselves and NOTHING ELSE, since
  2026-10-24 (owner's choice). The `PLAN` and `SUB_COUNT` contact sync is gone:
  it fed campaigns that were never sent, and the rotated API key had no
  Contacts permission, so it only logged 403s. `__tests__/brevo-minimal-data.test.js`
  allows `/v3/smtp/email` as the only Brevo endpoint. The Brevo API key needs
  Transactional email: All and nothing else.
  THE RENEWAL DIGEST IS GONE, removed in `e7bfcc41`. Until then every add, edit,
  pause, cancel and delete pushed that user's upcoming subscription NAMES,
  prices and dates into Brevo as `UPCOMING_RENEWALS`, `TOTAL_AMOUNT`,
  `NEXT_RENEWAL_DATE` and `CURRENCY_SYMBOL`, for every user, free or paid,
  unsubscribed or not. It fed a Brevo renewal automation, added 2026-06-24,
  four days before the win-back moved OUT of Brevo Automation because workflows
  are "gated behind a plan we don't have". So it almost certainly fed nothing,
  while shipping what people pay for, some of it sensitive, to a third party.
  TWO THINGS ONLY THE OWNER CAN DO, since a sandbox cannot reach Brevo:
  check Brevo > Automations is EMPTY, because an automation there would
  duplicate the code-side reminder and ignore `email_opt_out`; and delete the
  four now-orphaned contact attributes under Contacts > Settings > Contact
  attributes, which removes the values already stored for every contact at
  once. The code change stops new data and deletes nothing that is already
  there.
  THE AUTOMATIONS WERE NOT EMPTY, found 2026-10-04 from the owner's
  screenshot. "Automation #1", last edited 24-06-2026 13:23 (the date the
  renewal digest was added), was ACTIVE, had run once (1 started, 1
  finished), and by the owner's description sends a "renews in 3 days"
  email: a duplicate of the cron reminder that ignores `email_opt_out`, is
  English only and reads frozen attribute values. A second automation sits
  Inactive and was not opened.
  THE OWNER PAUSED IT ON 2026-10-04 (their report, not read off a panel) and
  chose to stop there. Paused rather than deleted is fine: it cannot send,
  and one click undoes it. NOT DONE, by the owner's choice: deleting the
  automation, deleting the four attributes (the stored values are still on
  every contact), and checking who the one contact that ran through it was.
  None of those is urgent; do not nag about them. If the attributes are ever
  deleted, the automation must stay paused or be deleted first, or a stray
  trigger sends an email with empty fields.
  BREVO ITSELF STAYS. It is the delivery pipe for every email the backend
  sends (codes, reset, deletion, referral, reminder, win-back), and the
  domain authentication is already done for it. Switching providers buys
  nothing at this volume and risks breaking delivery.

- THE TWO SCHEDULED EMAILS ARE BILINGUAL, 2026-10-01 in `eb40ec5c`: the renewal
  reminder, the win-back, the shared footer and the unsubscribe page. They were
  the last English-only mail the backend sent.
  THE REMINDER HAD THREE MORE DEFECTS UNDER THE LANGUAGE, measured on the same
  data. Old, to a German user: `Netflix $15.99/monthly 10/2/2026`. New:
  `Netflix 15,99 € pro Monat 2. Oktober 2026`. The old one used the ACCOUNT's
  currency symbol rather than the row's own currency, which breaks the per-row
  rule recorded above, printed the raw API cycle identifier, and wrote a US date.
  The date is formatted IN UTC, since a billing date is stored as midnight UTC.
  THE GERMAN REUSES THE APP'S WORDING ("wird ... verlängert", "pro Monat"), so
  email and push notification say one thing, and both subjects agree in number.
  THE LANGUAGE IS BACKFILLED BY `/auth/me`, and that is the load bearing part.
  A cron has no request, so `users.language` is the only signal, and every
  account older than 2026-09-30 had it NULL, which reads as English. The app
  calls `/auth/me` on every launch with a session, so existing users are
  recorded on their next open. Without that, the German emails reach almost
  nobody who exists today.
  THE FOOTER NOW STATES A TRUE REASON PER EMAIL. It told win-back recipients
  they had "turned on email reminders", which nothing guarantees.
  THE WIN-BACK MARKED ITSELF SENT ON A FAILED SEND, so a Brevo outage on the day
  somebody became eligible meant they were never written to. It marks only on
  delivery now, the rule the reminder already followed.
  MEASURED ON A REAL POSTGRESQL with the schema built by the real initDB on an
  empty database: both jobs end to end, 22 of 22 checks, every email read in
  full. `__tests__/scheduled-email-localization.test.js` drives the real
  handlers on stub data, and a mutation pass found one real gap in it first
  (the win-back footer reason was tested on the footer function, never on what
  the job passes it), now closed: 10 of 10.

- IN-APP NOTIFICATION ROWS ARE WRITTEN IN THE READER'S LANGUAGE, fixed
  2026-10-02 in `69a8211d`. The notifications screen renders each row's stored
  `title` and `message` AS IS, so the server's text is what people read, and all
  four writers stored English, two with a hardcoded dollar sign.
  MEASURED BY BOOTING THE REAL SERVER, both versions, see the entry below.
  Before, a German user with a euro Netflix:
  `Netflix increased by $2.00 | ...went from $15.99 to $17.99 per monthly.`
  After: `Netflix ist um 2,00 € teurer geworden | Dein Abo Netflix kostet jetzt
  17,99 € pro Monat statt 15,99 €.`
  TEXT, NOT A KEY, and that reverses what this entry used to propose. Every
  writer (welcome on signup and Google sign in, added, price increase) runs
  inside a request from the person the row is for, so Accept-Language is their
  language at that moment and the text is written in it. That fixes every
  installed build with a BACKEND DEPLOY ALONE, since displaying a string needs no
  client change. A key the client translates would only add re-translation after
  a language switch, on a history list, at the cost of a schema change and an
  app publish. Rows written before the fix stay English and age out.
  A PRICE CHANGE ACROSS TWO CURRENCIES IS NOT A RISE. The currency moves with the
  price, so a EUR to USD edit used to be announced as "increased by $2.00", and
  the old server did exactly that in the measured run. It is still recorded in
  `price_history`; it is just not called an increase.
  `__tests__/notification-rows-localization.test.js` renders the real copy and
  SCANS every `INSERT INTO notifications`, so a fifth writer cannot arrive in
  English: six mutations, six caught.

- THE ALERTS SCREEN IS WRITTEN IN THE READER'S LANGUAGE, fixed 2026-10-04 in
  `561ca9b7`, LIVE via Railway. Same class as the notification rows above, on
  the one screen that was missed: `app/alerts.tsx` renders alerts.list's
  `title` and `message` verbatim, and the server wrote them in English, priced
  every row with the ACCOUNT symbol, and summed raw prices across currencies.
  Measured over HTTP on both servers: `Spotify billing in 1 day | €9.99 will be
  charged` for a 9.99 USD row became `Spotify wird morgen verlängert | 9,99 $
  wird für Spotify abgebucht.`, and 150 EUR plus 150 USD stopped reading as
  "€300.00/month". `ALERT_TEXT` reuses the push reminder's wording.
  THE SPENDING ALERT NOW FIRES ONLY WHEN EVERY ROW SHARES ONE CURRENCY. The
  server holds no rates on purpose, so across several there is no honest
  total; the dashboard shows a converted one. A null-currency row counts as the
  account's. STILL TRUE AND NOT CHANGED: the threshold is a bare 200 in
  whatever that currency is, so 200 yen trips it. Few yen users; revisit if any
  appear. Ids, types and severities are unchanged, so no app publish.
  THE SPENDING ALERT IS GONE since 2026-11-08 (`8313aed2`), see the redesign
  audit entry: the paragraph above is history.
  `__tests__/alerts-localization.test.js` drives the REAL handler on a stub
  pool: four mutations, four caught.

- SERVER ERROR TEXT IS GERMAN FOR GERMAN READERS, 2026-10-02 in `a09e17ce`,
  LIVE via Railway. The app shows `err.response.data.error` verbatim on login,
  signup, verification and reset, so a German user with a wrong password read
  "Invalid email or password" on the first screens an ad sends them to. ONE
  middleware, `ERROR_TEXT_DE`, mounted after express.json and BEFORE the rate
  limiters (their refusals go through res.json too), swaps known strings when
  Accept-Language is German. Backend only, so every installed build has it.
  `'Email already registered'` STAYS ENGLISH ON PURPOSE: register.tsx tests it
  for "already" and shows its own localised line, so translating it would break
  that on every installed build. Machine codes stay English for the same reason.
  `__tests__/server-error-localization.test.js` SCANS every error string the
  server sends and fails on one that is neither translated nor listed as
  deliberately English, so a new error forces a decision. Measured by booting
  both servers over HTTP; seven mutations, seven caught.

- RENEWAL REMINDERS NAMED THE APP'S CURRENCY, NOT THE ROW'S, fixed 2026-10-02 in
  `5c803d5c` (deferred review finding F06). The push printed a row's raw price
  with the account symbol: measured on the real scheduler for a euro user, a
  1500 yen row was announced as `1.500,00 €` and a 9.99 USD row as `9,99 €`. Now
  `9,99 $` and `1.500 ¥`; a row with no currency keeps the account symbol.
  `lib/currencies.ts` holds the nine currencies with NO imports, so the scheduler
  can read it without dragging zustand and expo-secure-store into
  notification-race.test.js; currency-store re-exports it.
  Same commit: register and verify-email no longer fall back to English
  placeholders, and the stale `lib/api.ts` language comment is corrected.
  `needs_native_build.py 218c1df2` says OTA IS ENOUGH.
  LIVE ON PHONES since the 2026-10-04T13:39:48.239Z publish, confirmed on a
  device; see that baseline entry.

- A SANDBOX CAN BOOT THE WHOLE REAL BACKEND AND DRIVE IT OVER HTTP, learned
  2026-10-02, and it is the strongest verification this file records, one step
  past the real PostgreSQL entry above: not a function lifted out of
  `server.js`, but `node server.js` itself, booting through initDB, the
  middleware, the rate limiters and the real routes.
  THE RECIPE, three pieces, each of which cost a round trip to find:
    1. DEPENDENCIES OUTSIDE THE REPO: copy `backend/package.json` to
       `/tmp/pgs/srv`, `npm install --omit=dev` there (it succeeds through the
       proxy, 118 packages), and start the server with
       `NODE_PATH=/tmp/pgs/srv/node_modules`. Nothing lands in the checkout.
    2. THE SERVER INSISTS ON TLS TO POSTGRES, exactly as in production:
       `DATABASE_URL` is required (it exits without it) and a set DATABASE_URL
       means `ssl: { rejectUnauthorized: false }`. A Unix socket cannot carry
       TLS, so give the cluster a throwaway self-signed certificate
       (`openssl req -x509 -nodes` into the data directory, owned by postgres,
       key mode 600) and start it with
       `-c listen_addresses=127.0.0.1 -p 5433 -c ssl=on`. initdb's default
       pg_hba is `trust` on 127.0.0.1, so no password is needed.
    3. THE SOCKET NAME FOLLOWS THE PORT: on 5433 it is `.s.PGSQL.5433`, so any
       admin connection over `/tmp/pgs/run` needs `port: 5433` too.
  THE NEGATIVE TEST COMES FREE HERE TOO: `git archive HEAD backend | tar -x`
  into a scratch directory gives the previous server, which boots on its own
  port against its own fresh database, so the SAME HTTP scenario runs against
  both and the before/after is two printouts rather than an argument.
  WHAT IT CANNOT DO: send email (BREVO_API_KEY unset, so `sendEmail` logs
  `[DEV]` and returns) or sign in with Google (GOOGLE_CLIENT_IDS unset, so that
  route answers 503). Both are fine for most checks and must be named when a
  change touches them.

- THE REDESIGN HAS STARTED, 2026-11-07, at the owner's request ("the look of
  the app inside still looks AI generated ... it must look expensive, premium
  and professional"). METHOD: a shared scale in `lib/theme.ts` (`space`,
  `radius`, `type`, `tabular`), then ONE SCREEN AT A TIME in the order a new
  user meets them (dashboard, subscriptions list, add form, paywall, then the
  rest), each rendered through the web preview below in both languages and
  both themes, before and after, and each held for the owner's yes on the
  direction. Same logic, new layout, no new libraries (so OTA only), palette
  unchanged.
  THE DASHBOARD IS APPROVED, 2026-11-07 ("looks better and premium, so
  yes"), and merged to master through `bd438333`. PUBLISHED 2026-11-07, see
  the 801668aa baseline entry below. The process stands for every
  next screen: each one stays on the branch, CI green or not, until the owner
  says yes to the rendered before and after, because a taste call is not
  finished until the owner makes it. Every redone screen also joins the
  `REDONE` list in `__tests__/redesign-tells.test.js`.
  THE SUBSCRIPTIONS LIST AND THE ADD FORM ARE APPROVED, 2026-11-07, and on
  master through `1bc2fcab` (list) and `dd9fa7e2` (form). PUBLISHED
  2026-11-09, see the 3596ff00 baseline entry. The form's rule for "chosen" is ink
  (c.text fill, c.bg text), never white on primary; reuse it.
  THE PAYWALL CARRIED THREE FALSE CLAIMS, fixed on their own in `5f267263`
  and on master: trial tracking was sold as Premium and is free, "Priority
  support" named a queue that does not exist, and the terms quoted Apple's
  "cancel 24h before renewal" rule, which Google Play does not have.
  `__tests__/paywall-claims.test.js` pins them whatever the layout. ITS
  REDESIGN IS APPROVED AND ON MASTER, 2026-11-07, through `b35c1684`: one
  headline, the plans as radio rows with yearly first, the button and terms
  straight under them, the comparison below. The LIFETIME PLAN EXISTS in Play
  Console (owner, 2026-11-07), so it stays on the screen and in the listing.
  MONEY IS WRITTEN ONE WAY, 2026-11-07 in `8c4e508c`, the owner's call
  ("13,99 € would be better"): `formatMoney` in `lib/currencies.ts`, German
  "13,99 €" and "1.500,00 €" with a no-break space, English "€13.99" exactly
  as before. Every screen, the reminders, the calendar and the service chips
  go through it, and `__tests__/money-format.test.js` scans for a symbol glued
  to a number by hand. The CSV export keeps a decimal point on purpose. In the
  same commit "Ausgabe" became "Abo" wherever it NAMED a subscription; where
  it means spending ("Ausgaben nach Kategorie") it is correct and stays.
  GERMAN DATES ARE DAY FIRST, `96e6cf8b`: `dayMonthPattern` in
  `lib/date-locale.ts` decides the order ("16. Nov.", not "Nov. 16"), since a
  date-fns locale changes month names and never the order of a pattern.
  ALL OF THIS IS ON PHONES SINCE 2026-11-09 (the 3596ff00 publish): the
  list, the add form, the paywall, the claim fixes, the money format and the
  date order.
  EVERY OTHER SCREEN WAS REDONE 2026-11-07/08, on the owner's instruction "Do
  everything directly and then we create the eas update": no per screen yes,
  one before/after sheet at the end instead. Stats, Settings, Calendar,
  Recommendations, subscription details, Alerts, Notifications, Cancelled,
  notification preferences, Account settings, cancel guide, tip jar, referral,
  help, the sign-in flow, onboarding, the first-run card, the reminder primer,
  the update modal, the legal screens and both title bars. Each is its own
  commit with its own CI run, so any one can be reverted alone. All of them
  are in `REDONE` (the legal screens are not: their dates line shares a middle
  dot with the website's legal pages). Rules every one follows: open lead
  figure, grouped hairline cards, ink for "chosen" and for primary buttons
  (never white on primary), Montserrat via `type` (a fontWeight with no family
  is Roboto), theme tokens only.
  STATS USES A THIN SPLIT BAR, not the donut, per the dataviz skill ("a split
  read beside its figures"). The category palette passes the validator in
  declared order and FAILS it all pairs (insurance beside software, 5.1); the
  donut had the same exposure. 2px gaps plus a named row per part keep
  identity off colour. `DonutChart.tsx` was deleted 2026-11-08, unused.
  DEFECTS FIXED ON THE WAY, each its own commit and test: bare English "/mo",
  "/yr" and hand pluralised counts on German Stats and Insights; the calendar
  and Insights adding raw prices across currencies (Month view read 129,94 €
  for six euro rows plus 24.99 USD); subscription details labelling a dollar
  row's yearly figure in euros; the cancel guide's button white on dark danger
  at 2.52:1; the tip jar quoting hardcoded USD; "pro monthly" in the price rise
  tip; the verify code box clipping its sixth digit; referral Apply off screen;
  an English "SOON" badge and "User"/"No email" fallbacks in Settings.
  REMOVED AS FALSE CLAIMS: the "Trimio for iOS, coming soon" row (iOS is
  deferred), and two notification switches that controlled nothing: "Weekly
  summary" (no job sends one) and "Spending alerts" (alerts.list never reads
  it). Their server columns are untouched. Wiring spending alerts properly is
  a backend change, left as a follow-up.
  DECIDED 2026-11-08, owner's "is it a good move? if so, do": not wired, the
  ALERT ITSELF REMOVED in `8313aed2`, backend only, live with the Railway
  deploy. A fixed 200 in any currency, which insurance and utilities pass in
  ordinary use and 200 yen passes with one row, carried no subscription id, so
  the dashboard counted it in its red alerts row for good with nothing to
  act on. That row is for renewals. Measured on the real server: a 500 EUR
  account got the alert from the old one and nothing from the new. The
  `spending_alerts` column and API fields stay, unread, for installed builds.
  AN AUDIT OF THAT WORK, 2026-11-08, at the owner's request ("audit it in
  order to know if that was the best move"), found the two rules above, ink
  for primary buttons and Montserrat via `type`, were claimed for the whole
  app and held only on the screens redone that session. Light mode hid the
  first: `primary` and `text` are the same navy there. Each fix is its own
  commit with a scan or measured test that fails against the code before it:
  `1c131717` DARK MODE. White on dark primary, 4.02:1, on the paywall buy
  button and its sub line, the dashboard action, the form submit, the list's
  add, empty state and sort buttons, and the floating add; "Go unlimited" set
  in primary on the card, 3.94:1; the savings toast white on Soft Mint (dark
  `success`), 2.10:1; swipe delete white on dark danger, 2.52:1, the pairing
  fixed on the cancel guide and never swept for. No screen now puts text on or
  in primary; status fills keep their colour and label with `c.bg`.
  `dark-mode-fills.test.js` scans every screen for it.
  `a3ece7ea` the review prompt's stars were #FCD34D, 1.39:1 on the light card,
  and its Later was about 18dp tall.
  `380e0ff6` German "Schwach" broke mid word in the fixed 44 wide strength
  label on sign up (rendered "Schwa" over "ch"), there before the redesign.
  `59d7b3db` sixteen styles were still Roboto: tab bar, calendar amounts and
  legend, the list's empty, error, limit and review states, both notices.
  `montserrat-everywhere.test.js` scans for the class. The tab label stays
  11: "Einstellungen" at 12 breaks mid word from about 1.07 font scale on a
  360dp phone (84.5 of a 90 wide tab).
  THE TIDY, in the commit that adds this paragraph: `lib/pricing.ts` deleted
  (nothing imported it and its header still said the tip jar showed its USD
  prices), 13 hex colours removed from buildTips that nothing rendered, the
  orphaned `common.perYearShort` key, and the donut wording in the design
  skill and here.
  THE LESSON is one this file already holds: "every screen follows the rule"
  is a completeness claim, and it was checked screen by screen, never by a
  scan. Both rules have a scan now.
  A COMMIT MESSAGE MISCOUNTED: `303f80b3` says its test has 10 assertions; it
  had 8 test cases and 9 expect calls. Not amended: that rewrites pushed
  history.
  KEPT AFTER A SECOND LOOK: the split bar (the palette fails all pairs, so the
  donut's colours never carried identity either); dropping "Avg per year" (the
  monthly average times twelve); removing the iOS row and the two dead
  switches (a switched off "Spending alerts" did nothing before either).
  `DonutChart.tsx` was deleted the same day, at the owner's word.
  PUBLISHED 2026-11-09 with the rest of the redesign, in the 3596ff00
  baseline entry.
  THE WEB PREVIEW CANNOT LOAD PLAY PRICES, so a paywall render shows "Price
  unavailable" everywhere. For screenshots only, the scratch copy's
  `lib/iap.ts` is stubbed to answer 3.99 and 24.99 with no lifetime package;
  never apply that to the repo. The demo account sits at 5 of 5, so to open
  the add form shoot with a fresh account (the trial makes it Premium).
- THE CREAM IS GONE, 2026-11-12, the owner's call ("the cream background
  ... seems to be a signal of AI slop"). App in `8fa4e35e`, site in
  `c34b9989`, plus `7b075c64` (German "Standard: €50/Monat" fixed on the way).
  THE BRAND STAYS: Ink Navy, Soft Mint and the icon are unchanged, because
  a new colour means a new icon (native build), redone store assets, and
  throwing away the Instagram posts already published in this look. The
  owner weighed a full recolour and chose "keep the colours, improve how
  they're used". Google's AI suggested palettes the owner sent were
  Tailwind's defaults hex for hex (#4F46E5, #3B82F6, #10B981, #EF4444...),
  which is the AI look itself; do not adopt them.
  THE RULES NOW: light ground #F3F5F6 and rules #E2E6E9, mixed from the
  navy's hue (NOT Tailwind gray-100 #F3F4F6); cards pure white with no
  outline in light (`cardBorder`); ink for anything chosen or primary, in
  both themes (dark `primary` and active tab are the light ink now); mint
  ONLY for good news (money kept, something done and fine), listed place by
  place in `__tests__/mint-only-for-good-news.test.js`. On the site, 7 of 8
  section labels are gone and check_landing's eyebrow rule passes at 1 of 9.
  APPROVED 2026-11-12, the owner's words: "do it please ! but only if you
  genuinely think that the new design look better". The judgement given back
  was yes, modestly, with two faults found and fixed first: the before and
  after sent that morning showed the German dashboard still loading (re-shot
  and re-sent; a sheet must be READ before it is sent), and the switches. With
  "on" moved from green to ink, the off track stayed textSecondary, 2.28:1
  from on in light and 2.30:1 in dark, and the dark knob was the card's own
  colour, so the part Android's SwitchCompat draws over the card vanished.
  `switchOn`, `switchOff` and `switchThumb` in lib/theme.ts fix both, every
  Switch uses them, and theme-contrast.test.js measures them (negative tested
  against the morning's values). The site half deploys on merge, the app half
  needs an `eas update` (`needs_native_build.py bf3c6706` says OTA IS ENOUGH).
  NOT CHANGED, ON PURPOSE: the OS splash (`app.json` backgroundColor) and
  `AnimatedSplash.tsx` stay warm white until the next native build, since
  changing only the JS half would flash; the chevron in the mark is warm
  white artwork and stays.
  WEB PREVIEW TRAP: react-native-web draws an ON switch's knob in its own
  teal (#009688) and ignores `thumbColor`, which Android honours. For honest
  screenshots, patch the scratch copy's `react-native-web/dist/exports/
  Switch/index.js` (thumbCurrentColor) to fall back to thumbColor; never the
  repo. Also set `ss_review_renewal_state_v2` in the shoot script, or the
  review prompt covers the subscriptions list.
  CI GREEN on all three, runs 767, 768 and 769.
  AN AUDIT OF IT, the same day at the owner's request, found what the
  screenshots could not: in dark mode on Android the pull to refresh arrow on
  Insights and Alerts was the new light ink on Android's default WHITE circle,
  1.13:1, invisible. They pass `progressBackgroundColor={c.card}` now (14:1)
  and `dark-mode-fills.test.js` fails on any RefreshControl that sets
  `colors` without it. The web preview cannot draw an Android RefreshControl,
  which is why it got past. The audit also found the design skill, its
  palette reference and `check_contrast.py --palette` still describing the
  cream, the old dark primary and the wrong coral `#C4544A`; all three are
  current now. AND A CORRECTION: the launch screen is not "a brief flash".
  `AnimatedSplash` holds the cream illustrated splash for 1.1 s plus a 0.32 s
  fade on EVERY launch until the next native build. Changing only its JS half
  would show a cream to grey jump after the OS splash, so both wait for the
  build.
  THE AGREED PLAN IS BUILT, 2026-11-12 evening, at the owner's word ("do the
  play screenshots and then continue with the rest"). NOT YET PUBLISHED: all
  three app changes below need one `eas update`, and `needs_native_build.py
  6368c438` says OTA IS ENOUGH (25 files, none native).
  `cb905f40` THE CANCEL MOMENT: "I cancelled it" shows a white card whose one
  large figure is the yearly amount kept, in mint, the only mint on it
  ("191,88 € behältst du jedes Jahr"). The old sentence is the screen reader
  label, a polite live region. THE FIRST THREE: from the first subscription to
  the third the dashboard shows "1 of 3 added", three ink segments and "Add
  another" (opens the add form), dismissible for good, tracked as
  first_run_action "another".
  `cab9b740` MONEY IN BOTH LANGUAGES, two defects the screenshots showed:
  English had no thousands separator ("$1403.40 a year" on the dashboard; now
  "$1,403.40", and "¥1,500"), and a German amount field turned the comma the
  reader typed into a period under a placeholder reading "z. B. 9,99". The
  field still KEEPS a period, so every parseFloat is unchanged; only
  `amountForDisplay` shows a comma to a German reader, round trip tested
  keystroke by keystroke, and a scan makes every decimal-pad field use it.
  THE PLAY SCREENSHOTS are in `store-assets/screenshots/{en,de}/`, six each,
  1080x1920 24 bit PNG, made from the real app with the above already in it,
  recipe in `tools/store-screenshots/README.md`. Order: dashboard ("Know before
  you pay"), cancel guide, paste, calendar grid, Stats, dark mode ("No bank
  login needed"). Demo data is catalogue prices with a `verified` date only.
  UPLOAD THEM AFTER THE UPDATE LANDS, not before: they show the new money
  formats, and store art ahead of the app advertises what phones do not do.
  Success bar: store listing conversion, read with the listing text around
  2026-12-08 (direction, not a result, at this traffic).
  WEB PREVIEW TRAP, a third one: react-native-web's Alert is a no-op, so any
  flow behind an Alert (the delete dialog's "I cancelled it") cannot be shot.
  Patch the scratch copy's `react-native-web/dist/exports/Alert/index.js` to
  record `window.__alerts` and press the button from Playwright; never the
  repo. The local server's register limiter (10 per 15 minutes) also stops
  account making mid shoot: sign in to an existing demo account instead.
- INSTAGRAM IS CONNECTED TO vidIQ, 2026-11-13, the owner's request: account
  `@trimio.subscriptiontracker` (platformAccountId `29062187126774065`),
  OAuth, `canPublish: true`, scopes basic, content publish and manage
  insights, read off `vidiq_social_account_list` rather than reported. It is a
  professional account, which the business scopes require. THE FIRST LINK
  FAILED: a bare URL full of underscores in chat can be read as italics and
  broken, and each link is single use and short lived. Send it as a markdown
  link plus a code block copy, freshly generated. PUBLISHING IS OUTWARD
  FACING: every post still gets the owner's yes first, the connection is not a
  standing licence to post.
- INSTAGRAM BASELINE, read 2026-11-13 through vidIQ owner insights (last 30
  days, 2026-10-14 to 2026-11-13): 676 views, 383 accounts reached, 5 accounts
  engaged, 170 interactions, 0 profile link taps, 7 followers, 28 posts. Of the
  last 25 posts: 11 reels, median 22 views and 17 reach, best 150 views (the
  2026-10-23 "One question decides it" reel); 14 feed images, median 8.5 views
  and 5 reach, none above 15. ZERO shares and ZERO saves on all 25. Reel skip
  rates 57 to 87%. Read: reach is real but nothing spreads and nobody taps
  through, so Instagram has not driven installs (Play installs were flat too).
  CORRECTION, 2026-11-16: "nobody taps through" overreads that 0. Meta's
  `profile_links_taps` counts the call, email and address buttons, NOT the
  bio website link, so it says nothing about the Linktree link. Bio clicks
  are counted only by Linktree itself or by a tagged link; until one of
  those is read, the "5+ link taps" bar below cannot be measured.
  THE BIO LINK IS LINKTREE (`linktr.ee/trimio.SubscriptionTracker`), not the
  tagged site link in `marketing-links.md`, so no visit from it is attributed.
  THE FIX SENT TO THE OWNER, 2026-11-16: the tagged PLAY link, campaign
  `profile` (now the first Instagram bio row in `marketing-links.md`), so
  Play Console counts bio taps and installs by source. Not the tagged website
  link, which PostHog counts but Play Console cannot: the site's Play buttons
  carry no referrer. THE OWNER DECLINED IT, 2026-11-16 ("that link is too big
  and too sketchy ... I will leave linktree"): a long referrer URL in a bio
  reads as spam. LINKTREE STAYS. Two ways to still measure it, neither
  pursued unless the owner asks: Linktree's own click count per button (the
  "5+ link taps" bar can be read there), and the tagged Play link as the
  TARGET of the Linktree button, where nobody sees the URL.
  FOUR CAPTIONS MAKE CLAIMS THE APP DOES NOT BACK, found the same day: "The only
  thing you connect is your inbox" (2026-11-02; nothing is connected, emails are
  pasted); "Trimio watches the number ... warns you before the new amount is
  taken" (2026-10-19; a price is only known when the user edits it, nothing
  watches a provider's price); "Forward a renewal email" (2026-10-25; there is
  no forwarding address); and the German line quoted as the app's reminder,
  "Netflix verlängert sich in 3 Tagen" (2026-10-22; the app says "Netflix wird
  in 3 Tagen verlängert"). "We asked people" (2026-11-13) stands only if a real
  poll happened. Captions are edited in the Instagram app; the owner was told.
- SIX REELS FROM THE REAL APP, 2026-11-13, at the owner's request ("create the
  videos ... from and for the app"). Three ideas in English and German:
  cancel (Netflix guide), trial (the dashboard's trial card, then reminder
  settings) and paste (a receipt in, name, price and cycle out). Each opens on
  the app, not a text card, because the baseline's 57 to 87% skip came from
  reels whose first frame was text. Recipe and measured crops in
  `tools/reels/` (README, `shoot.js`, `make-specs.py`), rendered by
  `tools/make-cut.py`; a clean rerun from the committed scripts matched the
  delivered files to 0.13/255. SENT TO THE OWNER, NOT POSTED: every post still
  needs their yes. `reel-paste-de` shows the German price field as "10,99",
  which is `cab9b740` and reaches phones only with the pending `eas update`,
  so it goes out after that lands; the other five show nothing phones lack.
  Silent on purpose: Instagram's music library is only reachable in its app.
  SUCCESS BAR, the baseline's: by 2026-12-13 one reel at 500+ views or one
  share or save, and 5+ link taps in 30 days.
  FOUND WHILE MAKING THEM, fixed in `866ef328` (CI run 797, on master): the
  German Spotify guide said "Probe-Abo", the one break of the Testphase rule,
  in the app and on `/de/kuendigen/spotify`. The page is live with the Railway
  deploy; the app half rides the pending update.
  `__tests__/german-terminology.test.js` scans every German surface except the
  store listing, which uses Probeabo once on purpose.
  THE OWNER CANNOT PLAY AN MP4 SENT AS A FILE, so the reels went out as a
  private artifact page, "Trimio Reels Review"
  (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW), with players, captions
  and copy buttons. Use a page, not file cards, for anything to watch.
  THE FOUR BAD CAPTIONS ARE BAD IMAGES, read off the posts through
  vidiq_get_images, and a caption edit cannot fix a picture. All four are
  generated mockups of UI Trimio does not have: a "New price $15.99, was
  $12.99" reminder (10-19), "Your inbox is the only login you need" (11-02),
  iPhone frames with invented screens (10-25, 10-22). WORSE, the 10-26 post
  ("The notice went to spam", `De9nAy5iAzs`) carries the wordmark "DANGO", a
  brand name the image generator invented. The 10-22 carousel's slide 1 is an
  invented screen too, with true claims. Recommended: archive the five (an
  Instagram archive is restorable), the carousel is the owner's call. The 13
  posts before 2026-10-18 were NOT checked. THE LESSON is this file's
  generated video rule one level out: a generated image smears the brand as
  readily as the UI, so no generated picture shows a wordmark or a screen.
  THE OWNER REPORTED THE `eas update` DONE, 2026-11-13. Not yet read off the
  Build Info panel, so not yet a baseline.
  THE OWNER REJECTED THE SIX REELS, 2026-11-14 ("not good enough"). Agreed on
  why: stills of the app in a small box on a navy field, a 4% push as the only
  motion, the UI smaller than on a real phone, the bottom third empty. Do not
  reuse the `tools/reels/` layout for posts. The fix offered: the owner screen
  records the real app on their phone and the cut is edited full bleed.
  ARCHIVE STATE, read off the media API 2026-11-14 (archived posts drop out
  of it): the 26 Oct "Dango" post and the 19 Oct fake price reminder are
  archived. STILL LIVE with invented UI: 22 Oct "The same reminder"
  (`DezDMjcgMRn`, the German one the owner could not find), 25 Oct
  (`De6O4D7jWIa`), 2 Nov (`DfPNa4IlwU8`), and two newer ones of the same kind
  found the same day: 4 Nov `DfUTx7zG5_1` (an invented "Unused memberships
  found" screen; Trimio has no usage data) and 12 Nov `Dfo9IPcDmPx` (the
  25 Oct iPhone screen again). Every feed image from 18 Oct on is now checked;
  the 13 older posts are not.
  A PRICE RISE ALERT WAS ASKED ABOUT, 2026-11-14 ("trimio doesn't do that,
  yet! But can it be done?"), because the archived 19 Oct image promised one.
  WHAT EXISTS: the Insights tip "{{name}} may have gone up in price", which
  compares a tracked row against a catalogue row with a fresh `verified` date
  (16 rows), buried in Recommendations and cut to two tips for free users;
  and the server's "ist um 2,00 € teurer geworden" row when a user edits a
  price up. WHAT DOES NOT: anything that watches a provider. Trimio cannot see
  a bill, so the honest feature is "a service raised its public price for your
  plan", needing the verified prices served from the server (so a change does
  not wait for an `eas update`), a dashboard card with one tap to update, and
  a person checking the big services' prices. The server sends NO push: the
  app fetches an Expo push token (`lib/notifications.ts`) and nothing stores
  it, so a push would also need FCM credentials in EAS. Not built; offered.
  BUILT 2026-11-14 with the owner's yes, card and server list only (email
  and push later): `040c4b3c` and the commit before it. The dashboard shows
  one card under the totals when a tracked row is priced below its service's
  checked price (exact name, the ROW's currency, same cycle, check under six
  months old, no exchange rate): "Netflix Standard kostet jetzt mehr", with
  "Auf 17,99 € ändern" and "Mein Preis stimmt". Every account, not Premium.
  TO CHANGE A PRICE: check the provider (two sources), edit
  `backend/catalogue-prices.json` (price AND verified date), push. Railway
  deploys it and phones pick it up within about an hour, no `eas update`.
  `catalogue-prices.test.js` refuses an unknown id, a different name,
  currency or cycle, or an older date than the bundle. A NEW service still
  needs an app update: the app ignores ids it does not bundle.
  NOT YET: the add form and the first-run tiles still prefill the BUNDLED
  price, and the Insights market price tip still reads the bundle. Neither
  contradicts the card (both only ever say less), but both lag a server
  change. The 16 verified prices date from September and October.
- PHONE REMINDERS, 2026-11-14: the owner reported emails arrive and phone
  reminders do not. The app's path was read end to end and holds; the
  likely causes are on the phone (permission refused, channel muted, battery
  saving) and NOT YET CONFIRMED for the owner's phone. Fixed on the way, all
  client, on master through `e5fdf9f4`: reminders never named their channel,
  so they went to expo's "Miscellaneous" (`ad6868b4`); Build Info now prints
  `Notifications allowed`, `Reminder channel`, `Reminders queued`, `Next
  reminder` and has "Send a test reminder" (`1ae9aaa3`); Notification settings
  warns when Android blocks Trimio and offers the dialog or Android's settings
  (`ef79d2db`), since the permission was asked once, after an add, with no way
  back; the channel is named in the app's language (`e5fdf9f4`). THE NEXT STEP
  IS THE OWNER'S PANEL: those four lines and a test tap settle the cause.
  SETTLED, 2026-11-14, read off the owner's screenshot of the panel:
  `Notifications allowed: no (blocked in Android settings)`, `Reminder
  channel: on (importance 6)` (expo's HIGH), `Reminders queued: 11`, `Next
  reminder: 2026-11-15 09:00 DAZN renews tomorrow`. So scheduling works and
  ANDROID'S APP LEVEL SWITCH for Trimio is off; the OS drops every reminder.
  The crossed bell in that screenshot's status bar is the phone's silent
  mode, which mutes sound and blocks nothing. Fix is the owner's: Android
  Settings > Apps > Trimio > Notifications, or the Open Android settings
  button. A REMINDER ARRIVED ON THE PHONE, 2026-11-15, once Trimio's
  notifications were switched on in Android (owner's report, "the
  notification came", not a screenshot). So the path works end to end; the
  only fault was Android's app level switch.
  THE TEST BUTTON LIED IN EXACTLY THAT STATE: Android accepts a schedule while
  the app is blocked and shows nothing, and the panel said "A test reminder
  arrives in 10 seconds". Fixed the same evening: while blocked the panel
  shows the blocked sentence and Allow / Open Android settings instead of the
  test, and the tap re-reads the permission first
  (`__tests__/reminder-diagnostics.test.js`, fails against the old screen).
  Client only, rides the next `eas update`.
- PUBLISHED THROUGH 040c4b3c AND CONFIRMED ON A REAL DEVICE (2026-11-14),
  read off a screenshot of the Build Info panel: `App version: 1.0.4`,
  `Native build: 41`, `Channel: production`, `Runtime version: 1.0.1`,
  `Embedded launch (no OTA applied): false`, `Update ID:
  01a1db0a-2ba0-730d-98c4-b7a7bf07f500`, `Update published:
  2026-11-14T17:10:39.264Z`, `You are on the latest version.` DIFFERENT ID
  AND LATER than `01a1d160-...` at 2026-11-12T20:08:21.635Z (the 2026-11-13
  publish the owner reported was never read; this one carries it too).
  Timestamp cross-check: `cf3ec625` was committed 17:03:12Z and reached master
  minutes later, `1c4444e5` not until 17:14:35Z, after the publish, so the
  tree was `cf3ec625` or `74886d74`; both are docs and tools only, and the
  last client commit is `040c4b3c`, which names the baseline. The panel's four
  reminder lines are themselves proof the bundle landed: they exist only from
  `1ae9aaa3`. WHAT WENT OUT across `6368c438..040c4b3c`, 15 client files: the
  reminder channel and Build Info diagnostics, the blocked notifications
  warning, the price rise card, the cancel moment, the first three line,
  money in both languages and the German Spotify terminology fix.
  `needs_native_build.py 6368c438` said OTA IS ENOUGH. THE PLAY SCREENSHOTS
  can be uploaded now: what they show is on phones.
- A PILOT REEL MADE WITH HIGGSFIELD, 2026-11-14, at the owner's request ("use
  higgsfield to help you create the reels"), after the six reels were rejected.
  The person is generated (her phone screen never in shot), the app is the
  real app recorded full screen, and the mood turns from frustrated to happy
  once Trimio has the answer (the owner's direction). Cancel Amazon Prime, EN
  and DE, 14.7 s, on the review page
  (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW), each downloadable with
  or without its music (an instrumental from Higgsfield's elevenlabs model,
  about 2 credits). Cost 176 of 1010 credits. Method and traps in
  `tools/reels/README.md`, "The second method": the model drew an iPhone and
  then a phone brand's logo before a blank black case fixed it, and the
  Netflix guide names Apple. Higgsfield jobs: opening shot final
  `1c95bdfb-6891-4ede-a611-850fb3fadda8`, happy shot final
  `2bdcac58-31d7-4ed4-bf95-f89c4be6bbea`; reuse them as references for the
  next reels so it is the same woman.
  THE ENGLISH ONE IS POSTED, 2026-11-14, on the owner's "post it" to the
  draft shown: English with music, regular Reel, Instagram's AI label ON
  (`isAiGenerated`, which cannot be changed after posting), through
  `vidiq_instagram_publish_reel`, which answered PUBLISHED with
  https://www.instagram.com/reel/DfushsQjuGn/ (media `18455392387123340`).
  THE AI LABEL IS THE RULE FOR EVERY REEL WITH A GENERATED PERSON: Meta asks
  for it on realistic generated video, and YouTube asks for its "altered or
  synthetic content" box. vidIQ's YouTube upload has no field for that box,
  so YouTube goes up PRIVATE (the owner's choice), the owner ticks the box in
  YouTube Studio, then makes it public. The German one goes 2 to 3 days later.
  A LEFTOVER vidIQ DRAFT, `c06ef544-6043-4487-b7dd-84941ebe7eae`, holds an
  Instagram destination for the SAME video (publication
  `e465afc5-be41-483e-ae66-cc4d94828960`) and a draft cannot drop one. Never
  publish it whole: that posts the reel twice. It is dead weight now; leave
  it unpublished.
  `vidiq_connect_youtube_channel` gives the owner a sign in link, and it
  EXPIRES WITHIN MINUTES (the owner's reading, 2026-11-15, after three died).
  The first was re-sent in a later reply instead of made fresh; two more died
  waiting while the owner set up the channel. What worked: generated only
  once the owner was ready, sent ONLY as a code block to copy (no clickable
  link), opened at once. Do that every time.
  THE TRIMIO YOUTUBE CHANNEL IS @gettrimio, `UCfVu2GhQf1cSnq9RsRzkFiA`, a
  Brand Account channel the owner created 2026-11-15 and connected to vidIQ,
  read off `vidiq_social_account_list`. vidIQ ALSO lists the owner's PERSONAL
  channel (their own name, 0 videos), connected by mistake on 2026-11-14:
  NEVER POST TRIMIO THERE, private or not. Always pass the @gettrimio id.
  THE AMAZON PRIME SHORT IS ON IT, 2026-11-15, on the owner's "yes, post it"
  to the draft shown: a NEW YouTube-only draft (`4ef18c14-...`), English
  with music (the Instagram file), PRIVATE, Howto & Style, description says
  "link on the channel page" because links in a Short's description cannot
  be tapped. https://www.youtube.com/watch?v=wLj0djy-DME, status completed.
  THE AI DISCLOSURE IS NOW CALLED "Uso de IA" ("AI use") in the video's
  details, YouTube's 2026 rename of "Altered content"; "Contenido alterado"
  no longer exists, which cost the owner a search. Answer Sí for a generated
  person. SET BY THE OWNER, 2026-11-15 (their report; the API does not
  expose it). THE SHORT IS PUBLIC, read off `vidiq_get_videos_by_ids`:
  publishedAt 2026-11-15T10:11:51Z, title "How to cancel Amazon Prime
  membership in 4 steps" (changed from "... Prime in 4 steps" because
  vidIQ put "how to cancel amazon prime membership" near 6,500 searches a
  month against under 750 for the bare phrase; rough estimates).
  THE CHANNEL LINKS ARE UP, 2026-11-15, READ OFF the public channel page
  (ytInitialData of `www.youtube.com/@gettrimio`): the header link is the
  Play link exactly as below, then "and 2 more links", both site links
  carrying `utm_source=youtube`. `www.youtube.com` was added to the Default
  environment's allowed hosts that day, at the owner's request, so a
  sandbox can read public YouTube pages with curl now (no other YouTube
  host is allowed). Three, in this order, under Personalización >
  Perfil > Enlaces: "Get Trimio on Google Play" (the Play link tagged
  `utm_source=youtube`, `utm_campaign=channel`, see `marketing-links.md`),
  then the English and the German site with `utm_source=youtube`. A Short's
  own description and comment links cannot be tapped, so this is the only
  way in, and both Shorts' "link on the channel page" is now true. Play
  first because the app is Android only. SUCCESS BAR: one install tagged
  youtube / channel in Play Console by 2026-12-15; none once the Shorts pass
  about 1,000 views together means viewers are not reaching the channel,
  and the link is not the problem.
  A ONE TIME REMINDER EXISTS, with the owner's explicit yes on 2026-11-15
  ("yes, set the reminder for 22 November"): `send_later` into the session
  that posted the Short, `trig_01Kj8cRPJ2dFSPugwgdpAqr6`, fires ONCE at
  2026-11-22T09:00Z (10:00 Berlin). It reads the Short's first week through
  vidIQ, sends the owner a push notification with the headline numbers,
  and records them here. It disables itself after firing.
  IT FIRED 2026-11-22T09:00Z and was read 2026-11-23 (the session was idle
  in between). THE SHORT'S FIRST WEEK, `vidiq_get_videos_by_ids`: 110 views,
  1 like, 0 comments after 8 days. Its Instagram twin (`DfushsQjuGn`, owner
  insights): 100 views, 88 reached, 4 likes, 0 shares, 0 saves, average watch
  4.6 s of 14 (33%), skip rate 58.4%. Viewed versus swiped away on YouTube is
  not in vidIQ; it lives in Studio > Contenido > the Short > Analíticas.
  READ AGAINST THE 60% LINE (a rough rule, set 2026-11-15): Instagram sits just
  under it, so the opening second is borderline, not failed. Against the story
  reels the same day it is the weaker format: Part 2 750 views, Part 3 313,
  Part 1 20 (YouTube), and Part 1's Instagram skip rate was 45.7%. So the
  story format (people, a line of dialogue as the hook, the real app cut in)
  is the one to keep; a guide on its own is not. Push notification sent.
  THE SAME READ SHOWED PARTS 4 AND 5 PUBLIC: Part 4 since
  2026-11-19T12:48:16Z (100 views), Part 5 since 2026-11-20T10:45:04Z (55).
- THE STORY REEL, "We only pay for Netflix", 2026-11-15, approved by the
  owner ("Is ready to be posted!"). A couple on a sofa: he says they only
  pay for Netflix, she lists four more, the real app adds them up (Disney+
  added, dashboard 90,86 a month, 1.090,32 a year for 5), he: "A year?".
  27.5 s, English, test quality takes (480p enlarged): the owner chose NOT to
  spend 336 credits sharpening; the bar to revisit is 500 views or one
  share or save in 30 days. Built by `tools/reels/story/` (README items 8 to
  14). The ending stops before his overacted jaw drop, the owner's catch.
  YOUTUBE: uploaded PRIVATE to @gettrimio 2026-11-15,
  https://www.youtube.com/watch?v=g4iHBnntRrM (vidIQ post
  `755a68dd-46ae-48e8-9840-b487718d9f5f`), title "We only pay for Netflix"
  (then she counted), Howto & Style. PUBLIC since 2026-11-15T16:36:04Z, read
  off `vidiq_get_videos_by_ids`; the owner also shortened the title to "We
  only pay for Netflix" and dropped "Then she counted." from the description.
  "Uso de IA" = Sí is NOT confirmed (the owner did not say, and the API does
  not expose it).
  INSTAGRAM: POSTED 2026-11-16 on the owner's "the Instagram video, you can
  post it": https://www.instagram.com/reel/DfziBqkk5Zq/ (media
  `17940363324127181`), PUBLISHED per `vidiq_instagram_publish_reel`. The
  owner named no file, so the FREE SHARPENED one went up, as the review page
  recommended (same cut frame for frame; vidIQ upload
  `39e722d0-693d-4b5d-9c82-25c22f154a1d`), not the draft quality upload
  below. So Instagram carries the sharpened picture and YouTube the draft.
  THAT POST WAS A MISREAD: the owner answered "The two should be on YouTube
  first. In Instagram not yet!" The "you can post it" named no platform and
  was read as Instagram. At that point the reel had 22 views and 1 like, and
  its live caption no longer carried "Then she counted." (edited after
  posting; by whom is not known). NO TOOL HERE DELETES OR ARCHIVES an
  Instagram post, so taking it down is the owner's, in the Instagram app;
  recommended: delete it and post it again once both parts are public on
  YouTube, since an archived reel restored later keeps its old date.
  THAT RECOMMENDATION IS WITHDRAWN: THE REEL STAYS, the owner's call on
  2026-11-16 ("why would I need to delete the number 1 in Instagram? Has
  already have +130 views!"). Read off owner insights the same evening: 132
  views, 112 reached, 3 likes, 0 comments, 0 shares, 0 saves, skip rate
  45.7% (the account's lowest yet; the baseline ran 57 to 87%), average watch
  7.9 s of 27. The order below now applies from Part 2 on.
  YOUTUBE FIRST, THEN INSTAGRAM is the owner's order for this series: both
  parts public on YouTube before either goes to Instagram. And a go-ahead
  that names no platform is not one: ask which platform before posting.
  Account 29062187126774065, regular Reel, `isAiGenerated: true`, this
  caption verbatim:
  "We only pay for Netflix." Then she counted.
  Trimio adds up every subscription you track, shows what they cost you in a year and reminds you before each one renews. What's your number?
  Free on Google Play, link in bio.
  #subscriptions #personalfinance #budgeting #savemoney #moneytips
  The draft quality upload, `b9766023-8c3d-46d7-8c93-d2071bc2a643`, was
  NOT used. Post with `vidiq_instagram_publish_reel` (the draft tool cannot
  set the AI label). Nothing was scheduled to post it.
- PART 2 OF THE STORY REEL, "he cancels the gym", 2026-11-15, at the owner's
  request ("do the third video as well"). NOT APPROVED, NOT POSTED: on the
  review page (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW) waiting for
  the owner's yes. 19.5 s, English. It continues the sofa scene with two
  Seedance forward extensions of take B. THE FIRST VERSION GAVE HIM A NEW
  FACE, the owner's catch on 2026-11-16 ("is another man, shouldn't be the
  same man?"): in ext1 `5f19b2c5-...` his head left the frame at 0.4 s and
  came back as somebody else (README item 20), and ext2 `181635ad-...` (and
  the scowling `bc514b40-...` before it) inherited him. REDONE THE SAME DAY
  at the owner's yes ("Should be the same. Consistency."), 54 credits, with
  him directed upright and his face in view: ext1
  `b9ac2713-2498-4253-b452-ae51aec3edf0` ("Fine. I'm cancelling the gym." /
  "You won't." / "Give me the phone." / "Done.") and ext2
  `7e6a14bd-61a1-4996-aeea-9eb714f72a01` ("359 euros?" / "A year." / "So...
  Lisbon?" / "Lisbon."), with the real app between (Gym, Delete, the card
  "Gym marked as cancelled, €358.80 a year you keep"). CHECKED BEFORE
  CUTTING, not after: face crops of every take against Part 1, including
  Part 1's own turned pose (take B at 1.5 s) for the shots where he turns to
  her; same man throughout. Part 2 cost 132 credits in all (78 rejected, 54
  kept). ON YOUTUBE, PRIVATE, 2026-11-16, on the owner's "yes for YouTube":
  vidIQ draft `4f6f534e-2626-45a3-b15c-6725a51a181a` (revision `b013254f`)
  published to @gettrimio, status completed,
  https://www.youtube.com/watch?v=bP9n0L-1_Us, Howto & Style, title "He
  finally cancelled the gym", the sharpened file (upload
  `9638ee4e-c7c8-4fa1-98be-d60ea4c03ab7`). PUBLIC SINCE 2026-11-16T18:39:02Z,
  read off `vidiq_get_videos_by_ids`; "Uso de IA" set to Sí (owner's report,
  the API does not expose it). So both parts are public on YouTube, which is
  the owner's condition for Instagram. NOT ON INSTAGRAM YET, and not until
  the owner says so naming Instagram. The caption proposed for it, passing
  `caption.py` (READY, one ask, the search phrase in the feed window) and
  `check_copy.py`:
  Part 2: he actually cancelled the gym.
  Trimio is a subscription tracker: mark one as cancelled and it shows what you keep in a year.
  Part 1 is on our profile. Free on Google Play, link in bio.
  #subscriptions #personalfinance #budgeting #savemoney #moneytips
  The question Part 1 asked ("What's your number?") is dropped: it drew 0
  comments, and two asks is none. Recommended timing: two to three days
  after Part 1's Instagram post (2026-11-16T14:10Z), so the two do not
  compete for the same viewers. Built by `tools/reels/story/record-cancel.js` and
  `assemble-part2.py`; README items 15 to 19. THE DIALOG IS NOT IN THE
  FOOTAGE: the web preview cannot draw Android's "I cancelled it" dialog, so
  the cut goes from the Delete tap to the card, whose text says "marked as
  cancelled". Proposed caption and YouTube title ("He finally cancelled the
  gym") are on the page; post two or three days after Part 1.
  THE OWNER SAID INSTAGRAM, TOMORROW, 2026-11-16 ("About the video for
  Instagram, should be post tomorrow!"), after the caption above was shown:
  so Part 2 goes to Instagram on 2026-11-17 with that caption,
  `isAiGenerated: true`, regular Reel, the sharpened file. vidIQ cannot
  schedule a post, and nothing scheduled is created without asking, so it
  is posted when the owner opens the session that day or on a one-time
  `send_later` they say yes to.
  THE OWNER SAID YES TO THE ONE-TIME POST, 2026-11-16 ("you can make it even
  earlier. not a problem."): `send_later` `trig_01GQy8Cut5TJYTWJ4LMZYscZ`,
  "Post Part 2 reel to Instagram", fires ONCE at 2026-11-17T14:00Z (15:00
  Berlin, the time of day Part 1 went out and about 24 hours after it), read
  off the tool's answer. When it fires: check no Part 2 reel is already live,
  refresh vidIQ upload `9638ee4e-c7c8-4fa1-98be-d60ea4c03ab7` (checked the
  same evening: 19.53 s, 1080x1920, 6,006,865 bytes, byte for byte the
  corrected `part2r` sharpened file, NOT the first version with the other
  man), publish with the caption above and `isAiGenerated: true`, send ONE
  push notification with the link or the error, and record it here. It
  disables itself after firing. NOT YET FIRED.
  ITS CAPTION WAS REPLACED THE SAME EVENING, on the owner's "Yes ! Update
  it." to the keyword based rewrite: `update_trigger` swapped only the
  caption, time unchanged, and its answer was read back. The caption above
  is superseded; the scheduled post now carries this one verbatim:
  Part 2: was his gym membership a waste of money? He finally cancelled it.
  Cancel subscriptions you don't use and see what you keep. Trimio is a subscription tracker: mark one as cancelled and it shows the yearly amount. Here it was €358.80 a year.
  Part 1 is on our profile. Free on Google Play, link in bio.
  #cancelsubscriptions #gymmembership #subscriptions #personalfinance #savemoney
  PART 2's FIRST DAY ON YOUTUBE, read 2026-11-17 12:17Z, 17.6 hours after it
  went public: 747 views, 4 likes, 0 comments (`vidiq_get_videos_by_ids`), and
  the owner's Studio screenshot a little earlier: 742 views, 1.1 hours watched,
  average view 0:11 of 0:20. THE BEST POST TRIMIO HAS HAD on either platform:
  Part 1's Short had 16 after 44 hours, the Amazon Prime Short 66 after 50, the
  best Instagram reel 150. THE OWNER READ IT AS THE KEYWORD TITLE WORKING. The
  evidence says the SHORTS FEED sent it: the Studio curve is flat for three
  hours, climbs steeply from about hour 4 to 6.5, then goes flat (a feed test
  batch, not search, which trickles); Part 1 got a keyword title the same day
  ("Forgotten subscriptions", about 5,000 searches a month) and stayed at 16;
  and about 4,100 searches a month cannot deliver 700 views in two hours to a
  new channel. The flat line is the feed declining to widen it. 1.1 hours over
  742 views is 5.3 s a view on a 20 s Short, so many of those views swiped
  past early (views count from the first frame since 2026-08-27). Traffic
  sources were empty through the API the same day (it lags about two days)
  and the stayed to watch report needs the vidIQ browser extension, which is
  not connected; the owner can read both in Studio (Alcance > traffic source
  types; the Short's stayed to watch versus swiped away card). WHAT DIFFERS
  FROM PART 1, any of which could be the cause and none is proven at n = 3: it
  opens on a line of dialogue and a conflict, it is 8 s shorter, its YouTube
  file is the sharpened one (Part 1's is the draft), the gym is a broader topic,
  and it went out in the European evening. Keep keyword titles (free, long
  tail); do not credit them with this. THE NUMBER THAT MATTERS NEXT: the three
  Shorts total 829 views, near the 1,000 at which no Play install tagged
  `youtube` / `channel` means viewers are not reaching the channel page.
  PART 2 IS ON INSTAGRAM, posted about 12:30Z on 2026-11-17 at the owner's
  word ("Upload the second video on Instagram"), ahead of the scheduled 14:00
  post, which was DISABLED first (`trig_01GQy8Cut5TJYTWJ4LMZYscZ`, enabled
  false, kept rather than deleted) so it cannot post a second copy.
  https://www.instagram.com/reel/Df17khHDlNf/ (media `18138282836501617`),
  PUBLISHED per `vidiq_instagram_publish_reel`: regular Reel,
  `isAiGenerated: true`, the keyword caption above verbatim, upload
  `9638ee4e-...` checked first at 19.53 s, 1080x1920, 6,006,865 bytes. The
  double post check found no gym reel, but it found TWO REELS this session did
  not post, from the same morning: 09:04Z "The yearly charge does not warn
  you..." and 10:04Z "Yearly subscriptions don't warn you...". So three reels
  went out within three and a half hours; read Part 2's numbers against that.
- PART 3 OF THE STORY REEL, "the trial in the kitchen", 2026-11-17, at the
  owner's request ("The same woman and man, different dialogue, different
  place, but about trimio", credits kept low). The couple in their kitchen the
  next morning; her Trimio shows his YouTube Premium trial ending tomorrow
  (the real dashboard card cuts in under "The free month. Then it's
  €14.99."), "Cancel it.", the real row, "How to cancel" and the four steps,
  then "How did it know?" / "I added it when you signed up." / "Add the rest
  of mine." / "Add them yourself." The joke keeps the claim to what Trimio
  does: it knows what you add. 22.6 s with the end card, sharpened free.
  81.5 CREDITS: start frame 0.5, take A `60f6142d-...` 30, take B
  `811384b9-...` 24, and 27 WASTED on a retake: a pitch check read two of his
  lines as hers, the retake was worse, and speaker embeddings then showed
  take A was right all along. Recorded as README items 21 to 26 with the tools
  (`who-speaks.py`, `stills-part3.js`, `assemble-part3.py`). The guide's note
  names Apple and cannot scroll away, so the steps are a crop from below it.
  CAPTION (keyword research first: "how to cancel youtube premium free trial"
  about 8,300 a month, "subscription trap" about 24,900), passing caption.py
  and check_copy.py:
  Part 3: how to cancel a YouTube Premium free trial before it charges you.
  Trimio reminds you the day before a free trial turns into a charge, and shows how to cancel YouTube Premium in four steps. You add each trial when you start it, no bank login.
  Parts 1 and 2 are on our profile. Free on Google Play, link in bio.
  #freetrial #subscriptiontrap #cancelsubscriptions #youtubepremium #savemoney
  ("the day before" is the scheduler's own rule: 09:00 the day before a
  trial ends, `lib/notification-scheduler.ts`.)
  SCHEDULED FOR INSTAGRAM AT THE OWNER'S WORD ("schedule the third for
  Instagram tomorrow"), which names the platform and is the consent the
  scheduling rule asks for: `send_later` `trig_01BjGYp1RZ22eLJYRzwfHDSW`,
  "Post Part 3 reel to Instagram", fires ONCE at 2026-11-18T14:00Z (15:00
  Berlin), read off the tool's answer. It posts vidIQ upload
  `884c6f39-6709-424b-b8f8-29073519c200` (checked 2026-11-17: 22.63 s,
  1080x1920, 9,126,563 bytes, the sharpened cut) with the caption above and
  `isAiGenerated: true`, after a double post check and a size check, then
  sends ONE push notification with the link or the error. It disables itself
  after firing. NOT YET FIRED. The owner had not seen the cut when it was
  scheduled; it is on the review page, and saying so in the session before
  then stops it (the prompt checks first).
  YOUTUBE FIRST AFTER ALL, the owner's correction the same evening: "should
  be posted 1 day after is published on youtube so to speak. you can post it
  on youtube". So the series order holds: Instagram goes about a day after
  YouTube makes it public. ON YOUTUBE, PRIVATE, 2026-11-17 about 18:00Z: vidIQ
  post `999a6d2d-c132-498c-817b-3ab9fe80b214` (publication `c7557571-...`) to
  @gettrimio, status completed, https://www.youtube.com/watch?v=7Z1BJQQsmno,
  title "How to cancel YouTube Premium free trial before it charges you",
  Howto & Style, the sharpened file, description ending "link on the channel
  page". The owner sets "Uso de IA" to Sí and makes it public.
  THE SCHEDULED INSTAGRAM POST NOW WAITS FOR THAT: its prompt was updated with
  `update_trigger` (time unchanged, 2026-11-18T14:00Z, read back) to look up
  7Z1BJQQsmno with `vidiq_get_videos_by_ids` first and post only if it is
  public. MEASURED while private: that call answers "Could not find any of the
  requested YouTube videos", so a private Short reads as not found, and the
  post then waits and sends one push notification instead. A plain curl of
  the watch page is NOT a usable check from here: www.youtube.com answered a
  302 to google.com/sorry (its bot wall) on 2026-11-17.
  THE OWNER ASKED, SAME MESSAGE, WHETHER THE NEXT ONE CAN KEEP THIS QUALITY ON
  FEWER CREDITS. Part 3 without the wasted retake was 54.5 credits; the cheap
  levers are in the reply and in README items 21 to 26: no retake on a pitch
  reading (use who-speaks.py), shorter generated takes (3 credits a second),
  more of the runtime carried by the real app, which is free, and the free
  upscaler instead of a paid finish.
  PART 3 IS PUBLIC ON YOUTUBE since 2026-11-17T18:11:15Z, read off
  `vidiq_get_videos_by_ids` (22 views that evening), so the scheduled
  Instagram post's YouTube check passes when it fires. "Uso de IA" is not
  exposed by the API and was not confirmed.
  PART 3 IS ON INSTAGRAM, posted 2026-11-18 about 10:25Z at the owner's word
  ("upload the instagram video that we said yesterday that needs to be today
  posted"), ahead of the scheduled 14:00Z post, which was DISABLED first
  (`trig_01BjGYp1RZ22eLJYRzwfHDSW`, enabled false, kept, not deleted) so it
  cannot post a second copy. https://www.instagram.com/reel/Df4Rw0vDpRa/
  (media `18399232714166215`), PUBLISHED per `vidiq_instagram_publish_reel`:
  regular Reel, `isAiGenerated: true`, the caption above verbatim. Checked
  first: the YouTube Short public since 2026-11-17T18:11:15Z (46 views at
  posting), no "Part 3:" reel on the account, and upload `884c6f39-...` at
  22.63 s, 1080x1920, 9,126,563 bytes.
- PART 4 OF THE STORY REEL, "he adds his own", 2026-11-17, at the owner's word
  ("the next one should be done then"). Straight on from Part 3's last line:
  "Fine. How do I add mine?" / "Paste the confirmation email." / the real
  app's paste fills in Amazon Prime, 8.99, Monthly / "It filled it all in." /
  "And no bank login." / "Okay, that was easy." 12.4 s plus the end card.
  36 CREDITS, against 81.5 for Part 3: ONE Seedance 2.5 forward extension of
  Part 3's take B, job `75c2b3bd-c64b-489c-9212-0741adc07236`, with no start
  frame and no face or voice references. Words checked with Whisper base.en,
  speakers with who-speaks.py (his lines 0.76 to 0.87; hers ahead by 0.11 and
  0.10, the tie line, so the mouths were read on the final frame sheet: hers
  move, his are shut). Built by `tools/reels/story/record-paste.js` and
  `assemble-part4.py`; README items 27 and 28. The pasted email is demo text
  at the catalogue's checked price; nothing was saved.
  NOT POSTED AND NOT SCHEDULED. On the review page
  (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW) with this caption,
  passing caption.py and check_copy.py:
  Part 4: how to get all of your subscriptions under control, one pasted email at a time.
  Trimio is a subscription tracker: paste a confirmation email and it fills in the name, the price and how often you pay. No bank login.
  Parts 1 to 3 are on our profile. Free on Google Play, link in bio.
  #subscriptiontracker #subscriptions #personalfinance #moneytips #savemoney
  YouTube title proposed: "How to get all of your subscriptions under
  control: just paste the email". YouTube first, at the owner's word.
  THE FREE UPSCALER CUT THE LAST FRAMES OFF EVERY TAKE, found on this one:
  its final mux passed `-shortest` against the take's own audio, which runs
  short of the picture (11.94 s against 12.00 s), so 5 of 288 frames went.
  Only from the END (middle frames matched the original at offset 0, so no
  lip drift). Part 3's cuts stop before the lost frames; Part 4 loses 0.13 s
  inside its closing hold; Parts 1 and 2 were not rechecked, and at worst
  their closing hold is 0.2 s shorter. `-shortest` is gone from
  `upscale_video.py`; measured, the same mux then keeps 288 of 288.
  ON YOUTUBE, PRIVATE, 2026-11-18, at the owner's word ("youtube part 4 and
  5 as private, i will post it later myself"): vidIQ draft
  `91017d7b-ade2-4e82-a316-6980aaf8586c` (revision `dbc47a00`) published to
  @gettrimio, status completed, https://www.youtube.com/watch?v=hrSGbxiGt9Q,
  the sharpened file. The OWNER makes it public and sets "Uso de IA" to Sí.
  Read as not public right after (`vidiq_get_videos_by_ids` answers "Could
  not find"). Instagram follows about a day after it is public, on the
  owner's word naming Instagram.
- PART 5 OF THE STORY REEL, "Netflix went up", 2026-11-18, at the owner's
  word ("do the videos as we spoke and also, a bit comedy or funny as well.
  keep the people engage!"). The funny one, same kitchen, straight on from
  Part 4: "Netflix went up!" / "Two euros." (over the real price card) / "It
  feels personal." / "So cancel it." / a frozen beat / "I'll just update the
  price." (the real tap on "Update to €15.99") / "Coward." The joke is on
  him, never on the app: the card does what the feature does. 12.3 s plus
  the end card, sharpened free (288 of 288 frames kept).
  36 CREDITS: one Seedance 2.5 forward extension of Part 4's take, job
  `a1bdc176-1677-4857-8b39-2484c00ea02f`, no start frame, no retake.
  Whisper small.en heard every line (base.en misheard three short ones);
  who-speaks.py settled the last two and a mouth sheet the first four. Built
  by `tools/reels/story/make-demo-account-part5.js`, `record-price.js`
  (`REEL_TZ=Europe/Berlin` so the card says "Good morning") and
  `assemble-part5.py`; README items 29 to 31. The tracked 13.99 is the
  character's own price; the card's 15.99 is the catalogue's checked Netflix
  Standard DACH price (2026-09-05), under six months old until 2027-03-05.
  NOT POSTED AND NOT SCHEDULED. On the review page
  (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW, version 17) with this
  caption, passing caption.py and check_copy.py:
  Part 5: his Netflix subscription went up, and he still won't cancel it.
  Streaming price increase? Trimio checks the prices you track against its list of checked prices and tells you when one costs more now. One tap updates it. No bank login.
  Parts 1 to 4 are on our profile. Free on Google Play, link in bio.
  #netflix #streaming #subscriptiontracker #subscriptions #savemoney
  YouTube title proposed: "Netflix subscription price increase? He still
  won't cancel it" (keyword "streaming price increase", about 3,500 a month,
  competition 37). Order: Part 4 to YouTube first; YouTube before Instagram
  for each part, and only on the owner's word naming the platform.
  ON YOUTUBE, PRIVATE, 2026-11-18, the same word as Part 4: vidIQ upload
  `4ed88fad-43a5-4d88-8dd1-1c3bc372030f` (14.93 s, 1080x1920, 4,890,210
  bytes, byte for byte the review page file), draft
  `dd0fa0e8-0a21-4f5b-9742-8b7a0451a930` (revision `518f83bb`) to @gettrimio,
  status completed, https://www.youtube.com/watch?v=82s07QweNdw, title
  "Netflix subscription price increase? He still won't cancel it", Howto &
  Style, description ending "link on the channel page". Read as not public
  right after. The OWNER makes it public and sets "Uso de IA" to Sí; NOT ON
  INSTAGRAM, and not until the owner says so naming Instagram.
- PART 6 OF THE STORY REEL, "the gym paid for the coffee", 2026-11-18, at the
  owner's word ("for the next video, number 6, in another location same
  people"). The Lisbon trip Part 2 ended on: a cafe terrace, a month later.
  "The gym paid for this trip." / she checks (the real Cancelled screen,
  "€29.90 avoided, 1 charge so far") / "€29.90 so far." / "So… the coffee." /
  "The coffee." / "To the gym." x2, a toast. The joke is on him, never on the
  app: the screen only counts a charge once its date has passed. 11.4 s plus
  the end card (14.0 s), sharpened free (265 of 265 frames kept).
  33.5 CREDITS, no retake: start frame `268123d1-57ab-4963-a673-2568752886d8`
  (0.5) and one `omni_reference` take `9b6e7df8-e400-47c5-83d9-705d990f53aa`
  (33), item 21's recipe with the same five reference ids. Whisper small.en
  heard all six lines as written; speakers clear on four, her two short ones
  settled on a mouth sheet. The €29.90 is the server's own count for a Gym
  cancelled 33 days before recording (backdated by SQL to the story's
  timeline; the figure itself is never typed). Built by
  `make-demo-account-part6.js`, `record-cancelled.js` and `assemble-part6.py`;
  README items 32 to 34.
  NOT POSTED AND NOT UPLOADED. On the review page
  (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW, version 19) with this caption,
  passing caption.py (READY) and check_copy.py:
  Part 6: you cancel subscriptions to save money, so what has the gym paid for so far?
  Trimio is a subscription tracker: mark one as cancelled and it counts every charge you have avoided since, once its billing date has passed. One month after the gym: €29.90. The coffee is on the gym.
  Parts 1 to 5 are on our profile. Free on Google Play, link in bio.
  #cancelsubscriptions #savemoney #subscriptiontracker #personalfinance #lisbon
  YouTube title proposed: "Cancel subscriptions to save money? The gym paid
  for the coffee" ("cancel subscriptions" about 13,800 a month, competition
  49; every gym phrase is under vidIQ's floor). "Parts 1 to 5 are on our
  profile" is true only once Parts 4 and 5 are on Instagram, so Part 6 goes
  after them. YouTube first, on the owner's word naming the platform.
- PART 7 OF THE STORY REEL, "still paying for Tinder?", 2026-11-23, at the
  owner's word ("the best hook ever and be catchy as well. Also using less
  tokens keeping the quality!"). Same terrace, straight on from Part 6's
  toast: "You're still paying for Tinder?" (from 0.15 s; the take's first
  0.8 s is cut) / he freezes / "That's from before we met!" / the real
  dashboard, Tinder "Due tomorrow" first under Upcoming / "It renews
  tomorrow." / "I forgot it existed." / "Trimio didn't." The claim stays
  inside the app: he added the row himself, €14.99 is his own price, and a
  reminder comes before the renewal. 8.6 s plus the end card, sharpened free.
  27 CREDITS, the cheapest part: ONE Seedance 2.5 forward extension of Part
  6's take, job `47149e28-3c8b-4f50-8bf4-4307541680ef`, no start frame, no
  references, no retake. The hook scored 77.8 STRONG on hookscore.py (used
  to drop weak ones, never to choose). Whisper small.en heard every line
  ("It renews tomorrow" as "It's news tomorrow", the same sounds); her two
  lines tied on who-speaks.py and were settled on a mouth sheet. Built by
  `make-demo-account-part7.js`, `shoot-still.js` and `assemble-part7.py`;
  README items 35 to 37.
  NOT POSTED AND NOT UPLOADED. On the review page
  (https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW) with this caption,
  passing caption.py (READY) and check_copy.py:
  Part 7: he's still paying for Tinder. Forgotten subscriptions renew whether you remember them or not.
  Trimio is a subscription tracker: add a subscription once and it reminds you before it renews, even after you've forgotten it exists. No bank login.
  Parts 1 to 6 are on our profile. Free on Google Play, link in bio.
  #forgottensubscriptions #subscriptiontracker #cancelsubscriptions #savemoney #moneytips
  YouTube title proposed: "Forgotten subscriptions: he's still paying for
  Tinder" ("forgotten subscriptions" about 5,000 a month, competition 44;
  every Tinder phrase is under vidIQ's floor). Goes after Part 6, YouTube
  first, on the owner's word naming the platform.
- A FREE UPSCALER REPLACES HIGGSFIELD'S PAID FINISHING, 2026-11-15, the
  owner's yes to the test. `tools/reels/upscale/` (README there) runs
  Real-ESRGAN's small video model on the session's CPU through ONNX Runtime,
  rebuilt from the published weights because PyTorch cannot be installed:
  zero credits, about 3 s a frame, 14 minutes a 10 s take, against 336
  credits Higgsfield quoted to finish Part 1's two takes. Part 1 rebuilt with
  the committed `assemble.py` on the upscaled takes is the same 27.53 s, frame
  for frame in time; sharper eyes, hair, knit and sofa fabric, skin slightly
  smoother. Denoise strength 0.5 (Real-ESRGAN's default), because 1.0 made
  faces waxy. Measured shimmer in a still area: 0.12/255 a frame against 0.09
  now, faces unchanged. NOT COMPARED with Higgsfield's paid finish, which
  re-renders rather than sharpens. The owner has not yet chosen which Part 1
  file goes to Instagram; the page recommends the sharpened one.
  WHISPER FOR CHECKING DIALOGUE works offline: sherpa-onnx from PyPI plus
  `sherpa-onnx-whisper-tiny.en` from k2-fsa/sherpa-onnx's GitHub releases
  (Hugging Face and alphacephei.com are refused here).
- REVERSE-API-ENGINEER IS INSTALLED IN THE CLOUD CONTAINER ONLY, 2026-11-14,
  at the owner's request (a GitHub card: kalil0321/reverse-api-engineer,
  "Turn websites into APIs", MIT). It drives a browser through a site, records
  the network traffic and has a model write a client for the site's private
  API. READ FIRST: no telemetry; the only outbound calls are a PyPI version
  check and the model. `uv tool install "reverse-api-engineer==0.15.0"`, its
  skill copied to `~/.claude/skills/reverse-api-engineer`, and
  `~/.reverse-api/config.json` set to `agent_provider: "auto"` (headless
  Playwright, keeps a HAR), because the default `chrome-mcp` needs a Chrome
  with a person at it. `agent --dry-run --headless` passes. IT VANISHES WITH
  THE CONTAINER, like the skill packs. NOT YET RUN FOR REAL: whether the
  Claude SDK inside it finds a login without ANTHROPIC_API_KEY is unknown,
  and the sandbox's egress policy blocks most real sites, so a capture here
  only works on an allowed host. Use only on sites Trimio may access, within
  their terms; a HAR holds cookies and tokens and never goes in a commit.
- THE REVERSE TRIAL IS BUILT, 2026-11-07, the owner's choice (see the
  pricing entry). Every NEW account, email or Google, gets 14 days of Premium
  with no card, written into `bonus_premium_until`, so every Premium check on
  the server (all read `is_paid OR bonus_premium_until > NOW()`) covers it
  untouched, and a referral redeemed during it stacks after it.
  `users.trial_started_at` marks the cohort. Accounts from before the deploy
  get nothing; nothing is backfilled.
  `PREMIUM_TRIAL_DAYS` IN RAILWAY sets the length, default 14, 0 switches it
  off for new accounts with no deploy, a typo warns and uses 14.
  `/api/admin/funnel` reports `trial: { started, active, paid }` per window,
  which is the success bar: `paid` at least 1 in 15 of `started`, read 30 days
  after signups. `paid` counts is_paid, which test purchases also set.
  THE APP NEEDED A SECOND QUESTION, "is there a purchase behind it", because
  isPaid is also true for free Premium. formatUser now sends `hasPaidPlan`
  (`!!is_paid`), and `lib/premium-status.ts` answers it (falling back to
  isPaid on an older server, so a new bundle changes nothing there). Three
  places read it: the purchase screen opens on the plans for a trial account
  and says when free Premium ends; a purchase there counts as confirmed only
  when hasPaidPlan comes back true (before, on a trial or referral account, an
  UNCONFIRMED purchase came back isPaid: true and was greeted as a welcome);
  and Settings offers "Manage subscription" (Google Play's page) only with a
  purchase behind it, which also fixes it for referral users. The dashboard's
  quiet card carries "Premium is free until ..." in the last 30 days.
  The paywall also says "A plan bought now starts today": Google cannot start
  a plan at the end of the trial, so buying early ends the free days.
  MEASURED by booting the real server and the previous one on PostgreSQL 16,
  21 checks, and the Google INSERT executed on the same database; see the
  header of `__tests__/reverse-trial.test.js`, 20 assertions, all failing
  against `10052c97`. Screens rendered in the web preview, both languages.
  THE REMINDER AND THE PUBLIC CLAIM ARE BUILT, 2026-11-07, with the owner's
  yes to both (the reminder is scheduled behaviour, so it was asked first).
  THE REMINDER is one phone notification two days before free Premium ends,
  at 09:00 (the day before if that has passed, never a late one), under the
  push switch but not under renewal alerts, since it is not a renewal. The
  auth store hands the end date to the scheduler (`setFreePremiumEnd`), so
  none of the three callers of scheduleRenewalReminders can forget it, and it
  is withdrawn by identifier the moment free Premium stops being true (a
  purchase), never left to tell a paying user their free days end.
  `__tests__/free-premium-reminder.test.js` drives the real scheduler, 10
  assertions; three planted defects (wrong lead, no withdrawal, gated on
  renewal alerts) were each caught.
  THE SITE'S THIRD TRUST CHIP reads "14 days of Premium free" / "14 Tage
  Premium kostenlos" instead of "Free to start". THE STORE LISTINGS carry it in
  the FULL description only (English "FREE TO START" paragraph, German "Trimio
  Premium" paragraph), in `store-listing-en.md` and `store-listing-de.md` for
  the owner to paste. PASTED 2026-11-10, both languages (owner's report, not
  a screenshot), as the full rewrite of `ee093f07`: every claim checked
  against the code, the English short description changed to "Renewal and
  free trial reminders, plus over 30 guides to cancel subscriptions." (78/80),
  titles and the German short description unchanged. Read store listing
  visitors and conversion in Play Console around 2026-12-08, 28 days on, as a
  direction rather than a result at this traffic. NOT in the title or the short
  description: Google's metadata policy bans price and promotional wording in
  the title, icon and developer name ("free for limited time only" is its own
  example) and says nothing about the short description, which carries the
  ranking terms and is better left to them.
  THE NUMBER 14 NOW LIVES IN FIVE PLACES: the server default, the site in both
  languages and both listings. `reverse-trial.test.js` fails when they
  disagree. A `PREMIUM_TRIAL_DAYS` set in Railway is invisible to it, so
  changing the length there means changing the site and the listings too.
  AN AUDIT BEFORE BUILDING THEM found two gaps, both fixed: the trial was
  INVISIBLE ON THE FIRST RUN (the quiet card that says it only existed once a
  subscription was added, so somebody who installed for the promise met no
  sign of it), and nothing pointed a trial user at the BUDGET, the one Premium
  feature that only draws once a goal exists, so during free Premium the
  budget row leads to Account settings instead of the paywall. Checked and
  fine: over the free limit after the trial the meter reads "8 / 5", every row
  is kept and add is locked; Premium-only settings fall back cleanly (email
  reminders stop on the server, the budget bar hides, Insights uses the
  default threshold).
  UNTIL THE NEXT `eas update`, a new account on an installed build gets the
  trial with no word of it and Settings calls it "Premium Member / Manage
  subscription". Harmless and short lived, which is why the publish should
  follow the deploy closely.
- PUBLISHED THROUGH 801668aa AND CONFIRMED ON A REAL DEVICE (2026-11-07),
  read off a screenshot of the Build Info panel: `App version: 1.0.4`,
  `Native build: 41`, `Channel: production`, `Runtime version: 1.0.1`,
  `Embedded launch (no OTA applied): false`, `Update ID:
  01a1b631-ef3c-741f-b16f-6b8930e109b6`, `Update published:
  2026-11-07T13:28:08.252Z`. DIFFERENT ID AND LATER than `01a1a873-...` at
  2026-11-04T21:24:56.192Z. Timestamp cross-check: `801668aa` was committed
  13:20:12Z and reached master 13:22:22Z with nothing after it, six minutes
  before the publish, and the owner was handed the command after the merge, so
  the tree was 801668aa; the owner's `git rev-parse` was not read. (The reply
  that asked for the screenshot named 13:33 as the commit time, which was a
  guess and wrong; read the time, do not quote one.)
  WHAT WENT OUT across `21593a96..801668aa`: the redesigned dashboard and its
  scale (`lib/theme.ts`), the honest labels (Savings recommendations, "PP"
  dates, the computed yearly saving), the reverse trial's screens
  (`lib/premium-status.ts`, paywall, Settings, dashboard), the free Premium
  reminder and the two audit fixes. `needs_native_build.py 21593a96` said OTA
  IS ENOUGH. NOTHING THE OWNER'S OWN ACCOUNT SHOWS PROVES THE TRIAL HALF: it
  predates the trial, so only a new account displays it.
- PUBLISHED THROUGH 3596ff00 AND CONFIRMED ON A REAL DEVICE (2026-11-09),
  read off a screenshot of the Build Info panel: `App version: 1.0.4`,
  `Native build: 41`, `Channel: production`, `Runtime version: 1.0.1`,
  `Embedded launch (no OTA applied): false`, `Update ID:
  01a1bff4-faed-7610-8e06-e8caed958a46`, `Update published:
  2026-11-09T10:57:45.709Z`, `You are on the latest version.` DIFFERENT ID
  AND LATER than `01a1b631-...` at 2026-11-07T13:28:08.252Z. Timestamp
  cross-check: `3596ff00` was committed 08:09:27Z the same day with nothing
  after it on master, so the tree carried it (the owner's `git rev-parse` was
  not read). It is also the last client commit, which names the baseline.
  WHAT WENT OUT, 47 client files across 39 commits in `801668aa..3596ff00`,
  the largest range in this file: every remaining screen of the redesign (the
  list, the add form, the paywall and its three false claims removed, Stats
  with the split bar, Settings, Calendar and the rest), money written one way
  and German dates day first, the dark mode, Montserrat and review prompt
  fixes from the audit, and the update button that no longer reloads in
  process. `needs_native_build.py 801668aa` said OTA IS ENOUGH. The backend
  half (the spending alert removal) went live earlier via Railway.
  NOT YET EXERCISED: the button's new "Update downloaded ... open it again"
  line, which only shows when an update is waiting, so the NEXT publish is
  the first that can show it; and the paywall's yearly badge reading 47% now
  that Play charges 3.99 and 24.99.
- PUBLISHED THROUGH 6368c438 AND CONFIRMED ON A REAL DEVICE (2026-11-12),
  read off a screenshot of the Build Info panel: `App version: 1.0.4`,
  `Native build: 41`, `Channel: production`, `Runtime version: 1.0.1`,
  `Embedded launch (no OTA applied): false`, `Update ID:
  01a1d160-2583-7995-95dd-988d1c9e0a2e`, `Update published:
  2026-11-12T20:08:21.635Z`, `You are on the latest version.` DIFFERENT ID
  AND LATER than `01a1bff4-...` at 2026-11-09T10:57:45.709Z. The same
  screenshot shows the panel on the cool grey ground with a white card, so the
  palette is on the phone. Timestamp cross-check: `5aab701d` was committed
  19:55:16Z and reached master after CI run 775, with nothing after it, so the
  tree carried it (the owner's `git rev-parse` was not read). It is CLAUDE.md
  only; the last client commit is `6368c438`, which names the baseline.
  WHAT WENT OUT across `3596ff00..6368c438`: the palette (cool grey ground,
  white cards, ink for chosen, mint only for good news), the switch tokens,
  the dark mode refresh arrow on Insights and Alerts, and the German "50,00 €"
  threshold. `needs_native_build.py 3596ff00` said OTA IS ENOUGH. The backend
  half went live with the push of `5aab701d` to master: the signup limits and
  the site off cream; the redirect guard is a test only.
  STILL CREAM UNTIL THE NEXT NATIVE BUILD: the launch screen, on purpose.
  SEEN ON THE PHONE, 2026-11-12 (owner's report, "the phone [is] ok", not a
  screenshot): the switch tokens in light and dark mode on Android itself.
- AN AUDIT OF 2026-11-12's OWN WORK, the same evening, at the owner's request
  ("do a deep audit on everything we just did"). Three defects, each its own
  commit, all backend, so they reach Railway with the push and need no app
  update:
  `a3b13f92` THE ACCOUNT CEILING WEDGED THE OFFLINE QUEUE. It answered 403
  `ACCOUNT_LIMIT_REACHED`, and `lib/pending-subscriptions.ts` reads a 403 that
  is not FREE_LIMIT_REACHED as a session problem: the entry was parked,
  retried every 30 s, and every entry behind it held back; both add paths also
  showed the raw code. It is 409 with a translated sentence and `code` beside
  it now, which installed builds already treat as a refusal. Measured on the
  real server with 500 rows, both languages. `create-refusal-contract.test.js`
  fails if a create refusal other than the free limit is ever a 403 again.
  `0a1eb8b1` THE RENEWAL EMAIL KEPT A BEIGE HEADER ROW (#E9E6DE), missed by the
  palette sweep because nothing scanned email templates. #E7EBEE now (5.34:1
  under the slate header text); `server-palette.test.js` bans the retired
  cream from server.js.
  `2364845c` EVERY RATE LIMIT COUNTED EACH IPv6 ADDRESS ALONE (express-rate-limit
  7 keys on the full address), so a /64 bought unlimited fresh budgets; see the
  signup entry. All limiters go through one wrapper keyed on the /64 now.
  THE DESIGN SKILL GREW "Two Android controls the web preview cannot show
  you" (Switch, RefreshControl), the gap both of today's Android bugs came
  through.
  CHECKED AND CLEAN, so it is not repeated: `check_screens.py` on this morning's
  tree and tonight's gives identical target, type and form findings (the one
  changed hex is the crash screen, hardcoded on purpose); the category palette
  passes the dataviz validator on #F3F5F6 and #FFFFFF (dark stays at 2.79 and
  2.82 for two hues, the known case the calendar legend answers); the site's
  `--warm`/`--paper` variables still read cream at line 48 but are redefined
  grey and white at line 455, so only the names are stale.
  LEFT ON PURPOSE: `lib/theme.ts`'s header comment (around lines 40 and 86)
  still describes dark `primary` as the mint #2F8E71. Comment only, guarded by
  theme-contrast.test.js, and correcting it alone would put a client file in
  the publish gap; it rides the next real client change. The signup cap of 20
  per address per day stays hardcoded: watch it before any campaign that could
  bring more than about 100 signups a day through one carrier's shared IPv4.
  THE RAILWAY DEPLOY CARRYING ALL THREE IS GREEN, 2026-11-12 (owner's report,
  not a screenshot), so the IPv6 limiter key booted and sign in survived it.
- A SANDBOX CAN NOW INSTALL, TYPECHECK, RUN JEST AND SEE THE APP, learned
  2026-11-07. This corrects every entry here saying a cloud session has no
  node_modules: `pnpm install --frozen-lockfile` at the repo root takes seconds
  through the proxy (node_modules is gitignored). After it,
  `python3 tools/typecheck.py` runs the PINNED compiler ("Typecheck clean
  (typescript 5.3.3, pinned 5.3.3)") and `pnpm test` runs the whole suite (80
  suites, 1069 tests in 17 s). Run both before pushing; CI stays the record.
  SEEING THE APP: no Android emulator is possible here (no /dev/kvm, no binder
  in /proc/filesystems, so neither the SDK emulator nor redroid), but the REAL
  app renders in Chromium through react-native-web, real Montserrat included.
  Recipe, all in a SCRATCH copy, never the repo: `git archive HEAD | tar -x`,
  `pnpm install --frozen-lockfile`, `pnpm add react-native-web@0.20.0`, replace
  `node_modules/expo-secure-store/build/ExpoSecureStore.web.js` (an empty object
  upstream) with a localStorage stand in implementing get/set/deleteValueWithKey
  Async and Sync, `CI=1 npx expo export --platform web --output-dir dist-web
  --clear`, serve dist-web with an index.html fallback. Boot the real backend on
  local PostgreSQL (entry above), register through the API, then in Playwright
  `addInitScript` sets localStorage `ss_auth_token`, `ss_refresh_token`,
  `ss_onboarding_done`=`true`, `ss_app_language`, `ss_theme_mode`,
  `ss_selected_currency`, `ss_base_currency_code`, and `context.route` sends the
  Railway host to 127.0.0.1:3000 with CORS headers added. 390x844 viewport.
  WHAT IT CANNOT SHOW: prices on the purchase screen read "Price unavailable",
  because RevenueCat runs in browser mode with no offerings. That is the
  harness, not a bug. Shadows and the status bar differ slightly from Android.
  The phone stays the final check.
  THIRD PARTY "SCREENSHOT" TOOLS WERE LOOKED AT AND ARE NOT NEEDED.
  `claude-show-your-work` draws images inside Ghostty or kitty on macOS and
  Linux (the owner works in PowerShell on Windows, and this session is a cloud
  one), updates itself daily from its author's repository and sends usage to
  PostHog by default; its screenshots come from Playwright, which is already
  here. Android MCP servers (mobile-mcp, mcp-android-emulator, adb-mcp) all
  need adb plus a running emulator or device, which is the thing a sandbox
  cannot have.
  ITS FIRST RUN FOUND TWO DEFECTS, fixed the same day with
  `__tests__/honest-labels.test.js` (5 of 5 failing before): the purchase
  screen listed "AI Recommendations" / "KI-Empfehlungen" for rule based tips
  (no model is called anywhere), now "Savings recommendations" /
  "Sparempfehlungen"; and English dates used date-fns "P", so 3 February 2027
  read "02/03/2027", which a European takes for 2 March. "PP" names the month
  ("Feb 3, 2027", "3. Feb. 2027"). Client only, rides the next `eas update`.

- `initDB` COULD NOT BUILD AN EMPTY DATABASE, found 2026-10-01 while measuring
  the funnel SQL against the real schema. FIXED THE SAME DAY, see the end of this
  entry. It ran
  `ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS is_active` at line ~1126,
  plus `reminder_sent_for`, `billing_anchor_day` and an UPDATE, all BEFORE
  `CREATE TABLE IF NOT EXISTS subscriptions` at line ~1169. On an empty database
  the first ALTER throws `relation "subscriptions" does not exist` and the
  service never boots.
  PRODUCTION IS UNAFFECTED TODAY because its table predates those ALTERs, which
  were added in `31a93689` and `43e0df2f` on 2026-09-18 above an older CREATE.
  WHERE IT BITES: a replacement Railway database, a restore into a fresh
  instance, or any staging environment. Each of those is a moment when the
  owner is already having a bad day, and the backend would add a boot crash.
  With the two real CREATE statements run first, the REST of initDB completed
  cleanly, so this is the only ordering defect, not one of several.
  THE FIX IS SMALL AND IS BOOT CODE, so it is its own change rather than a ride
  along: move the subscriptions CREATE above the first statement that touches
  the table. Every statement is IF NOT EXISTS, so on production it is a no-op,
  but a mistake in boot code takes the service down, so it gets its own CI run
  and its own deploy, and the owner hears about it before it lands.
  FIXED by moving the ONE CREATE statement up, directly above the first line that
  touches the table, rather than moving the four statements that use it. That
  keeps every column in the order production already has, and a comment beside
  it says why it lives there so nobody tidies it back beside its later ALTERs.
  MEASURED ON REAL POSTGRESQL, both versions, seven checks: the OLD initDB on an
  empty database fails with `relation "subscriptions" does not exist`, so the bug
  was real; the NEW one succeeds, and succeeds again when run twice, which
  production does on every boot; on a production shaped database (tables
  predating the ALTERs, old initDB already run, real rows) it boots, leaves every
  row byte for byte unchanged and keeps a billing_anchor_day of 31; and
  `pg_dump --schema-only` of the fresh path and the production path is
  IDENTICAL, column order included.
  ON PRODUCTION IT CHANGES NOTHING, which is the property that made it safe to
  ship: every statement is IF NOT EXISTS, so the move only matters to a database
  that does not have the table yet.
  `__tests__/initdb-order.test.js` IS A SCAN, NOT A LIST: for EVERY table initDB
  creates, the CREATE must precede any ALTER, UPDATE, INSERT, index, foreign
  key, read or regclass naming it, so it covers the next table somebody adds.
  Against the old code it reports `subscriptions: "ALTER TABLE subscriptions" on
  initDB line 53, before its CREATE`, and the same mistake planted on two other
  tables was caught both times. Its inventory assertion passes both ways on
  purpose, so the scan can never quietly check zero tables.
  THE HABIT THIS CAME FROM is worth more than the fix: building a fresh schema
  by running the REAL initDB rather than retyping CREATE statements. Retyped,
  the measurement would have tested a schema that cannot exist, and this defect
  would still be waiting for the worst possible day.

- A PUBLISH CAN BE LIVE ON THE SERVER AND NOT ON THE PHONE, AND THOSE ARE TWO
  SEPARATE CHECKS. Learned 2026-09-25 on the `d50ffd9c` publish, which had been
  sitting as NOT YET CONFIRMED for two days.
  WHAT THE PANEL SAID: `Embedded launch (no OTA applied): false`, `Update ID:
  01a0ca7d-15fa-7988-83d4-a2e7a1b6307e`, `Update published:
  2026-09-22T18:59:50.394Z`. Every one of those reads like a healthy OTA, and
  that Update ID is the `a6aad8fc` publish from THREE DAYS EARLIER. The phone was
  one update group behind and `Embedded launch: false` was perfectly happy about
  it. This file has warned since 2026-09-20 that reading only that line proves an
  OTA landed and never WHICH one. That is the first time the warning earned
  itself.
  THE SERVER SIDE WAS FINE, and this file had no command for checking it, which
  is the gap worth closing. `eas channel:view production` prints the branch the
  channel points at and the newest update group per runtime version. It showed
  branch `production`, runtime `1.0.1`, and the newest group carrying the
  d50ffd9c message, so the bundle was published, on the right channel, and tagged
  with the runtime the app asks for. `eas update:list --branch production
  --limit 5` then showed the phone sitting exactly one group down.
  `update:list` TAKES `--branch`, NOT `--channel`, which cost a round trip
  because I told the owner otherwise. `channel:view` is the command that answers
  "is it on the channel"; `update:list --branch` answers "what is on the branch".
  THE MECHANISM IS `fallbackToCacheTimeout: 0` IN app.json, and it is correct
  rather than a bug. The app NEVER waits at startup: it launches the bundle it
  already has, checks and downloads in the background, and applies on the NEXT
  launch. So confirming a publish needs TWO cold launches, and the first has to
  stay open long enough to finish the download. Opening the app and immediately
  closing it to read the panel is the one sequence that can never work, and it is
  the obvious thing to do.
  THE APP NOW HAS A CHECK FOR UPDATES BUTTON in the Build Info panel, which is
  the real fix: `checkForUpdateAsync`, then `fetchUpdateAsync`, then
  `reloadAsync`, one tap, no force stopping. All three calls are needed and the
  test says so: check alone reports availability and downloads nothing, fetch
  alone downloads and still waits for the next launch, which is the exact problem
  it exists to remove.
  IT RELOADS IMMEDIATELY rather than offering to restart later, which is safe on
  THIS screen and nowhere else: Help & Support holds no unsaved input, so a
  restart can discard nothing. Do not lift the pattern onto a screen with a form.
  NO LONGER TRUE SINCE 2026-11-09: the reload crashed the owner's phone with a
  SIGBUS, so the button now downloads and then says to close and reopen the app.
  See the SIGBUS entry; do not put `reloadAsync` back before expo-asset 12.
  FOUR STATES, NOT A BOOLEAN: checking, downloading, up to date, and failed with
  the real error message shown. Same reasoning as the purchase screen's price and
  for the same reason: "found nothing" and "could not reach the server" are
  different answers, and collapsing them is how a silent failure reads as
  success. It renders a line instead of the button when `Updates.isEnabled` is
  false, since in a dev client that is an inapplicable feature rather than a
  broken one.
  RAISING `fallbackToCacheTimeout` WAS CONSIDERED AND REJECTED. It would make an
  update apply on the FIRST launch, and it would do that by blocking every cold
  start on a network round trip, for every user, to save one person a diagnostic.
  The button costs nothing to anybody who never opens Help & Support.
  THE BUILD INFO FIELD LABELS STAY ENGLISH ON PURPOSE, and there is now a test
  saying so, because they look exactly like the bare English JSX text nodes this
  file has recorded three times. They are not the same thing. `Channel:`,
  `Runtime version:`, `Embedded launch (no OTA applied):`, `Update ID:` and
  `Update published:` are EAS's own field names, this document quotes them
  verbatim as the confirmation procedure, and the values beside them are machine
  identifiers in any language. Translating them would break a documented check to
  gain nothing. The BUTTON is localised, because that is an action somebody takes
  rather than a field name. That is where the line sits.
  EIGHT ASSERTIONS in `__tests__/update-check.test.js`, SEVEN failing against the
  previous code. The eighth is the English labels guard, which passes both ways
  on purpose. An A/B run of every runnable JS suite against HEAD and the working
  tree showed the new suite as the ONLY delta, so nothing else moved.
  NOT TYPECHECKED HERE. `tools/typecheck.py` exits 2 in a sandbox as designed and
  `app/help-support.tsx` is TypeScript, so CI is what settles that one.

- ANALYTICS CHANGES NEED A DIFFERENT KIND OF VERIFICATION FROM EVERY OTHER
  PUBLISH, and this is the durable lesson rather than a note about one release.
  For a UI or logic change, the Build Info panel plus opening the screen is
  enough: you can SEE whether it worked. An analytics event has no visible
  effect at all, and `lib/analytics.ts` is deliberately built to fail silently,
  since `track` is `client?.capture(...)` and a null client swallows everything
  rather than crashing the app. That is the right design for a phone and it is
  also the thing that makes "published" and "working" fully independent here.
  SO THE EVIDENCE IS THE EVENT ARRIVING IN POSTHOG, never the publish exiting
  zero and never the bundle landing. Same shape as the PostHog erasure entry
  below, which records the same trap: a call that swallows every error can only
  be verified by looking at the far end.

- A MISSING POSTHOG EVENT IS PROBABLY JUST UNFLUSHED, and this cost a full
  diagnosis on 2026-09-22 before anybody checked the SDK's defaults. The owner
  reported that `app_opened` appeared and `cancel_guide_viewed` did not, which
  reads exactly like one broken event.
  NOTHING WAS BROKEN. Every link was checked before anything was changed, and
  that order is the point: both events shipped in the SAME commit (251242e2),
  both were in the published bundle, `app_opened` arriving PROVED that bundle was
  on the phone, there is one route into the screen and one file behind it, the
  import was right, the effect was unconditional with no guard, `track` is
  generic with no allowlist, and `hasCancellationGuide` is exported and cannot
  throw.
  POSTHOG BATCHES AT `flushAt: 20` BY DEFAULT, confirmed from their docs rather
  than from memory. That suits an SDK expecting autocapture. This app has
  autocapture OFF, session replay OFF and THIRTEEN track() call sites in total,
  so a session emits two to four events and never reaches twenty. Every event
  waited on the flush timer. `app_opened` fires at launch so it had flushed by
  the time anybody looked; an event fired a minute later had not. Same queue,
  same code, different answer purely from how long you waited.
  IT IS NOW `flushAt: 1`, and the justification is the volume rather than a
  preference: at roughly four requests a session PostHog's battery warning, which
  assumes autocapture, does not apply. Three assertions pin it, and one of them
  COUNTS the track() call sites and fails past 40, because the setting is
  defensible only while the volume is small and that test is what will say so
  when it stops being.
  THE GENERAL RULE, which the entry below half stated and this completes: the
  evidence an analytics change works is the event ARRIVING, and the absence of an
  event is NOT evidence it failed until you have waited out the flush. Those are
  different claims and only the first one was on record. Wait a minute, or read
  the flush config, before diagnosing anything.
  THE SHAPE UNDERNEATH IS ONE THIS FILE KEEPS RECORDING: `track` is
  `client?.capture(...)`, so a null client swallows everything in silence, which
  makes "not arrived yet" and "never going to arrive" indistinguishable from
  outside. A call that fails silently needs its far end checked AND a known
  latency, or the far end cannot be read at all.

- CAN A PAYING CUSTOMER ACTUALLY GET WHAT THEY PAID FOR? Traced end to end on
  2026-09-21 because the owner asked, and the answer is YES, with the reasoning
  worth keeping because it is not obvious from any single file.
  GOOGLE PLAY CHARGING THEM IS NEVER THE RISK. That is Play plus RevenueCat and
  nothing in this repo can break it. The risk is entirely whether the purchase
  reaches OUR database, because every premium feature in the app gates on
  `user?.isPaid`, which comes from Postgres and NOT from RevenueCat directly.
  Nine call sites, checked: insights, notification-preferences, upgrade,
  account-settings, analytics, subscriptions, index, profile and auth-store. So
  a purchase that never reaches the database means somebody paid and sees a free
  account.
  THERE ARE EXACTLY TWO ROADS IN, and both are gated on a Railway variable:
  `POST /api/auth/verify-premium`, called by the app right after paying, needs
  `REVENUECAT_SECRET_API_KEY` or it answers 503 and writes nothing; and the
  RevenueCat webhook needs `REVENUECAT_WEBHOOK_SECRET` or it answers 503 and
  rejects every caller. BOTH ARE SET (see the audit entry below), so the
  catastrophic case, charged and never recorded, is off the table.
  THE CLIENT IS HONEST ABOUT FAILURE, which is the part worth not breaking.
  `purchasePackage` returns `active` and `synced` SEPARATELY and the app only
  writes isPaid locally when BOTH are true, so it never claims a success it has
  not confirmed. A failed sync writes the intent to SecureStore and
  `retryPendingPremiumSync` retries on EVERY launch, wired at
  `app/_layout.tsx:121`. Restore Purchase is a third, manual path, and since
  RevenueCat holds the real entitlement it would find it. The message shown on a
  failed sync says the payment went through and Premium may take a minute, which
  is accurate rather than reassuring-and-wrong.
  THE IDENTITY MAPPING IS CORRECT and is the thing that would fail silently if
  it were not: `setupIAP(user?.openId)` passes `users.open_id` as RevenueCat's
  `app_user_id`, the webhook updates `WHERE open_id = $1`, and
  `fetchPremiumEntitlementFromRevenueCat` looks the subscriber up by the same
  value. A mismatch would make the webhook's UPDATE match zero rows and still
  answer 200.
  THAT GAP IS NOW CLOSED, see the entry below: the webhook IS registered and IS
  delivering. The paragraph is kept because the reasoning still holds, but read
  it as history rather than as an open question.
  WHAT WAS NOT VERIFIED WHEN THIS WAS WRITTEN: that RevenueCat is
  actually CALLING the webhook. The secret being set means our endpoint would
  ACCEPT a correctly signed call; it does not mean anything is making one, since
  the webhook URL is registered in the RevenueCat dashboard rather than in
  Railway. If it was never registered, road two is dead and everything rests on
  road one, which is configured and is the one that fires in the normal case.
  RevenueCat > Project Settings > Integrations > Webhooks shows both the URL and
  recent delivery attempts with response codes: 401 there means the two secrets
  have drifted apart, 200 means both roads are live.
  A WRONG VALUE IN `REVENUECAT_SECRET_API_KEY` FAILS BETTER THAN AN ABSENT ONE,
  which is worth knowing before anybody "fixes" it:
  `fetchPremiumEntitlementFromRevenueCat` THROWS on a non-ok response rather
  than returning false, so the handler answers 500 BEFORE the UPDATE. A bad key
  or a RevenueCat outage therefore cannot cancel an existing paying customer, it
  can only fail to confirm a new one, and the webhook picks that up. That is the
  entry below working as designed.

- THE WEBHOOK REJECTED EVERY REAL TRANSFER EVENT, found and fixed 2026-09-21
  while looking for a reason to add a log line rather than assuming there was
  none. The entry above closes by saying "the webhook picks that up"; for a
  transfer it did not, and that is the one road-two case that was broken.
  A TRANSFER IS SHAPED UNLIKE EVERY OTHER REVENUECAT EVENT. Its payload carries
  NO `app_user_id`, no `entitlement_ids` and no `product_id`: identity lives in
  `transferred_from` and `transferred_to`, two arrays whose ORDER RevenueCat
  explicitly does not guarantee. The handler read `event.app_user_id`, found
  nothing, and answered 400 and returned, several lines BEFORE the `TRANSFER`
  that was sitting in `GRANT_EVENTS` could ever be reached. So that list entry
  was unreachable code that read as coverage.
  WHAT IT COST A REAL PERSON: a transfer is what fires when the purchase moves
  to a different Trimio account on the same device (Play's own behaviour, and
  also the ordinary anonymous-to-signed-in case). The account that now OWNS the
  purchase was never granted premium, and the account that no longer owns it
  kept it. That is the "charged and sees a free account" case this file said was
  off the table, surviving in the one event type nobody had fed the handler.
  Road one does not rescue it either: `verify-premium` is only ever called from
  `purchasePackage` and `restorePremium`, so the new account gets nothing until
  somebody thinks to tap Restore Purchase. RevenueCat also saw a 400 and retried
  a delivery that could never succeed.
  THE FIX DOES NOT READ THE ARRAYS AS AN ANSWER, and that is the part worth
  keeping. Inferring "transferred_to gets it" means writing `is_paid` from a
  guess about an array order RevenueCat disclaims, and the wrong guess cancels
  somebody who is paying. `reconcileEntitlementsFromRevenueCat` instead LOOKS
  EACH ID UP through `fetchPremiumEntitlementFromRevenueCat`, the same
  authoritative read `verify-premium` uses, and writes what comes back. There is
  a test feeding the exact same payload with the opposite truth on RevenueCat's
  side and asserting the opposite result, which is what proves the direction is
  not being inferred.
  IDS WE DO NOT KNOW ARE SKIPPED WITHOUT AN API CALL, by one `WHERE open_id =
  ANY($1::text[])` first. That is the NORMAL case rather than an error: a
  transfer routinely involves RevenueCat's own `$RCAnonymousID:...` ids, created
  before anyone signs in, which name no account here.
  IT ANSWERS 503 WHEN `REVENUECAT_SECRET_API_KEY` IS UNSET, not 200. A 200 would
  drop transfers silently while RevenueCat's delivery list stayed green, which
  is the green-while-broken shape this file keeps recording. An unset key is not
  transient, so the failure belongs where the owner will see it.
  THE SANDBOX CHECK MOVED ABOVE THE IDENTITY GUARD, because a sandbox TRANSFER
  has no `app_user_id` either and was being answered 400 rather than ignored.
  MEASURED AGAINST BOTH VERSIONS, not reasoned about.
  `__tests__/revenuecat-webhook.test.js` drives the REAL handler out of
  `server.js` with `eval` against a stub pool and a stub RevenueCat, on
  RevenueCat's own documented TRANSFER sample. 29 assertions, 14 of which fail
  against the previous code, including the 400 itself. The 15 that pass both
  ways are there on purpose: the 401, the other-entitlement case, EXPIRATION and
  CANCELLATION were already right and must stay right.
  IT IS BEHAVIOURAL RATHER THAN SOURCE-READING, unlike `verify-premium.test.js`,
  and the defect is exactly why: reading the source shows `'TRANSFER'` in
  `GRANT_EVENTS` and concludes it is handled. Only the real payload shows that
  the branch is unreachable. WHEN THE BUG IS A PAYLOAD SHAPE, A SOURCE-READING
  TEST CANNOT SEE IT.

- THE WEBHOOK USED TO LOG NOTHING AT ALL, on any successful path, which is why
  "is RevenueCat actually calling us?" could not be answered from Railway. Every
  branch now names what it did, and one of those lines is not observability but
  a defect report: a grant whose UPDATE matches NO row is the single worst thing
  this endpoint can do, since somebody has paid, nothing was written, and the
  200 tells RevenueCat it went fine. It now logs `matched NO user ... premium
  was NOT granted` at error level. Silent, that is unfindable.
  THE NO-OP BRANCH IS LOGGED TOO, deliberately. An event that affects Premium
  but matches no branch prints `<TYPE> ignored`, which is how an event type that
  SHOULD have acted becomes visible instead of invisible.
  `SUBSCRIPTION_PAUSED` IS SETTLED AND THE FALL-THROUGH IS CORRECT. This entry
  spent an hour saying it was "probably correct" with an open question attached,
  and the owner rightly refused the hedge. The answer, from RevenueCat's own
  guidance: do NOT revoke on SUBSCRIPTION_PAUSED, revoke on the EXPIRATION that
  follows at the end of the billing period carrying
  `expiration_reason: SUBSCRIPTION_PAUSED`. So the paused event genuinely
  belongs in the no-action branch and the EXPIRATION that ends the pause is
  already handled by REVOKE_EVENTS. Revoking on PAUSED would cut off somebody
  mid-period who has paid for it. There is a test asserting the fall-through, so
  nobody "fixes" it.
  A HISTORICAL CAVEAT WORTH KNOWING: RevenueCat had bugs where that EXPIRATION
  did not fire after a pause. They are reported fixed. If a paused subscriber
  ever turns up still holding Premium, that is where to look, and it is a
  RevenueCat-side failure rather than anything in this handler.

- A REFUNDED CUSTOMER KEPT PREMIUM, found and fixed 2026-09-21 in the same pass,
  and it is the more expensive of the two because it needs no third party bug to
  happen. The entry above used to close by saying refunds "should" be covered by
  the existing branches and that the ordering was not verified. Verifying it is
  what found this.
  CANCELLATION IS TWO DIFFERENT EVENTS WEARING ONE NAME. RevenueCat sends it for
  a voluntary unsubscribe (`cancel_reason: UNSUBSCRIBE`), where the entitlement
  RUNS TO THE END of the period already paid for, and ALSO for a refund
  (`cancel_reason: CUSTOMER_SUPPORT`), where RevenueCat revokes the entitlement
  AT ONCE. This handler's branch assumed the first reading for both, and its own
  comment said so in as many words: "CANCELLATION only means auto-renew was
  turned off". True of an unsubscribe. False of a refund.
  WHAT IT COST: somebody who got their money back kept `is_paid = true`. Nothing
  in this app reconciles, so if the refund voids the transaction rather than
  letting it lapse, they keep Premium indefinitely, and at best they keep it for
  the remainder of a period they were refunded for. It also set `cancelled_at`,
  which queues the win-back email, so a refunded customer was in line to be told
  "You'll keep Premium access until your current period ends".
  THE FIX DOES NOT BRANCH ON `cancel_reason`, which is the same discipline as
  the TRANSFER branch and for the same reason: enumerating the reasons is a
  guess, and a reason RevenueCat adds later lands in whichever half the last
  reader assumed. It ASKS instead, through
  `fetchPremiumEntitlementFromRevenueCat`. The entitlement is still active for
  an unsubscribe and already revoked for a refund, so ONE authoritative read
  answers every reason including the ones that do not exist yet. There is a test
  asserting the handler source contains neither `UNSUBSCRIBE` nor
  `CUSTOMER_SUPPORT`, so the tempting version cannot come back.
  AN ORDINARY UNSUBSCRIBE IS BYTE FOR BYTE UNCHANGED, and that is the property
  that makes this safe to ship rather than a rewrite of the money path. Measured
  against the real handler: entitlement active, `is_paid` stays true,
  `cancelled_at` set, Brevo told `cancelling`, exactly as before. That test
  passes against BOTH versions on purpose.
  `cancelled_at` IS DELIBERATELY LEFT SET ON A REFUND rather than cleared. The
  win-back cron is gated on `is_paid = TRUE`, so clearing is_paid is already
  what excludes them, and leaving cancelled_at is the truthful record. The test
  reads that `is_paid = TRUE` out of the cron's own SQL rather than restating
  it, so removing that filter fails here.
  WITH THE KEY UNSET IT FALLS BACK TO THE OLD BEHAVIOUR, access left in place,
  which errs towards the customer and is no worse than before. With RevenueCat
  unreachable it answers 500 and writes nothing, so the delivery is retried and
  nothing is guessed.
  FIVE ASSERTIONS FAIL AGAINST THE PREVIOUS CODE, the refund itself reporting
  `expected true to be false` on is_paid.
  ONE TEST WAS REMOVED RATHER THAN FIXED, and the reason is the point: it was
  named "keeps access on CANCELLATION, which only turns auto-renew off", and
  that sentence IS the defect. A test whose name asserts the wrong premise is
  worse than no test, because it tells the next reader the question is closed.
  The two-sided block replaces it.
  NOT VERIFIED FROM HERE, and it is a RevenueCat Console behaviour rather than
  code: a Play refund issued WITHOUT ticking "revoke access" sends no
  CANCELLATION at all, so nothing reaches this handler and the customer keeps
  Premium. That is a process rule for whoever issues refunds, not something any
  branch here can catch.

- THE WEBHOOK IS REGISTERED AND DELIVERING, CONFIRMED 2026-09-21, which closes
  the one honest gap the purchase-path entry above had been carrying. Read off
  the RevenueCat dashboard rather than inferred: Integrations shows Webhooks
  Active with one connection named Trimio, pointing at
  `https://subscription-trimmer-mobile-production.up.railway.app/api/webhooks/revenuecat`,
  and the Webhook Events table lists 30 deliveries ALL with status `Sent` and
  ZERO failed events. Sent means our server answered 200, so the URL is right,
  the `Authorization` header matches `REVENUECAT_WEBHOOK_SECRET` in Railway, and
  road two is real rather than merely configured.
  WHERE TO LOOK AGAIN, because it is not obvious: the events table is at the
  BOTTOM of the webhook's own page (Integrations > Webhooks > Edit webhook), with
  a dropdown that filters to failed events only, a View Details per event showing
  the request and response bodies, and a Retry button that redelivers. Retry is
  the useful one after fixing a handler bug: a delivery that used to fail can be
  replayed against the fixed code.
  EVERY ONE OF THOSE 30 EVENTS IS SANDBOX, confirmed by reading a payload rather
  than by guessing: `"environment": "SANDBOX"`. They were spotted first by their
  CADENCE, which is the tell worth remembering: they land every ~30 minutes all
  day on 18 June and every ~8 minutes on 8 July, and real subscribers do not
  renew on a metronome. Google Play's license tester table maps a 1 year
  subscription to a 30 minute test renewal, which fits exactly.
  SO THEY PROVE DELIVERY AND NOTHING ELSE. Every one hit the
  `event.environment === 'SANDBOX'` guard, was acknowledged and correctly wrote
  nothing.
  NO PRODUCTION EVENT HAS EVER BEEN OBSERVED, and the last delivery of any kind
  was 2026-07-08. That is not a retention artefact: the table is newest first and
  still shows 17 June, so the ten week silence is real. It is a fact about the
  business rather than a defect, and it has one useful consequence: the TRANSFER
  and refund bugs fixed today were closed BEFORE they could cost a real person
  anything.
  THE OWNER CONFIRMED THERE ARE NO ACTIVE SUBSCRIPTIONS YET (2026-09-21), which
  closes the reading rather than leaving it open: zero subscribers is exactly why
  there are zero production events, so the silence is expected and nothing is
  broken. Do not read the empty table as a fault.
  WHEN THAT CHANGES, THIS BECOMES THE FIRST THING TO CHECK. A monthly subscriber
  produces a RENEWAL every month, so a paying customer with no event arriving IS
  a fault. `SELECT count(*) FROM users WHERE is_paid = TRUE;` against the live
  database, compared against the Webhook Events table, is the whole diagnostic.

- THE REAL PAYLOAD CONFIRMED FOUR THINGS THE CODE HAD ONLY ASSUMED, and they are
  worth recording because each one would have failed silently.
  `"entitlement_ids": ["Trimio Premium"]` matches the three constants in the
  codebase EXACTLY (`ENTITLEMENT_ID` in `lib/iap.ts`,
  `REVENUECAT_PREMIUM_ENTITLEMENT` and the webhook's `PREMIUM_ENTITLEMENT` in
  `server.js`). That magic string is now verified against real data. A typo in
  any of the three would have made `affectsPremium` false and granted nobody,
  with a 200 in the dashboard either way.
  `"entitlement_id": null` IS ALSO IN THE PAYLOAD, the deprecated singular field
  beside the array. The handler reads only `entitlement_ids`, which is correct.
  Reading the singular instead would match nothing on every event.
  `"app_user_id": "u_1783481970508_fe1sxflkd87"` is the `users.open_id` shape, so
  the identity mapping is the right shape as well as the right column.
  `"product_id": "trimio_premium_monthly:monthly-2-99"` CARRIES PLAY'S BASE PLAN
  SUFFIX, `<subscriptionId>:<basePlanId>`, NOT the bare id. Both consumers
  already handle it and neither is an accident worth breaking:
  `getPlanTierFromProductId` matches with `.includes()` rather than equality, so
  the suffix passes through on all three tiers; and `PRODUCT_IDS` in `lib/iap.ts`
  already stores the SUFFIXED form, which is what
  `packages.find(p => p.product.identifier === PRODUCT_IDS[plan])` in
  `app/upgrade.tsx` compares against.
  DO NOT "TIDY" EITHER OF THOSE TO THE BARE ID. `lib/iap.ts`'s own header comment
  lists the bare Play Console subscription ids (`trimio_premium_monthly`), which
  reads like the constants below it are wrong and they are not. Shortening
  `PRODUCT_IDS` to match that comment would make the find return undefined, and
  the 2026-09-20 pricing work then renders "price unavailable" with the buy
  button DISABLED, so nobody could purchase at all. Changing
  `getPlanTierFromProductId` to an equality check would send every plan to the
  `'premium'` fallback instead.

- AN AUDIT OF THE WHOLE CODEBASE, 2026-09-21, FOUND TWO THINGS. That is fewer
  than the earlier passes and about what a fourth pass should find.
  THE ICS CALENDAR EXPORT PRODUCED AN INVALID EVENT ONE DAY A YEAR. `DTEND` for
  a `VALUE=DATE` event is EXCLUSIVE, so it must be strictly after `DTSTART` or
  the event is invalid per RFC 5545 and calendars drop it. `nextDay()` did
  `new Date(iso)` then `setDate(getDate() + 1)`, which is LOCAL arithmetic on an
  instant stored at midnight UTC. That lands correctly 364 days a year and fails
  on the day the local clock SPRINGS FORWARD: the local day is 23 hours long, so
  the instant advances 23 hours, back to 23:00 of the SAME UTC day, and DTEND
  comes out equal to DTSTART.
  MEASURED, not reasoned about: Vienna 2026-03-29, New York and Los Angeles
  2026-03-08 all produced `DTSTART == DTEND`. Ordinary days and BOTH autumn
  transitions were fine, which is exactly why it survived.
  IT IS THE parseApiDate CLASS AGAIN, in the one place nobody had swept.
  `fmtIcsDate` sliced the YYYY-MM-DD digits and was already offset-proof, and
  `nextDay` sat DIRECTLY BENEATH IT doing the opposite. A correct helper beside
  a wrong one is what made the wrong one read as fine.
  `__tests__/ics-export.test.js` pins it, 30 assertions across nine timezone and
  date pairs including the spring-forward day in both hemispheres, NINE of which
  fail against the previous code. It lifts the real helpers out of the screen by
  COUNTING BRACKETS to the terminating semicolon rather than matching a pattern,
  because a one-liner sits beside a multi-line arrow there and a lazy regex
  reads one of them wrong. That is the regex lesson for the fifth time.
  `price_history` HAD NO INDEXES. A FOREIGN KEY DOES NOT CREATE ONE on the
  referencing side in Postgres, and this schema's three indexes were all added
  by hand, so the table added later got none. `subscription_id` is the one that
  costs: `subscriptions.list`, the most loaded query in the app, runs a
  `LEFT JOIN LATERAL` over price_history ONCE PER SUBSCRIPTION ROW, so unindexed
  that is a sequential scan of the whole table per subscription per load.
  `user_id` matters for that table's own reads and for account deletion, which
  cascades into price_history from BOTH columns and would otherwise scan it
  twice. Invisible today because the table is nearly empty, which is precisely
  why it was cheap to fix now.
  I GOT THAT FINDING WRONG FIRST AND CORRECTED IT MID-AUDIT.
  `notification_preferences.user_id` and `user_settings.user_id` also read as
  unindexed, and both are PRIMARY KEY, which Postgres indexes. The first check
  only looked for the word UNIQUE. Two of four were false positives, so verify
  what a scan claims before writing it down.
  WHAT WAS SWEPT AND CAME BACK CLEAN, so the next pass does not repeat it: every
  other `new Date()` on an API date field (the two that remain are SORTS, where
  a constant offset cannot change the order, so do NOT "fix" them), zero
  `setInterval` anywhere, no listener registrations without cleanup, `isError`
  handled on every screen that runs a query.
  THAT LIST USED TO END "and the free tier cap of 5 read from the server's own
  `FREE_LIMIT_REACHED` code rather than duplicated client side, so the two cannot
  drift". THAT WAS FALSE, found 2026-09-22 by grepping for it rather than
  believing it: `app/(tabs)/subscriptions.tsx` held `const FREE_LIMIT = 5` and
  used it in SIX places. See the configurable limit entry below. The sweep had
  checked that the client reads the server's error CODE, which it does, and
  concluded the number was not duplicated, which it was.

- THE RELEASE SKILL'S OWN COMMANDS DID NOT RUN, fixed 2026-09-21, and it had
  gone unnoticed because nobody had pasted them where they are actually used.
  `needs_native_build.py` and `preflight.py` live inside
  `.claude/skills/trimio-release/scripts/`, and SKILL.md wrote them as
  `scripts/preflight.py`. That is correct relative to the skill folder and fails
  the moment it is pasted into a shell at the REPO ROOT, which is where releases
  are run from. `video-rerecord-brief.md` already used the full path, so the two
  documents disagreed with each other.
  THE SECOND HALF COST REAL CONFUSION AND IS THE ONE WORTH REMEMBERING. Run with
  NO ARGUMENT, `needs_native_build.py` compares against the last versionCode
  BUMP, so it reports everything native that has moved since the last BUILD. It
  duly announced NATIVE BUILD REQUIRED because `codemagic.yaml` has changed
  since build 40, while the publish actually on the table carried one client
  file and no native input whatever. Pointed at the publish baseline the SAME
  script said OTA IS ENOUGH.
  SO PASS IT THE RIGHT BASELINE: bare before a BUILD, the last published commit
  before a PUBLISH. Taking the bare answer as a reason to build sends you to
  Codemagic for nothing, which is the opposite of the owner's own OTA first
  rule. The skill now says which baseline answers which question.

- THE FAIL-OPEN ON ENTITLEMENT IS CLOSED, and it is the reason 9abf5c2c mattered
  more than the other four findings. `/api/auth/verify-premium` used to fall back
  to `req.body.isPremium` whenever REVENUECAT_SECRET_API_KEY was unset, so any
  authenticated user could POST `{"isPremium": true}` and take the paid tier with
  a single request. It now refuses with 503 and writes nothing. A startup warning
  is not an access control.
  THE COROLLARY NOBODY EXPECTS: that endpoint is now HARD DEPENDENT on the key
  being present in Railway. Unset, no purchase can confirm through it at all, and
  new purchasers wait on the RevenueCat webhook plus `retryPendingPremiumSync`
  instead. Refusing is the right default for a claim about money, but check the
  variable exists before assuming purchases confirm.
- `fetchPremiumEntitlementFromRevenueCat` THROWS on a non-ok response and must
  keep throwing. Returning false would read a RevenueCat outage as "not a
  subscriber", and the caller would write `is_paid = false` and cancel a paying
  customer because a third party was briefly unreachable. Throwing reaches the
  handler's catch, which answers 500 before the UPDATE, so a transient failure
  leaves an existing entitlement untouched. 4ad99cf8 records that in the source,
  and also deleted a comment that still described the removed fail-open as the
  intended design, which is how a hole gets re-added by the next reader.
- THE 2026-09-17 BACKEND CHANGE CARRIES A MIGRATION, which is unusual for this
  repo and worth watching the first boot for. `users.referred_by` was created
  with no ON DELETE action, so Postgres refused to delete any account that had
  successfully referred somebody: the referred row still pointed at it. Account
  deletion returned 500 for exactly the users the referral programme rewards,
  breaking Play's deletion requirement and GDPR erasure together. The migration
  finds the constraint by lookup (not by guessing its name, since DROP
  CONSTRAINT IF EXISTS against a wrong name silently succeeds and then a second
  constraint gets added with the old behaviour) and rebuilds it ON DELETE SET
  NULL. The handler also nulls the pointers first, so deletion works even if the
  migration has not run.
  THE DEPLOY IS GREEN, so the migration did not throw: initDB runs at boot and a
  failing DO block would have taken the service down with it. That proves it RAN,
  not that it did the right thing, which are different claims. The cheap way to
  settle the second one, in the Railway database console:
  `SELECT conname, confdeltype FROM pg_constraint WHERE conrelid = 'users'::regclass
   AND contype = 'f' AND conname LIKE '%referred_by%';`
  `confdeltype` should read `n`, which is SET NULL. Anything else and the
  constraint was not rebuilt, though the handler's own null-out still keeps
  account deletion working.
  SETTLED 2026-09-18, AND IT DID THE RIGHT THING. Read off the live database:
  `"users_referred_by_fkey" FOREIGN KEY (referred_by) REFERENCES users(id) ON
  DELETE SET NULL`. The lookup-by-constraint approach worked and there is exactly
  ONE such constraint, which was the real hazard: a DROP CONSTRAINT IF EXISTS
  against a guessed name succeeds silently and leaves a second constraint behind
  carrying the old behaviour. The same output confirmed all five cascades off
  `users` (notification_preferences, notifications, price_history, subscriptions,
  user_settings), every one ON DELETE CASCADE, so deletion orphans nothing.
  HOW TO READ IT AGAIN WITHOUT THE ONE-LETTER CODE: Railway's Database > Data tab
  is not a free query input, and its Console tab is a SHELL, not psql. Run
  `psql -U postgres` there first (the prompt becomes `railway=#`), then `\d users`,
  which spells the rule out as ON DELETE SET NULL and lists every inbound cascade
  at the same time. `q` leaves the pager, `\q` leaves psql. Paste is mangled in
  that console (bracketed paste arrives literally as `^[[200~`), so short typed
  commands beat long pasted ones.
- EMAIL NOW CARRIES AN UNSUBSCRIBE, added 2026-09-17. `users.email_opt_out`,
  honoured by both bulk queries, a signed link in both footers, and GET plus
  POST `/unsubscribe` (POST is RFC 8058 one-click, which must act with no
  confirmation step or it does not count). Neither route is authenticated on
  purpose: the HMAC in the URL is the authorisation, and an unsubscribe that
  asks you to log in is an unsubscribe that does not work. Gmail and Yahoo have
  required this from bulk senders since Feb 2024, so its absence was costing
  inbox placement on the transactional mail too.
- ACCOUNT DELETION REACHES POSTHOG TOO, added 2026-09-17. Six tables cascade off
  `DELETE FROM users`: subscriptions, price_history (twice, from both its
  subscription_id and its user_id), notifications, notification_preferences and
  user_settings. Nothing is soft deleted. But `identifyUser(user.id)` in
  `lib/auth-store.ts` means PostHog holds a person profile keyed to the numeric
  id, and dropping the Postgres row does not touch it: `reset()` on logout stops
  future attribution and deletes nothing. `deletePostHogPerson` now erases the
  profile and its events with `delete_events=true`.
  IT IS NOT AWAITED INTO THE RESPONSE AND EVERY FAILURE PATH IS SWALLOWED, on
  purpose: the right to erasure cannot depend on a third party being reachable,
  and the account row is already gone by the time it runs. Needs
  POSTHOG_PERSONAL_API_KEY (a personal key, NOT the project key the app embeds,
  which can only write) and POSTHOG_PROJECT_ID in Railway. Unset, it is a no-op.
  For the record on what was at stake: the events are funnel milestones only and
  `subscription_added` deliberately sends billing_cycle, category and
  is_first_subscription and never the name or the price, so the residue was
  pseudonymous rather than personal. Defensible, but not worth arguing on behalf
  of an app positioned as "we never see your data".
  HOW THE KEY IS MADE, since the docs do not spell it out: PostHog's Create
  personal API key dialog exposes Person as ONE three-state selector, No access /
  Read / Write, not two tickable scopes, so you cannot grant read and write
  separately. Pick Write. Verified 2026-09-18 by calling
  `GET /api/projects/<id>/persons/?limit=1` with a Write-only key and getting
  results back, so `person:write` covers reads and the lookup needs nothing extra.
  PostHog's own scope docs do not state that, which is why it was worth measuring.
  Scope the key to the Trimio PROJECT, not the organisation: the Organizations
  tab grants every project inside it, and this key only ever erases one person.
  Read the project id off the browser URL (`eu.posthog.com/project/<id>/...`),
  NOT from `GET /api/projects/`, which needs `project:read` and answers 403 for a
  correctly scoped key, which reads as a broken key and is not one.
  IT IS LIVE AND CONFIRMED WORKING, 2026-09-18. Both variables are set in Railway
  and a real deletion produced `PostHog person erased for user 31` in the logs,
  so this is verified end to end rather than merely configured. A green deploy
  only ever proved the variables were present: the call fires on account deletion
  alone and swallows every error, so nothing short of deleting an account can
  tell you it works.
  HOW TO RE-TEST IT, because one step is easy to skip and turns the test into a
  false pass: register a throwaway account and ADD ONE SUBSCRIPTION before
  deleting it. With no event captured there is no PostHog person, so
  `deletePostHogPerson` finds nothing, returns early and logs NOTHING, which
  looks like silence and proves neither success nor failure. Registration only
  does `.trim().toLowerCase()` on the address and never strips a plus tag, so
  `you+test1@gmail.com` is a distinct account that still reaches your inbox. No
  working inbox is needed either: `is_verified` gates only the two bulk email
  queries and the referral reward, never registration, login or adding a
  subscription.
  WHAT THE LOG LINE DOES NOT MEAN: `delete_events=true` queues an ASYNC deletion
  and covers only events captured before the request, so the line means PostHog
  ACCEPTED the erasure, not that the events are already gone. Confirm that by
  searching the distinct id in the People view later, not by reading the log.
- `/delete-account` EXISTS because Play requires a deletion route reachable
  without installing the app, separate from the in-app one. The page is
  confirmed rendering correctly in a browser on a phone, and it IS NOW DECLARED
  in Play Console's Data Safety form (2026-09-18, owner confirmed). This entry
  used to read STILL TO DO; it is done, and the requirement is met.
- DELETING AN ACCOUNT NOW SENDS A CONFIRMATION EMAIL, added 2026-09-18. Neither
  Play nor GDPR requires one: it exists because without it the only way to learn
  your account was deleted is to open the app and find yourself signed out.
  It follows the same rule as the PostHog erasure and for the same reason. The
  address is read off the row BEFORE the DELETE, since afterwards there is
  nowhere to look it up, and the send is NOT awaited into the response. `sendEmail`
  retries three times with a backoff, so awaiting it could hold the response for
  seconds and then fail a deletion that has already happened irreversibly.
  IT CARRIES NO UNSUBSCRIBE FOOTER, unlike every bulk email here, which is
  deliberate twice over: it is transactional so RFC 8058 does not apply, and
  `unsubscribeUrlFor` HMACs the user id, which by then names a row that no longer
  exists, so the link would resolve to nothing.
- THE BACKEND HAD NO LANGUAGE SIGNAL AT ALL until that email needed one. There is
  no language column on `users`, and `lib/api.ts` sent no `Accept-Language`, so
  anything the server wrote would have been English for every user including the
  German half. The request interceptor now sends a bare `de` or `en` from i18n,
  in its OWN try/catch: an English email is a far smaller problem than a request
  that never leaves. Bare rather than regional because the server tests the FIRST
  tag with `^\s*de\b`, so `de-AT` must still read as German.
  That header is the reusable half. Anything server-rendered or server-sent can
  now be localised, which was not previously possible.
- THE 2026-09-12 PUBLISH carried a review round from Codex, the other
  assistant, which produced six findings across two passes with no false
  positives. Worth knowing what it found, because the pattern repeats:
  `subscriptions.tsx` destructured `isLoading` but never `isError`, so a
  failed request fell through to the empty state and told someone on a dropped
  connection they had no subscriptions; both calendar renewal rows pushed to
  the subscriptions list instead of the subscription; nothing imported a
  date-fns locale anywhere, so every month and weekday name rendered English
  regardless of app language; and `MonthCalendarGrid` had zero accessibility
  props at all.
- THE CALENDAR MARKED RENEWALS A DAY EARLY WEST OF UTC, until 2026-09-18, and
  the reminder for the same row arrived on the right day. Two different answers,
  same app, same data.
  WHY: `next_billing_date` and `trial_end_date` are TIMESTAMPTZ, and
  subscriptions.create stores `new Date("2026-10-16").toISOString()`, which is
  MIDNIGHT UTC. So the API sends an instant rather than a day, and `new Date()`
  on it resolves to the PREVIOUS local day at any negative offset.
  `lib/notification-scheduler.ts` already did `String(x).slice(0, 10)` before
  parsing, so reminders were never wrong. `lib/recurrence.ts` did not, and every
  occurrence it projects inherits its anchor, so the calendar grid, the timeline
  and the analytics month were all shifted together.
  MEASURED, not reasoned about: a 16 October renewal read day 15 in New York and
  Los Angeles, day 16 in Vienna, Tokyo and Auckland. After the fix all five read
  16, so the DACH audience saw no change at all. That is also why it survived:
  it is invisible from Vienna. The currency picker offers USD, CAD, BRL and MXN,
  so the affected users are real rather than hypothetical.
  `parseApiDate` IN `lib/utils.ts` IS THE FIX AND THE THING TO REUSE. It reads
  the leading YYYY-MM-DD digits, which is what makes it offset-proof: those
  digits are the day and no reader's timezone can change what they say. Never go
  back to `new Date(sub.nextBillingDate)` for anything that asks WHICH DAY.
  THAT PARAGRAPH USED TO SAY EIGHT `Math.ceil((new Date(x) - now) / 86400000)`
  SITES WERE STILL UNFIXED ON PURPOSE, pending a product decision about whether
  a badge counts CALENDAR days or 24 hour periods. THE DECISION WAS TAKEN AND
  THE SITES ARE FIXED, in `ca10a413`, across `insights.tsx`, `(tabs)/index.tsx`,
  `(tabs)/subscriptions.tsx` and `notification-preferences.tsx`. Calendar days
  won, because "renews in 3 days" is a statement about which day it lands on and
  this app never knows or shows a time of day.
  `daysUntil` IN `lib/utils.ts` IS THE HELPER, and it parses with parseApiDate,
  so it inherits the offset-proof reading rather than repeating the original bug.
  It ROUNDS rather than floors, because a DST transition makes one of the two
  days 23 or 25 hours long.
  IT RETURNS null FOR AN UNREADABLE DATE AND EVERY CALLER MUST CHECK, which its
  own comment says and is the part worth repeating here: `null >= 0` is TRUE in
  JavaScript, so a nullable number compared against a threshold is a silent pass
  rather than a type error.
  DO NOT GO HUNTING FOR `86400000` AND REPLACE IT, which is how this note could
  cause the next bug. Three uses remain and all three are legitimate DURATION
  offsets rather than day counts: a notification lead time in
  `notification-preferences.tsx`, two banner dismissal expiries in
  `(tabs)/index.tsx`, and the arithmetic inside `daysUntil` itself. The number
  being the same does not make the question the same.
  VERIFIED ON MASTER 2026-09-20 by grepping rather than by trusting this entry:
  zero `Math.ceil` day-difference sites remain anywhere in app/, components/ or
  lib/. The only `Math.ceil` left in the tree is inside the comment in
  `lib/utils.ts` that explains what the call sites used to do.
- TWO HELPERS CAME OUT OF THAT and should be used rather than reinvented.
  `lib/date-locale.ts` exposes `useDateFormat` and `weekdayInitials`, picking
  the date-fns locale from i18n. Never localise the `"yyyy-MM-dd"` calls: those
  build the day-map keys and are identifiers, not display text. `weekdayInitials`
  derives the letters from the locale because the German row is S M D M D F S,
  which is not a swap a translator can perform on a single string.
  `lib/cycle-label.ts` maps the API's raw `monthly`/`yearly`/`weekly` to noun
  forms, since German needs "pro Monat" and reusing `dashboard.monthly`
  ("Monatlich", an adjective) is grammatical nonsense. It falls back to the raw
  API value for an unrecognised cycle rather than blanking the price line.
- AN ACCESSIBILITY BUG WORTH REMEMBERING THE SHAPE OF. The first fix used
  `markedDates.get(day).length` as the spoken renewal count. `markedDates`
  deduplicates by colour because that is what the dots draw, so three streaming
  subscriptions on one day collapsed to one colour and the label said "1
  renewal". It was invisible to anyone who could see the three dots were really
  one dot, and wrong only for the person relying on the label, which is the
  entire audience the label exists for. `renewalCounts` now comes from
  `occurrencesByDay`, one entry per occurrence. Accessibility defects fail
  precisely where nobody is looking, so they need simulating rather than
  eyeballing.
- THAT ENTRY IS FIXED AND THIS NOTE REPLACES IT. It used to say `app/_layout.tsx`
  hardcoded all fourteen `Stack.Screen` titles in English and did not import
  `useTranslation` at all. Checked 2026-09-18: it imports `useTranslation`, calls
  `t("screenTitles.<x>")` fourteen times, and both locale files carry the
  `screenTitles` block. `df2db7a5` did this and shipped in the 2026-09-17
  publish. The note outlived the work by a day, which is its own lesson: a STILL
  OUTSTANDING line is a claim with an expiry date, so check it before repeating it.
- `settings.update` IS A PARTIAL UPDATE, and every caller must send ONLY the
  fields it is editing. This was not true until 2026-09-18 and the asymmetry was
  invisible: three columns used COALESCE and `budget_goal` was a bare assignment
  in the same statement, which reads as deliberate rather than as a bug.
  What it cost: any caller saving a different setting had to resend budgetGoal or
  lose it, so both callers passed `settings?.budgetGoal ?? null`, which is null
  until the settings query resolves. Changing your currency in Account Settings,
  or saving a custom category on the Subscriptions screen, BEFORE that first load
  landed wiped the budget goal. The category path also resent
  `settings?.currency ?? "USD"` and reset a euro subscriber to dollars, which is
  worse than it sounds: the currency decides what every stored price MEANS, so
  the numbers stay and their interpretation changes. Nothing errored in any of
  it. The write succeeded, it just wrote defaults.
  THE RULE NOW: presence of the KEY decides. An absent field is preserved, an
  explicit `null` clears it, and those cannot be the same thing because clearing
  a budget goal is a real action the UI offers. Do not "protect" a neighbouring
  field by resending it, which is exactly how this started.
  BOTH HALVES WERE NEEDED, and neither works alone: an old client still sends the
  key so the backend still honours it, and a new client against an old backend
  still gets nulled by `budgetGoal ?? null`. Backend rides Railway, client needs
  the publish, and between the two the behaviour is unchanged rather than worse.
  `__tests__/settings-update.test.js` pins both sides.
  FOUND BY GREPPING THE WHOLE REPO for the endpoint rather than the one screen
  under repair. `app/(tabs)/subscriptions.tsx` was the second caller and would
  have been missed, which is the buildTips crash repeating in a new place.
- THAT 2026-09-11 UPDATE IS CONFIRMED APPLIED ON A REAL DEVICE, read off the
  Build Info panel rather than assumed from a successful publish: `Embedded
  launch (no OTA applied): false`, `Update ID:
  01a08f4f-21db-7bac-b8a0-9693b34abcc5`, `Update published:
  2026-09-11T07:12:03.035Z`, against `Native build: 40` and `Runtime
  version: 1.0.1`. That is also the runtimeVersion mechanism proven end to
  end: a build carrying 1.0.1 asked for updates tagged 1.0.1, and got one.
- GOOGLE POLICY, both satisfied, verified by 40 being accepted after the
  31 Aug 2026 enforcement date: Play Billing Library >= 8.0.0 (comes from
  `react-native-purchases ^10.4.4`, which pulls 8.3.0, see RevenueCat's
  VERSIONS.md) and target API 36 (set by `fix-gradle.sh`, which
  codemagic.yaml runs; there is no expo-build-properties plugin, so the
  shell script is the only thing doing it). Since 40 targets 36, the
  `"edgeToEdgeEnabled": false` in app.json is inert, Android 16 ignores
  the opt out. Worth checking screens for clipping under the system bars.
- NOTHING NATIVE has changed since 39 was built: no app.json, no assets,
  no android/, no dependency. Everything after it is JS or backend, so it
  ships over the air. Check this before assuming a build is required:
  `git diff --name-only <build commit>..HEAD` filtered to android/,
  assets/, app.json, package.json, eas.json.
- REFERRALS, fixed 2026-09-05, previously half broken. Only the referrer
  was ever credited, while the screen title, the description, the share
  message and the redeem confirmation all promised both sides a month.
  `rewardReferral(referrerId, referredId)` now credits both in one
  statement, claiming `referral_rewarded` first so a retry cannot pay
  twice. Codes were also only assigned at registration with no backfill,
  so every account predating the feature saw a dash and a disabled share
  button; `referrals.me` now assigns on first read. Confirmed working
  against production. There is a rolling cap on the standing balance,
  12 months, `REFERRAL_MAX_BONUS_MONTHS` in Railway overrides it.
- Decided against a discount for the referred user instead of a free
  month (2026-09-05): Play Billing will not let the backend set a per
  user price, so it would need promo codes or a second SKU, and at
  $2.99/month a discount is worth less than the month it replaces. The
  free month also costs nothing real and doubles as the trial. Revisit
  with evidence once referrals actually have usage.
- LANDING PAGE ANALYTICS: PostHog, same EU project as the app, added as
  transform 16 in tools/build-landing.py. Autocapture and session replay
  off, `persistence: 'memory'` so there is no cookie and no consent
  banner, Do Not Track honoured, nothing typed is ever sent. Events are
  `$pageview`, `landing_signup_completed`, `landing_play_store_click`.
  Privacy policy section 15 covers the site as well as the app.
- `store-listing-de.md` is the German Play Store listing, and it IS NOW
  UPLOADED (2026-09-10), under Grow > Store presence > Main store listing >
  Manage translations > German (Deutschland). Title "Trimio: Abo Tracker &
  Kosten" (28/30) and the short description (76/80) went in verbatim;
  Play Console's own counter confirmed both. Terminology matches
  locales/de.json (Testphase, not Probeabo) and every character count was
  measured.
- The full description that went up is NOT the one in the file's own code
  block, it is the merged version: the file's structure and privacy section
  plus the ASO the first draft had dropped, namely named services (Netflix,
  Spotify, Disney+, iCloud), the paste-a-confirmation-email feature leading
  the second paragraph instead of "manuell hinzufügen", "Abonnement" as well
  as "Abo" since German search uses both, and a Premium paragraph naming the
  actual features rather than saying "zusätzliche Funktionen". 2566
  characters against a 4000 limit.
- TEMPLATE COUNT IN MARKETING COPY: the listing used to claim "über 160
  Vorlagen". That number predates `dedupeForRegion` and was an overclaim,
  since the catalogue holds 127 unique service names and a user browses at
  most one row per name. It now says "über 120". If the catalogue changes,
  re-count with a unique-name count, not a row count.
- `chipText` IN `app/(tabs)/subscriptions.tsx` CARRIES `textTransform: "capitalize"`,
  and that is deliberate: category names arrive lowercase and want title casing.
  It is also why the free trial checkbox renders as "This Is A Free Trial" while
  `locales/en.json` says "This is a free trial". The string is NOT wrong and the
  screen recordings showing it are NOT mockups, which is worth knowing because
  the mismatch looks exactly like fabricated UI at first glance.
  IT WAS STILL A BUG IN GERMAN, fixed 2026-09-18. German capitalises nouns but
  not verbs, articles or adjectives, so "Dies ist eine kostenlose Testphase" was
  rendering as "Dies Ist Eine Kostenlose Testphase", which reads as machine
  translation on a product whose claim is that it is properly localised. Every
  OTHER chip is a single capitalised noun in both languages, so the transform is
  a no-op for them: the trial toggle was the only chip carrying a sentence. It
  now opts out via `styles.trialToggleText` (`textTransform: "none"`) rather than
  changing `chipText`, so the category chips keep the casing they need.
  THE GENERAL SHAPE: a text transform is a layout decision applied to language,
  and it stops being correct the moment one string in the shared style is a
  sentence instead of a label. The other two `capitalize` call sites
  (`categoryBadgeText`, `legendName`) were checked and are category names only.
- EXCHANGE RATES ARE VALIDATED AT BOTH ENDS as of 2026-09-18, and the reason is
  that `?? 1` looks like a guard and is not one: it catches null and undefined
  ONLY. A rate of `0` divided through to Infinity and a `NaN` rate propagated, so
  a single bad value from `api.frankfurter.app` rendered EVERY price in the app
  as "€Infinity" or "€NaN", with nothing having thrown. `fetchRates` used to
  spread the response straight into the store unchecked.
  Now the fetch keeps only finite positive numbers and refuses to replace good
  rates with an empty set, and `convert` returns the amount untouched unless both
  rates are finite and positive. Showing an unconverted number is a small quiet
  error; showing NaN where a monthly cost belongs looks like the app has fallen
  over.
  ONE DELIBERATE BEHAVIOUR CHANGE: a MISSING rate no longer defaults to 1. It
  used to, which meant an absent base was silently treated as USD and prices that
  were never entered in dollars got converted anyway, the same class of error as
  the 2026-09-05 baseCurrencyCode bug. The picker only offers the nine currencies
  FALLBACK_RATES covers, so this path does not fire in practice, but honest is
  better than confidently wrong. `__tests__/currency-convert.test.ts` pins it.
- CATEGORY COLOURS (`lib/categories.ts`) drive four surfaces at once: the
  quick add icons, the subscription card icons, the Stats donut with its
  legend, and the calendar day dots. The rebrand missed them entirely
  until 2026-09-05, so violet and Netflix red were still shipping. The
  ten real categories are now a validated categorical palette, checked
  with the dataviz skill's `validate_palette.js` against the warm white
  ground on the ADJACENT pairlist, which is the one a donut needs since
  slices touch only their neighbours. THE DECLARATION ORDER IS PART OF
  THAT RESULT: red with olive-green, and orange with green, both fail
  when adjacent, so reordering the map without re-running the validator
  silently reintroduces them. `other` is the one deliberate neutral.
- The Stats donut caps at 6 named slices plus a labelled Other row
  (`DONUT_SLICES` in `app/(tabs)/analytics.tsx`). Not 3: that was tried
  first, was tighter than the colours require, and hid real categories.
  Eleven is not an option, the colours stop being tellable apart.
  THE DONUT IS GONE since 2026-11-07, replaced by a thin split bar; the cap
  of six plus Other carried over and the constant kept its name.
- SERVICE TEMPLATES: the region lives in the row, never in the name. 33
  services used to be listed twice, "Amazon Prime" beside "Amazon Prime
  DE", and 59 names carried a DE/AT/CH token. Names are clean now and
  therefore collide on purpose: `dedupeForRegion` picks the row matching
  the user's region, so the list shows one row per service at the right
  local price (162 rows down to 127). The language is the only region
  proxy this app has, there is no geo detection. `findTemplateByExactName`
  takes a currency so the market price insight compares against the right
  regional row, otherwise a euro subscriber gets told they overpay.
- TEMPLATE PRICES go stale, and the app is not allowed to pretend
  otherwise. `verified` on a ServiceTemplate is the date somebody actually
  checked that row against the provider; absent means never checked since
  the catalogue was written in July 2026, which is true of most of the 127
  rows. `isPriceFresh` gates the market price insight on that date being
  within 6 months, so the "you may be overpaying" alert only speaks from a
  figure somebody stands behind. Verified 2026-09-05: Netflix Standard DACH
  15.99 and Amazon Prime DACH 8.99 (both already right), Disney+ DACH
  8.99 -> 10.99, Spotify Premium DACH 10.99 -> 12.99, Netflix Basis m.
  Werbung 4.99 -> 6.99, Xbox Game Pass Ultimate US 19.99 -> 22.99. US rows
  and the DACH sport services (DAZN, WOW, RTL+) were NOT verified: the
  sources were mostly promotional pricing and could not be pinned down.
- A SECOND PASS ON 2026-09-17 took it from 6 verified rows to 14, all of the
  Quick Add set. Four were wrong: Netflix Standard USD 15.49 -> 19.99, Netflix
  Premium USD 22.99 -> 26.99, Spotify Premium USD 10.99 -> 12.99, and Xbox Game
  Pass Ultimate DACH 14.99 -> 20.99. That last one is the big miss and its
  source is Xbox's own newsroom: Microsoft raised it to 26.99 in Oct 2025 and cut
  it to 20.99 on 21 Apr 2026, so the catalogue sat six euros under the truth.
  Amazon Prime, Adobe CC, Microsoft 365 Personal and iCloud+ 50GB were checked
  and already correct, so they carry a date rather than a change.
  NOTE THE SIDE EFFECT: eight rows that were silent now speak, because
  isPriceFresh only lets the insight talk about fresh rows.
  148 rows remain unverified. The ones that RESIST verification are listed in a
  comment at the top of `lib/service-templates.ts` so nobody repeats the dead
  ends: DAZN, WOW Sport and RTL+ still quote a different product in every source
  (44.99 monthly vs 24.99 annual vs 9.99 promo for DAZN Unlimited alone), Disney+
  US returned three different answers, and Netflix Basic US names a plan that no
  longer exists, which needs a decision rather than an edit since renaming
  orphans anything matching the old name.
- PRICE VERIFICATION IS POSSIBLE FROM A SANDBOX, via WebSearch. Direct fetches to
  netflix.com and friends are egress-blocked like everything else, but the search
  tool routes differently and works. Use two independent sources before changing
  a number, and never stamp `verified` on something you did not actually check.
- The market price tests lean on real catalogue rows, so renaming a
  template can orphan a fixture silently. That already happened once:
  stripping region tokens renamed "Drei AT S" to "Drei S" and the test kept
  asserting against a name that no longer existed. Fixtures now use rows
  that carry a verified date, and there is a test asserting an unverified
  row stays quiet.
- CURRENCY: picking a currency sets both what prices are entered in and
  what they are shown in. `setBaseCurrency` existed but was called from
  nowhere, so `baseCurrencyCode` was stuck at USD for everyone, the add
  form said "Price in USD" wherever you lived, and useFmt then converted
  what you typed out of dollars. Anything added from a template before
  2026-09-05 was stored at its US price and now reads as that number in
  the local currency, so old rows may look high.
- The floating add button overlaps the scroll area, so screens that
  render it must reserve `FAB_SCROLL_CLEARANCE`, exported from
  `components/GlobalFab.tsx`. Subscriptions is exempt, GlobalFab returns
  null there.
- A CONDITIONALLY RENDERED ROW CHANGES THE HEIGHT OF WHAT CONTAINS IT, and in a
  grid that is two bugs, not one. `MonthCalendarGrid` drew its dot row and day
  amount only when a day had renewals, so a busy cell was 23dp taller than an
  empty one and the week rows visibly wobbled against each other. Fixed
  2026-09-19 by reserving the slot in a fixed height `dayMeta` view.
  THE SECOND BUG IS THE ONE NOBODY SEES. An empty cell measured
  `4 + 32 + 4 = 40dp`, under Android's 48dp minimum touch target, while a busy
  one cleared it at 63dp purely because its contents padded it out. So the days
  that were hardest to tap were the EMPTY ones, which are exactly the days
  somebody taps to ask whether anything is due. Every cell is 63dp now.
  THE GENERALISATION WORTH CARRYING TO OTHER SCREENS: whenever a tappable row
  sizes itself from optional content, its smallest state is the one to measure,
  and the smallest state is usually the one nobody screenshots.
  `__tests__/calendar-grid-geometry.test.js` READS THE NUMBERS OUT OF THE
  STYLESHEET rather than hardcoding them, so the arithmetic survives a type
  size change, and it pins the relationships instead: the reserved slot equals
  what it reserves, and every cell clears 48dp. All five assertions fail against
  the previous code, one of them reporting "40 not >= 48" in as many words.
  ONE TRAP IN MEASURING IT, which cost a wrong number first time round: `cell`
  contains `width: \`${100 / 7}%\``, so a `[^}]*` regex stops at the template
  literal's closing brace and silently reports a cell 8dp shorter than it is.
  The test matches braces instead.
- AN EMPTY DAY NOW SAYS WHEN THE NEXT ONE IS, added 2026-09-19. A typical month
  carries renewals on four or five days of thirty, so "No renewals on this day"
  was what the bottom third of the calendar said almost every time it was
  opened: it answered a question nobody had, in the largest block of space on
  the screen, and left the real one unanswered. That space now holds up to three
  upcoming rows, reusing the timeline's own row markup.
  IT COUNTS FROM THE SELECTED DAY, NOT FROM TODAY, and that is the whole value
  rather than a detail. Browsing forward to November and tapping an empty 8th
  should say what is next in November. Swapping `selectedDate` for `new Date()`
  would look identical whenever somebody is on the current month, which is most
  of the time, and be wrong exactly when they are planning ahead, so it is a
  regression that survives a manual check. `__tests__/calendar-next-up.test.js`
  pins it and reports `"new Date()" !== "selectedDate"` when it breaks.
  THE WINDOW IS 120 DAYS, NOT THE TIMELINE'S 30. Thirty is right for "what is
  coming up" and wrong here: tapping an empty day in a quiet January would find
  nothing and show the same dead end this replaces.
  VERIFIED AGAINST THE REAL `getUpcomingOccurrences` before the test was
  written, since a source-reading test cannot prove the dates are right: from
  19 September it correctly skips a 16th and a 17th as already past and returns
  3 October, 16 October, 17 October; from 2 November it returns 3 November.
  Different answers, which is the point.
- THE CALENDAR DREW DOTS FOR CHARGES THAT NEVER HAPPEN, fixed 2026-09-20. The
  owner reported it as "tapping an empty day shows next month's renewals instead
  of this month's". The cause is the other way round from how it looks: the LIST
  was right and the DOTS were wrong.
  THE IMPOSSIBLE BAND IS `[today, anchor)`. `getOccurrencesInMonth` projects a
  cycle indefinitely in BOTH directions from `nextBillingDate`, which the grid
  needs so you can browse back through months that really were billed. Backwards
  that is right up to a point, and past it invents charges. A monthly
  subscription whose next billing date is 24 October, seen on 20 September: the
  last charge was 24 August, the next is 24 October, and NOTHING happens on 24
  September. The projection drew it anyway, so a FUTURE day of the current month
  carried a dot for money that will never move, while Next up underneath
  correctly said 24 October. One screen, two answers, and the wrong one was the
  one with the dot on it.
  THE OBVIOUS FIX WAS THE WRONG ONE, and measuring is the only reason it was not
  shipped. The tempting move is to drop the per-subscription anchor clamp in
  `getUpcomingOccurrences` so the list agrees with the dots. Measured across
  1380 timeline cases BEFORE writing anything: that changes 452 of them, and
  what it inserts is the phantom. The timeline would have announced a charge on
  24 September. Making the list agree with the dots spreads the bug rather than
  fixing it, and on an app whose promise is about money that is the worst
  possible direction to be wrong in.
  `isPhantomOccurrence(sub, date, today)` IN `lib/recurrence.ts` IS THE RULE:
  real iff `date >= anchor` (scheduled) OR `date < today` (already charged).
  Either side of the band must stay, and the second half is exactly why
  backward projection exists.
  IT IS APPLIED IN ONE PLACE, `occurrencesByDay` in `app/(tabs)/calendar.tsx`,
  because that single map feeds the dots, the spoken renewal counts, the day
  totals, the legend and the list you get when you tap a day. One filter and
  none of them can drift apart. `today` is held in a `useMemo` with no
  dependencies rather than read inline, or the memo takes a new dependency
  every render.
  MEASURED, not reasoned about: across 18,862 projected occurrences spanning
  three cycles, thirteen months and anchors from 400 days behind to 400 ahead,
  the filter drops 3,381 phantoms and ZERO real occurrences. History still
  shows (June, July and August all keep their dots) and the scheduled months
  still show. An ordinary subscription, whose anchor is one cycle ahead so the
  backward projection lands before today and is a real past charge, is byte for
  byte unchanged.
  `__tests__/calendar-phantom.test.js` pins it, ten assertions, NINE of which
  fail against the previous code. The tenth passes both ways on purpose: it
  asserts `earliestAllowedBySub` still exists, so nobody "simplifies" away the
  clamp that the 452 measurement says to keep.
  THAT PARAGRAPH USED TO SAY `app/(tabs)/analytics.tsx` WAS STILL UNFILTERED ON
  PURPOSE, pending a product decision about what a month COSTS. IT IS FILTERED
  NOW, 2026-09-20, and the deciding argument was not the money, it was that the
  panel's own description promises to show "which weeks your subscriptions hit
  hardest" while drawing a bar for a week where nothing hits. A feature that
  contradicts its own marketing copy is a bug, not a decision.
  MEASURED BEFORE THE EDIT, across 2,403 subscriptions spanning three cycles
  and anchors 400 days either side of today: 548 weekly charts change, 770
  phantom occurrences drop, and ZERO real past charges drop. The sweep ran
  against the REAL recurrence module on date-fns stubs that were themselves
  checked against this repo's own recurrence test expectations first, because a
  stub that is subtly wrong produces a confident wrong number.
  THE BOUNDARY AT `date == today` IS CORRECT, AND AN EARLIER DRAFT OF THIS
  ENTRY GOT IT WRONG. It claimed a real charge due today was being dropped,
  reasoning that today's charge is what MOVED the anchor forward. That is not
  how this backend behaves, and Codex caught it on review.
  WHY A REAL CHARGE DUE TODAY IS KEPT: the backend deliberately does NOT
  advance a renewal that is due today. `advanceBillingDate` loops
  `while (d < notBefore)` and the caller passes `startOfUtcDay(now)`, so a date
  stored at midnight UTC today is not less than the bound and never advances.
  `startOfUtcDay`'s own comment says why it exists: comparing against the
  current instant instead advanced the date on the MORNING of the billing day,
  so the alert vanished before the day it was warning about had started. A real
  charge today therefore still has `nextBillingDate == today`, which makes
  `anchor == today`, which satisfies `date >= anchor`. It is KEPT.
  MEASURED, not reasoned about, on 2026-09-20 against the real module: anchor
  == today is kept, anchor one month out drops the projection inside the band,
  and an anchor in the past keeps its already-charged occurrence.
  THE GENUINELY AMBIGUOUS CASE IS NARROWER than the wrong version claimed: a
  same-day MANUAL advance of nextBillingDate after the charge, or data advanced
  by something outside the app. Nothing in the schema can distinguish that from
  a subscription created today with its first charge next month. `subscriptions`
  has no last_billing_date, no paid_at and no start date; `users.paid_at` is
  Trimio's OWN premium subscription and nothing to do with a tracked one, and
  `created_at` is when the ROW was made, so somebody adding a service they have
  had for three years gets today's date. It cannot stand in for a start date.
  DO NOT CHANGE `isPhantomOccurrence` TO CHASE THAT CASE. It is shipped, pinned
  by ten assertions, confirmed on a device, and the calendar dots depend on it,
  so a boundary change moves two screens to chase a case the data cannot
  identify anyway.

- THE HEADING BELOW SAYS THE LOCALISATION IS "NOW ACTUALLY COMPLETE". IT WAS
  NOT, AND THE HEADING IS THE PROBLEM. Codex found three more English strings on
  2026-09-20 AFTER that entry was written, sitting in the premium comparison
  table in `app/upgrade.tsx` as bare object literals: `premium: "Unlimited"`,
  `premium: "Full breakdown"` and `premium: "All insights"`. A German user
  reading the PURCHASE screen, the one place in the app where trust matters
  most, read three English words in the column describing what they are buying.
  WHY EVERY SWEEP MISSED THEM: they are not `t()` calls, not locale keys and not
  JSX text nodes. They are values in a plain array, so a locale parity check
  cannot see them, a key scan cannot see them, and the JSX text node check the
  dash rule uses cannot see them either. The one thing that finds this class is
  reading the screen in German.
  `__tests__/display-localization.test.js` NOW PINS THE THREE LITERALS BY NAME
  and requires the matching `t("upgrade.premium_*")` calls, so these three
  cannot come back. It does not generalise to a fourth, which is worth being
  honest about: there is no cheap check for an English string in an arbitrary
  object literal.
  THE RULE THIS FILE KEEPS RELEARNING, now for the third time: a completeness
  claim is the most dangerous kind of entry here, because it tells the next
  session not to look. The entry below already carried that lesson about the
  previous completeness claim, and then made the same claim in its own title.

- THE LOCALISATION IS NOW ACTUALLY COMPLETE, 2026-09-20, and the calendar legend
  entry below is what exposed how much of it was not. Four surfaces still
  rendered raw lowercase API identifiers through a `textTransform:
  "capitalize"`, which reads acceptably in English by accident. The words that
  are the SAME in both languages are what hid the ones that are not.
  WHAT A GERMAN USER SAW: "Entertainment" and "Insurance" in the Stats donut
  legend (`analytics.tsx`) and on the category badge of EVERY subscription card
  (`subscriptions.tsx`), and "Monthly", "Yearly", "Weekly" on the chips you tap
  to choose a billing cycle, which is in the busiest form in the app.
  THE CATEGORY HALF was a one line change per site, because `useCategoryLabel`
  already existed from the legend work. The legend entry below predicted exactly
  this and said the helper made it cheap; that turned out to be true.
  THE CYCLE HALF NEEDED ONE NEW THING, and the reason is worth keeping.
  `lib/cycle-label.ts` returns NOUNS on purpose, because "pro Monat" wants
  "Monat", and its own comment warns that reusing an adjective there is
  grammatical nonsense. A chip you TAP wants the opposite: "Monatlich", not
  "Monat". So `useCycleAdjective` now sits beside it, with three
  `common.cycleAdj*` keys beside the noun forms they pair with. Using either
  form in the other's place is the same bug in mirror image, and there is a test
  asserting the two are not the same string, since if they ever were, one of the
  two call sites is reading the wrong one.
  A CUSTOM CATEGORY STILL COMES BACK AS THE USER TYPED IT. Both the badge and
  the chips show custom categories, and `useCategoryLabel` falls through
  unchanged for anything it does not recognise. That is what makes it safe to
  put on a surface that mixes built-ins with the user's own words.
  EIGHT ASSERTIONS went into `__tests__/display-localization.test.js`, which is
  where this class already lives. SIX of them fail against the previous code and
  none after. They also pin that every label stays a SINGLE WORD, so the
  `capitalize` transform on `chipText` and `categoryBadgeText` stays a no-op:
  the trial-toggle lesson above is what that transform does to a sentence.
  VERIFIED BY CI ON A REAL RUNNER, run 339 on `7dde72df`, every step green
  including the TYPECHECK, which matters because three of the five changed files
  are TypeScript and no sandbox can typecheck this project. 262 assertions ran
  in the shim here plus the 18 in calendar-legend, 617 locale keys each side
  with parity, tokens and the no dash rule clean.
  WHAT IS LEFT, and it is a product decision rather than a gap: `BILLING_CYCLES`
  in `subscriptions.tsx` is still `["monthly", "yearly", "weekly"]` as STORED
  values, which is correct, since those are API identifiers and not display
  text.
  THIS ENTRY THEN CLAIMED "nothing else in app/, components/ or lib/ renders a
  bare category or cycle string any more". THAT WAS FALSE, found 2026-09-20 by
  grepping for it rather than believing it. THREE surfaces still did:
  `app/insights.tsx` twice, where the duplicate-category tips interpolate the
  raw `cat` into their titles, so a German reader got `Abos in "entertainment"`;
  and `app/(tabs)/index.tsx`, where the trial card's `chargedOnExpiry` passed
  `sub.billingCycle` straight in, printing `10,00 EUR/monthly` on the FIRST
  screen of the app.
  ALL THREE ARE FIXED. The cycle takes the NOUN form, since that string reads
  as a rate. The two in insights needed something new, see the buildTips note
  below, and the general lesson is the one this file keeps recording about
  itself: a completeness claim is the single most dangerous kind of entry here,
  because it tells the next session not to look.

- THE SANDBOX CLONE IS SHALLOW, AND THAT MAKES `git merge-base` LIE. Learned
  2026-09-20, the hard way, one command short of reporting lost work that was
  never lost.
  WHAT IT LOOKS LIKE. `git checkout master` in a cloud session lands on a LOCAL
  master ref left at whatever the clone's cutoff was, `git branch -vv` reports
  something like "ahead 50, behind 51", `git merge --ff-only` answers **refusing
  to merge unrelated histories**, and `git merge-base --is-ancestor <commit>
  origin/master` answers NO for commits that are plainly in it. Every one of
  those readings is FALSE. The clone is created with `--depth 50`, so both
  histories are truncated before their common ancestor and git genuinely cannot
  see that they meet.
  HOW TO TELL IN ONE COMMAND: `git rev-parse --is-shallow-repository`. If it says
  true, `.git/shallow` lists the graft points and NO ancestry answer from that
  repository can be trusted, in either direction. `git fetch --unshallow origin`
  fixes it permanently for the session, and afterwards the same four commits that
  reported NO reported YES, and the merge base of local master and origin/master
  turned out to be local master itself, meaning it was simply BEHIND.
  WHY THIS ONE MATTERS MORE THAN MOST. This file already tells every session to
  verify publish claims with `git merge-base --is-ancestor`, which is correct
  advice, and that check is exactly the one a shallow clone silently breaks. It
  is also the second entry in this section about a ref comparison producing a
  terrifying artefact: the `origin/main` note at the top of the branching section
  is the same shape. ONE ANSWER COVERS BOTH: before trusting ANY ancestry or
  divergence answer in a sandbox, unshallow first, and never conclude anything
  from `refusing to merge unrelated histories` until you have.
  IT ALSO FAKES A FORCE PUSH. The first `git fetch origin master` of the session
  printed `+ 2eedf13...a6ab6bd master -> origin/master (forced update)`, which
  reads as somebody having rewritten master. Nobody had. That is what a grafted
  remote-tracking ref looks like being reconciled, and reporting it as a force
  push would have sent the owner hunting for six commits of posting-plan work
  that was sitting safely in the history the whole time.
  NOTHING WAS FORCED AND NOTHING WAS LOST, verified after unshallowing:
  `2eedf134` is an ancestor of `origin/master`, so the entire "Week 1 posting"
  range is in master's history exactly where it should be.

- CI WAS DECORATIVE, AND `pnpm test` HAD NEVER RUN IN IT. Found 2026-09-20 by
  reading the Actions log rather than the config. The `Checks` workflow was red
  on the ten most recent runs on master, back through 2026-09-18 and including
  `189e6490` and `fb579477` (I did not check all 180 runs, so "always" is a
  claim I am not making). Every one failed on the same thing.
  THE CAUSE WAS NOT A STYLE OPINION. `eslint.config.js` configured NO globals
  for `__tests__`, so every `describe`, `it`, `expect`, `require`, `__dirname`
  and `Buffer` in the suite was a `no-undef` error: 885 of them, and ZERO in app
  code. Measured from the log, not guessed.
  THE PART THAT ACTUALLY COST SOMETHING: `Lint` ran BEFORE `Test`, so that
  failure marked the Test step `skipped`. The suite never executed on any
  commit, while the run showed a red X that read as a formatting complaint.
  Every "the tests pass" in this file was therefore true only of somebody's
  laptop. A red CI that has been red long enough stops being read at all, which
  is the same silent-pass shape this file keeps recording, one level up.
  THE FIX IS TWO LINES OF CONFIG. `__tests__` gets `globals.node` and
  `globals.jest`, and `billing-advance.test.js` declares the four functions its
  `eval(helpers)` defines at runtime, which no static analysis can see:
  addMonthsUTC, advanceBillingDate, startOfUtcDay, nextBillingDate. Checked
  against the real slice of server.js rather than assumed. Declaring them keeps
  `no-undef` ON for the rest of the suite instead of disabling a real rule.
  TEST NOW RUNS BEFORE LINT, so a formatting failure can never again hide a
  broken test.
  THE FIRST GREEN RUN IS `76b5c4cc`, on `claude/calendar-dot-4riizs`, run 333,
  and this is the strongest verification this project has had. Read off the
  step list rather than inferred: Install (pnpm, frozen lockfile) success, Type
  check via tools/typecheck.py success, legal sync success, language store
  success, **Test success**, Lint success at `0 errors, 66 warnings`.
  WHAT THAT GREEN TEST STEP IS WORTH: `pnpm test` is `jest --watchAll=false`,
  which EXITS 1 when it finds no tests, so exit 0 means the suite really ran.
  It covers the nine `.test.ts` suites and `notification-race.test.js`, none of
  which a sandbox can execute. The Type check step is also the first CI
  typecheck this repo has had on the pinned compiler, since the old workflow's
  bare `npx tsc` was the silent-pass trap recorded above.
  I DID NOT READ THE PER-SUITE COUNTS out of the log, so "23 suites, N tests" is
  not recorded here. The step exited 0; that is the claim.
  THE 66 WARNINGS ARE PRE-EXISTING AND NOT MINE TO SILENCE: react-hooks/refs on
  `components/SkeletonCard.tsx:11` (the React Compiler readiness rules this
  config deliberately sets to warn), two import/no-named-as-default-member, and
  an unused `matchesWholeWord` in `lib/parse-subscription.ts`. Warnings do not
  fail `eslint .`, and turning them into work is a separate decision.
  THE LESSON, WHICH IS THE POINT: the fix was two lines and it sat there for
  months because the failure LOOKED like an opinion. Read the log, not the
  config, and check what a red check is actually red about before treating it
  as noise.

- A SECOND AUDIT PASS, 2026-09-20, from a nine point review by Codex. SEVEN
  findings were real and fixed, ONE was real and deliberately left alone with
  its threat model written down, and ONE was overstated. None of the first
  audit's fixes were touched.
  THE ONE THAT MATTERED, and it is worse than the entry above implies: the JWT
  fallback. `JWT_SECRET` defaulted to the string
  `subtrimmer-dev-secret-change-in-production` and refused to boot on it ONLY
  when `process.env.NODE_ENV === 'production'`. NOTHING IN THIS DEPLOYMENT SETS
  NODE_ENV: `backend/Dockerfile` did not, and Railway does not set it for a
  Dockerfile build. So the branch written to protect production was the one
  branch production never took. With `JWT_SECRET` unset in Railway the real
  service would boot signing tokens with a key that is committed to this
  repository, and forging a token for any user id is then one line.
  The first audit entry above says "the server refuses to boot on a default
  JWT_SECRET in production" and that claim was WRONG for this deployment. It was
  read off the code without asking whether the condition could ever be true
  here. A guard conditioned on an environment variable is only as real as the
  thing that sets the variable.
  WHETHER IT WAS EVER LIVE IS STILL UNKNOWN from a sandbox, and it is a ten
  second check in the Railway deploy log: the old build printed
  `WARNING: JWT_SECRET is using the default dev value` at boot if the variable
  was unset. If that line is there, tokens signed before the fix are forgeable
  by anyone who can read this repo and the fix is urgent rather than tidy.
  IT IS NOW REQUIRED UNCONDITIONALLY, with no fallback and no reference to
  NODE_ENV, and it exits before `app.listen`. The old default is ALSO refused by
  value: removing the fallback alone would leave a deployment that had copied
  that string into its environment running on a published key and looking
  configured. A secret in git history cannot be un-published. Short secrets warn
  rather than refuse, because absent and publicly-known are facts while "shorter
  than I would like" is a judgement, and a boot-time refusal on a threshold
  picked in a source file takes a working service down over one.
  DEPLOYING THIS CAN TAKE THE BACKEND DOWN, which is the point but must not be a
  surprise: `JWT_SECRET` must exist in Railway before the deploy, or the service
  will refuse to start. CHANGING it signs out nobody permanently: access tokens
  are JWTs and become invalid, refresh tokens are 40 opaque random bytes in the
  database and still work, so clients recover on their next refresh. It DOES
  invalidate unsubscribe links in already-sent email, because
  `unsubscribeToken` HMACs with the same secret.
  `NODE_ENV=production` IS NOW IN THE DOCKERFILE as defence in depth for the
  libraries that read it, and deliberately not what makes any security check
  fire. Both halves are pinned by tests.
  THE CODEMAGIC KEYSTORE FALLBACK IS GONE. When `CM_KEYSTORE` was absent but
  `CM_KEYSTORE_PASSWORD` was set, the signing step generated a fresh release
  keystore and ran `base64 $KEYSTORE_PATH`, printing the private key into the
  build log under a heading telling the reader to save that value as CM_KEYSTORE
  for future builds. Two problems, and the lasting one is the second: a build
  signed with a new key can never be uploaded to Play, which only accepts the
  upload key it already knows, so that path could not produce a usable artifact
  under any circumstances, while following its instruction would adopt as
  Trimio's permanent signing key one whose private half sits in a CI log for as
  long as the log is retained. Both workflows now require CM_KEYSTORE,
  CM_KEYSTORE_PASSWORD and CM_KEY_PASSWORD and exit 1 naming what is missing,
  the decode flow is unchanged, and an alias mismatch now FAILS the build
  instead of printing a warning and letting Gradle fail later for a less obvious
  reason. `__tests__/ci-secrets.test.js` asserts that every `base64` in that
  file is a decode, never an encode.
  THE PASSWORD RULE NOW COVERS ALL THREE PATHS. `PATCH /api/auth/profile` hashed
  whatever `newPassword` it was handed, so the one path that requires proving you
  know the current password was the one path with no rules at all. Severity is
  lower than it sounds and worth being accurate about: all three SCREENS already
  called `isPasswordValid`, so the app never sent a weak password and only a
  modified or non-Trimio client could reach it. It is still a server that trusted
  its client.
  IT ALSO NOW REFUSES OVER 72 BYTES, which is a correctness fix rather than a
  policy one: bcrypt hashes at most 72 bytes and silently ignores the rest, so
  two passphrases sharing that prefix both authenticate. BYTES, not characters,
  because this is UTF-8: an umlaut is two and an emoji is four, so 40 umlauts is
  80 bytes while `.length` reads 40.
  THE CLIENT GOT THE SAME LIMIT, or the server fix would have created a
  mismatch: the app validated the three requirements with no upper bound, so a
  long passphrase would have been accepted locally and refused by the backend in
  English. `isPasswordTooLong` in `components/PasswordStrength.tsx` is
  DELIBERATELY SEPARATE from `isPasswordValid`, which mirrors the three
  requirements the meter draws and whose false answer all three screens report
  as "at least 8 characters, one uppercase, one number": folding length into it
  would show that sentence to somebody whose password is 120 characters.
  IT COUNTS BYTES BY HAND, and the reason is worth keeping. `Buffer` is Node and
  does not exist on a phone; `TextEncoder` is NOT in Hermes and nothing in this
  app polyfills it, so `new TextEncoder()` would have thrown a ReferenceError
  inside the press handler and turned a validation message into a crash. The
  first draft of this used it. `for...of` over a string iterates by code point,
  so an emoji counts as one four byte step rather than two surrogate halves, and
  the arithmetic is checked against Node's own encoder in the test.
  LOGIN IS DELIBERATELY NOT VALIDATED and there is a test saying so. An existing
  user's password may predate any rule here and is still their correct password;
  validating at login would sign out real people with no way back. Existing
  accounts whose password exceeds 72 bytes keep working, because bcrypt truncates
  identically on both sides of this change.
  NODE 22 EVERYWHERE, replacing Node 18 in `backend/Dockerfile` (end of life
  April 2025, so no runtime or OpenSSL patches) and Node 20 in both GitHub
  workflows and both Codemagic workflows. Nothing blocks it: every backend
  dependency is pure JavaScript, so there is no native addon compiled against an
  ABI. `backend/package.json` engines is `>=22`.
  CI NOW USES PNPM, which is the whole point of `packageManager: pnpm@9.15.0`.
  `.github/workflows/checks.yml` ran `npm install --legacy-peer-deps`, which
  ignores `pnpm-lock.yaml` completely and re-resolves every range, so CI tested
  a dependency tree nobody had locally. It now uses `pnpm/action-setup@v4` with
  NO version pinned, which reads packageManager from package.json so the two
  cannot drift, plus `pnpm install --frozen-lockfile`, `tools/typecheck.py`
  instead of a bare `npx tsc`, and `pnpm lint` and `pnpm test`.
  `build-android.yml` was pinned to pnpm 8, WHICH CANNOT READ THIS REPO'S
  LOCKFILE: `pnpm-lock.yaml` is lockfileVersion 9.0, so that `pnpm install` was
  re-resolving rather than installing the locked tree. Also v4 now.
  THE LOCKFILE IS IN SYNC, verified offline before adding `--frozen-lockfile`,
  since that flag turns a stale lockfile into a CI failure: all 52 specifiers in
  `pnpm-lock.yaml` match `package.json` exactly. That rules out the usual cause
  of a frozen install failing, not every cause, since the full resolution graph
  cannot be checked without running pnpm.
  CI ALSO RUNS check-legal-sync.py AND check-language-store.py NOW. Both exist to
  catch a defect that breaks no build and fails no test, and both were a habit
  rather than a gate. This file listing them as pre-ship checks was the only
  thing making them run.
  SECURITY HEADERS ADDED, by hand rather than by adding helmet: four headers do
  not justify a dependency, and helmet's defaults include a CSP this page cannot
  take. `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, and HSTS
  (`max-age=31536000`) ONLY on a request that already arrived over TLS, which
  `req.secure` reports correctly because `trust proxy` is set. No `preload` and
  no `includeSubDomains`: the apex is forwarded by Squarespace rather than served
  here, so this service is not in a position to promise anything about it.
  NO CSP, AND NOT OUT OF CAUTION ALONE. Inventoried first: `backend/landing.html`
  carries FOUR inline `<script>` blocks and TWO inline `<style>` blocks and loads
  the PostHog snippet from `eu-assets.i.posthog.com`, sending to
  `eu.i.posthog.com`. A useful policy therefore needs nonces, which means
  `tools/build-landing.py` emitting them and the pages being served through a
  template instead of as static files. A policy loose enough to avoid that work
  (`unsafe-inline`) would buy almost nothing. Worth doing as its own change with
  the page tested in a browser; not worth breaking analytics or the signup form
  to look thorough.
  POSTGRES `rejectUnauthorized: false` IS UNCHANGED, ON PURPOSE, and this is the
  finding that was real and correctly left alone. Railway's Postgres image
  generates its OWN private CA and signs the server certificate with it, so no
  public root signs it and verification against the system trust store fails the
  handshake outright; the public TCP proxy additionally presents a certificate
  for a name that is not the host you dialled. There is no configuration of
  "verify against the public CAs" that both works and means anything.
  THE HONEST THREAT MODEL: the connection is ENCRYPTED but UNAUTHENTICATED.
  Passive eavesdropping on the path is covered, active man in the middle is not,
  and what limits that is the PATH rather than the TLS, since app and database
  are in one Railway project on its private network.
  `DATABASE_CA_CERT` IS THE WAY TO CLOSE THE REST. Railway's CA is available from
  the Postgres service itself; paste its PEM into that Railway variable and the
  pool verifies properly with no code change. Unset, behaviour is byte for byte
  what it was, so nothing about the running deployment changed today. The boot
  log now states which of the two it is doing.
  THE CLIENT API URL WAS THE OVERSTATED ONE. `lib/api.ts` did fall back to
  `http://localhost:3000`, but `app.json` sets `extra.apiUrl` to the HTTPS
  Railway host, so the fallback could only fire if that key went missing, and on
  a phone it would have produced failed requests rather than a cleartext leak to
  anybody. Closed anyway because of how it FAILS: it looked like a network
  problem rather than a broken build. A release build now refuses a missing or
  non-HTTPS endpoint and fails every request with a named cause. NOT a throw at
  import, which would replace the app with the crash screen for a mistake in one
  string; the real guard is the assertion over app.json in
  `__tests__/api-base-url.test.js`, which fails in CI before a build exists.
  `.gitignore` NOW COVERS `.env` and `.env.*` with `!.env.example`, and nothing
  of the sort was tracked before or after, confirmed with `git ls-files`.
  `google-services.json` STAYS TRACKED and is not an exception to that: the
  Firebase Android key in it is public by design, restricted by package name plus
  signing certificate.
  WHAT RAN, so the next session does not repeat it: 254 assertions across the 17
  runnable JS suites, the 18 in `calendar-legend.test.js` against the real
  modules, `node --check backend/server.js`, `bash -n` over all twelve
  codemagic.yaml script blocks, YAML parse of all three CI files,
  check-legal-sync.py, check-language-store.py, and a locale parity plus
  interpolation token check (614 keys each side, no drift, no dashes).
  NEGATIVE TESTED, all four new suites against the pre-change files: 37 failures,
  0 against the fixed ones. The ones worth naming are the authenticated password
  path, the byte counting, and the entire JWT block.
  WHAT DID NOT RUN, and must not be reported as passing: `tools/typecheck.py`
  (exits 2 here, and four TypeScript files changed, so this genuinely needs the
  owner's machine), `notification-race.test.js` (needs real jest), and the nine
  `.test.ts` suites. Nothing was deployed, published or pushed to master.
  THE REGEX LESSON, FOR THE FOURTH TIME IN THIS FILE: `jwt.verify\([^)]*JWT_SECRET`
  reports correct code as missing, because the real call is
  `jwt.verify(header.split(' ')[1], JWT_SECRET)` and the negated class stops at
  the `)` inside `split()`. A second one joined it: `/npm install/` matches
  `pnpm install`, so the assertion that CI no longer uses npm flagged the very
  line that fixed it. And a third: stripping `//` comments deletes from the `//`
  in `http://localhost` to end of line, which silently removed the strings an
  assertion was looking for and reported working code as broken.

- THE CALENDAR DOTS NOW HAVE A LEGEND, added 2026-09-20. The grid draws up to
  three category colours per day, and the colour was the only carrier of that
  meaning anywhere on the screen: tapping a day lists its subscriptions and
  never names the colour it just drew, so the mapping could be inferred one day
  at a time by somebody who thought to try. Eleven categories, five-pixel dots,
  no key.
  IT IS KEYED BY THE CANONICAL CATEGORY, NOT THE RAW ONE, which is the same
  shape as the renewalCounts bug already on record above. `getCategoryIcon`
  resolves every unrecognised name to one grey, so a legend built from raw
  names lists "gaming" and "books" as two entries against a single dot, naming
  a distinction the grid does not draw. `canonicalCategory` in
  `lib/category-label.ts` is that rule, and it is the one to reuse: derive from
  what is DRAWN, never from what the data happens to say.
  Only the colours present in the month being viewed, so it is a key to this
  grid rather than a fixed table of eleven rows most of which are absent, and
  it renders nothing at all in a month with no renewals.
  IT ALSO REPAIRS SOMETHING THE PALETTE CANNOT, and this is the part worth
  keeping. Measured against the real card grounds: `entertainment` #8E4F94 is
  2.79:1 and `insurance` #5A5FB5 is 2.82:1 on the DARK card (#16242E), and
  `other` #8B949C is 2.98:1 on the light one (#FCFBF8). All three are under the
  3:1 non-text floor. Nothing is wrong with the palette: it was validated for
  the Stats donut, which sits on warm white and carries a legend of its own.
  The calendar reused it on a dark card at 5dp with no key, which is the one
  place colour was the whole signal. A name beside the swatch is the fix that
  matters, since it retires colour-alone identity rather than trading one
  marginal contrast ratio for another.
  CATEGORY NAMES WERE NEVER LOCALISED ANYWHERE, and this is what forced the
  issue. Every surface renders the raw lowercase API string through a
  `textTransform: "capitalize"`, which reads acceptably in English by accident.
  `categoryNames` in both locale files now holds all eleven, and
  `useCategoryLabel` resolves them, falling through unchanged for a CUSTOM
  category, which is the user's own word. Each translated name is a single
  capitalised noun in both languages on purpose, so the capitalize transform
  stays a no-op: the trial-toggle lesson above is what happens when a string in
  a shared transform turns into a sentence.
  `app/(tabs)/analytics.tsx` STILL SHOWS RAW CATEGORY NAMES in the donut
  legend, deliberately left alone as out of scope. The helper now exists, so
  fixing it is a one line change per call site rather than a translation job.
  `__tests__/calendar-legend.test.js` pins all of it, 18 assertions, and every
  guard was negative tested against the defect it exists to catch: keying on
  the raw category, copying the English name into the German file, rendering
  the legend unconditionally, putting the name on textMuted, and letting the
  grid resolve categories itself each produce exactly one failure.
  NOT TYPECHECKED. `tools/typecheck.py` exits 2 here as designed, and three of
  the five files are TypeScript, so this one genuinely needs the owner's
  machine before it ships.

- AN AUDIT PASS, 2026-09-20, FOUND FOUR DEFECTS AND ALL FOUR WERE INVISIBLE,
  which is the only thing they had in common. A date rendered, a word rendered,
  a bar rendered, a button responded to a tap. On master at `ba477140`, behind
  a green CI run 351 on that exact commit with the typecheck, the full jest
  suite and lint all passing on a real runner.
  THE ONE THAT MATTERED MOST: the subscription card named the WRONG DAY west of
  UTC. `app/(tabs)/subscriptions.tsx` still did `fmtD(new Date(sub.nextBillingDate))`,
  the exact call this file's own parseApiDate entry says never to make again.
  MEASURED across eight zones: a 16 October renewal read "15 Oct" in New York,
  Los Angeles, Sao Paulo and Mexico City, and 16 Oct in Vienna, Tokyo, Auckland
  and UTC. The currency picker offers USD, CAD, BRL and MXN, so those users are
  real rather than hypothetical.
  WHAT MAKES IT WORSE THAN THE ORIGINAL 2026-09-18 BUG: the calendar was fixed
  and this was not, so the SAME subscription named two different days on two
  screens, and the card was the wrong one. `parseApiDate` was already imported
  in that file and already used on `trialEndDate` thirty lines above the defect.
  A fix applied to the screen that was REPORTED is not a fix applied to the
  class, and the way to tell the difference is to grep for the bad call, which
  takes one command: `grep -rn "new Date(sub\." app/ components/`.
  IT ALSO NOW GUARDS ON THE PARSED DATE rather than the raw field, so an
  unreadable value renders the "no date" string instead of "Invalid Date".
  THE OTHER THREE, each with its own entry above or below: three surfaces still
  rendering raw API identifiers, the weekly spending chart counting charges that
  never happen, and thirteen icon-only buttons that told a screen reader nothing.
  HOW `buildTips` WAS LOCALISED WITHOUT REPEATING ITS OWN CRASH. It is an
  exported function, so it cannot call `useCategoryLabel`. The obvious move is a
  new parameter, and that is EXACTLY what shipped `TypeError: 50 is not a
  function` to every dashboard in September 2026. Instead `lib/category-label.ts`
  now exports a plain `localiseCategory(category, t)`, and buildTips passes the
  `t` it is ALREADY handed, so the signature does not change at all. The hook
  delegates to the same function so the two cannot drift.
  ITS `t` PARAMETER DELIBERATELY REUSES THE EXACT SIGNATURE `app/insights.tsx`
  ALREADY DECLARES, `(key: string, opts?: Record<string, unknown>) => string`,
  rather than a narrower one. Under `strict` the assignment from i18next's own
  TFunction is the part a sandbox cannot check, and that shape is already proven
  against a real compiler by buildTips' two call sites. Reusing a proven type is
  cheaper than inventing one and hoping. CI then confirmed it.
  A TEST NOW PINS THE buildTips SIGNATURE against what its call sites pass, so
  the next person tempted to add a parameter there fails before shipping.

- THIRTEEN ICON-ONLY BUTTONS SAID NOTHING TO A SCREEN READER, fixed 2026-09-20.
  A TouchableOpacity whose only child is an icon carries no text, so TalkBack
  announces "button" and stops. Zero accessibility props existed on
  `subscriptions.tsx` (30 touchables), `(tabs)/profile.tsx` (13) or
  `(tabs)/index.tsx` (12), while the calendar, the tab bar and the FAB all had
  them, which is what made it look handled.
  THE THREE THAT ACTUALLY COST SOMETHING. The subscription card carries pause,
  edit and DELETE as three identical unlabelled icons per row, so with ten
  subscriptions that is thirty anonymous buttons and one of them destroys data.
  The five review stars were indistinguishable from each other, which makes
  rating not awkward but IMPOSSIBLE. And the password visibility toggle on all
  three auth screens gave no way to know whether your password was currently on
  screen, which is the one thing that control exists to tell you.
  THIRTEEN LOCALE KEYS, both languages, following the `<section>.a11y<Name>`
  convention the calendar already established. The export buttons use
  `accessibilityHint` for the premium requirement rather than a second label
  variant, since a hint is exactly what that is.
  THE GUARD IS THE SCAN, NOT THE LIST. `__tests__/audit-fixes.test.js` walks
  every tsx file in app/ and components/, finds every touchable whose content is
  icons with no `<Text>`, and fails printing any that carry no
  accessibilityLabel. That covers buttons nobody has written yet, which a
  hardcoded list of thirteen call sites would not. It reported all thirteen
  against the previous code.
  THE SHAPE, WHICH THIS FILE HAS NOW RECORDED THREE TIMES: accessibility defects
  fail precisely where nobody is looking. The renewalCounts bug was invisible to
  anyone who could see the dots, this was invisible to anyone who could see the
  icons, and neither breaks a build, fails a test or draws a support email.

- `assets/play-store-icon.png` is the 512 square listing icon, a
  SEPARATE asset from the launcher icon. Play Console requires exactly
  512 and rejects an alpha channel.
- MARK: a chevron pointing right, inner edge a V, outer edge a circular
  arc, with a mint triangle nesting into the V. Regenerate everything
  from the repo root with `python3 tools/trace-mark.py && python3
  tools/make-icons.py && python3 tools/make-splash.py && python3
  tools/make-og.py && python3 tools/make-svg.py`.
- The mint triangle sits on the page ground, not on the chevron, so on
  light grounds it takes `#1F7A62` and on navy it takes `#55C6A3`. At
  21px a 1.9:1 triangle is a ghost, which is why the site header uses the
  deepened mint and the navy footer the bright one.
- SPLASH: Android 12+ only allows an icon on a solid colour for the OS
  splash, so the illustrated launch screen is NOT the OS splash. It is
  `assets/splash.png`, drawn by `components/AnimatedSplash.tsx` once the
  app mounts, with `resizeMode="cover"` so the wave reaches the bottom
  edge. The OS splash is `assets/splash-icon.png` (the navy mark) on warm
  white, matching the screen that follows it so there is no colour flash.
  Do not try to move the rings, wordmark or wave into the OS splash.
- PLAY STORE ASSETS: the owner confirmed (2026-09-09) that the new
  screenshots and the corrected listing icon are uploaded to Play Console.
  They are a Console upload and never needed a build or a release. The
  feature graphic was not separately confirmed, so check its state in
  Console rather than assuming either way. The promo video re-cut still
  wants those same shots.
- The mark mismatch is RESOLVED: 1.0.3 is live, so the Play Store app and
  subtrimio.com both show the chevron.
- In progress: Phase 2 (posting cadence). The old promo
  (`trimio_promo_clean_vertical.mp4`) is superseded and not worth re-cutting.
- VIDEO IS NOW A PIPELINE, not hand editing. `tools/make-cut.py` builds a cut
  from a JSON spec in `cuts/` and REFUSES anything breaking the rules before it
  renders a frame: dash as clause punctuation, Apple named, a decimal point in
  German copy, a line too short to read twice, type outside the 25 to 75 percent
  caption band, missing footage. `tools/test-make-cut.py` feeds each rule
  something that breaks it and fails if the renderer accepts it, plus four cases
  it must NOT reject including a compound hyphen, which is German spelling and
  was over-corrected once already. Run it after touching the renderer.
  Three scene types: `card` (brand frame, no footage), `reframe` (crop a region
  of a clip and inlay it, scaling to fill a content box that clears both UI
  zones, so a tight crop comes out LARGER than in the source), and `clip`
  (passthrough for footage that already has its own composition; `reframe` would
  stack a second header on it). ffmpeg comes from `imageio_ffmpeg`, since there
  is no system ffmpeg in a sandbox, and it is installable here, see the entry
  below.
- THE VIDEO TOOLS DO RUN IN A SANDBOX, learned 2026-09-25 reviewing a UGC clip,
  and this corrects what the entry above implies. `pip install imageio-ffmpeg
  pillow` SUCCEEDS through the agent proxy, so a cloud session has both ffmpeg
  and PIL and can decode, measure and re-render video. Worth knowing before
  concluding that a video question cannot be answered from here: that whole
  review was frames extracted with ffmpeg, caption and safe zone positions
  measured with PIL, audio levels read with `volumedetect`, and the real icon
  rendered from `tools/make-icons.py` for a side by side against the frame. The
  numpy and OpenCV note further down still stands, since those were not
  installed and were not tried.
  `brand-video.py` COULD NOT RUN AT ALL UNTIL THE FONTS WERE FIXED, and the
  failure named nothing. Four generators, make-cut, make-og, make-splash and
  make-youtube, each hardcoded
  `/usr/share/fonts/opentype/montserrat/Montserrat-%s.otf`, which is a fact
  about one machine rather than about this repository, and PIL answered
  `OSError: cannot open resource` without naming the file it wanted or the
  directory it looked in.
  `tools/fontpath.py` IS THE FIX and is the one place to change now. It tries
  the system install first, so a machine that has it is unaffected, then falls
  back to `assets/fonts/Montserrat-*.ttf`, which the repository already carries
  because the app ships them. FreeType reads a TrueType file whatever the
  extension claims, so the two are interchangeable here. A miss refuses BY
  NAME, printing both paths it tried, because not knowing where to look was the
  entire cost of the original failure.
  MEASURED RATHER THAN ASSERTED: with `/usr/share/fonts/opentype/montserrat`
  DELETED, the same `brand-video.py` command produced a file BYTE IDENTICAL to
  the one rendered while the fonts were present. The fallback therefore changes
  no output at all, only where the tool can run.
  THIS IS THE typecheck.py LESSON A SECOND TIME: a tool that exists to enforce
  a rule, that cannot run on the machine where the rule is needed. There it was
  a shebang Windows would not honour, here a font path only one machine had.
  When a tool exists to catch a failure, check that the tool itself runs where
  it has to.
- WHAT THE PLATFORM COVERS, measured not guessed: the bottom 20% and the right
  15% of a vertical frame. Every video sent for review before 2026-09-16 put its
  own footer, the app's tab bar or the floating button inside that strip.
- THE SHORTS THAT EXIST, all English because the recordings are English:
  auto-fill paste, savings toast into the referral nudge, duplicate catch, and
  the cancellation guide. German Shorts need a German RECORDING, not German
  subtitles over an English screen, which would tell a German viewer the app is
  not localised when it has 589 keys and a toggle in Settings.
- `video-rerecord-brief.md` IS THE HANDOFF for the next recording, written so
  Codex or the owner can execute it without re-deriving anything: findings with
  timestamps, capture setup, an eight beat shot list, and a checklist. Its two
  highest value lines are record at 1080 rather than 720, and hold the payoff
  frame about four times longer than feels right. The best still in the whole
  capture, pasted email plus Detected line plus filled fields all at once, lasted
  2.5 seconds.
- GENERATED VIDEO MUST NEVER TOUCH THE UI. Every model smears text and the screen
  IS text. Earlier drafts produced "Trlmio", an iPhone running an Android-only
  app, and a green mock dashboard that is not Trimio's. Generative tools are fine
  for the human half of a frame and never the screen half. Higgsfield is the
  connected generator; there is no Runway connector and none is needed.
  THAT INCLUDES THE MARK, and a UGC tool cannot be told otherwise. Asked for a
  logo, Zeely invented one: the 2026-09-18 English render put it on the sweater
  as an embroidered patch with the mint triangle crossing into the chevron's
  notch. It was stable across all 13 seconds and recognisable, so it was not the
  Pac-Man failure, but it is not the artwork either.
  `tools/brand-video.py` IS THE ANSWER, added 2026-09-18. It composites the mark
  onto a finished clip afterwards, through `make-icons.draw_mark`, so the same
  masks every other Trimio surface uses. Two things, either or both: a corner bug
  on a small navy plate, and an end card rendered by `make-cut.render_endcard`,
  which means the copy rules, the contrast floor and the caption band are
  enforced by the same code that guards every other cut.
  IT KEEPS THE AUDIO, which is the whole reason it is not a scene type in
  make-cut.py. That pipeline passes `-an` to every scene and its concat carries
  no audio stream at all, because it was built for silent screen recordings. Run
  a talking head through it and the captions land correctly and the voiceover
  disappears, which is the entire content. The end card tail gets a matching
  silent track, or concat drops audio from the whole output rather than just the
  tail.
  TOP LEFT FOR THE BUG IS NOT TASTE. The platform paints its own UI over the
  bottom 20% and the right 15%, so those are the two places a watermark cannot
  go, and top left is what remains.
  A LOGO PASTED ONTO A PROP PHONE IS THE SAME MISTAKE WEARING A DISGUISE, and
  it cost a promo on 2026-09-18. A UGC render had the actor hold a phone up to
  camera, and the icon was pasted onto the screen afterwards. At thumbnail size
  it looked fine, which is why it was first waved through here. At full
  resolution it was obviously a sticker: a white halo around the tile, a smeared
  grey artefact above it where the previous screen content had been half erased,
  no perspective match to a phone that is visibly tilted, and none of the warm
  window gradient the rest of the screen carries.
  THAT PARTICULAR SHOT CANNOT BE FIXED IN POST, and reaching for it wastes an
  afternoon. Repairing a pasted screen needs per frame tracking and a homography
  across the whole handheld take. There is no numpy, no OpenCV and no tracker in
  a sandbox, and ffmpeg's `perspective` filter is static.
  BUT A PHONE IN FRAME IS NOT ITSELF THE PROBLEM, and this note used to say it
  was. It told the next reader to put "nothing held up to camera" in every
  prompt, which is wrong and would throw away the most natural shot this product
  has: it is an app, and a person holding a phone is the honest picture of using
  one. The 2026-09-19 render proves it. The owner fed Zeely a REAL screenshot of
  the dashboard and the result is genuinely their app, checked against the source
  rather than eyeballed: `dashboard.goodAfternoon`, the budget card with its
  percentage badge, `of {budgetGoal}`, `"{{amount}} remaining"`, and a green bar
  that is the real `success: #1F7A62` shown under 70%. Even the pink cast is
  honest, being `#F7F6F1` warm white under warm room light.
  THE REAL LINE IS BETWEEN SUPPLYING THE SCREEN AND LETTING THE MODEL INVENT IT.
  Supply a real screenshot and the screen is true. Ask for "an app" and you get
  "Trlmio" and a green dashboard that is not Trimio's.
  WHAT A GENERATIVE MODEL STILL COSTS YOU, even with a real screenshot, is
  SHARPNESS. It re-renders everything in frame, so the headline and the big total
  survive and the label lines under them go soft. That is a quality tradeoff to
  accept or avoid deliberately, not a reason to remove the phone. If a specific
  UI detail has to be legible, that beat comes from a real screen recording
  through make-cut's `reframe`, which uses actual pixels.
  AND THE LESSON UNDERNEATH, which is the one worth keeping: this file's own
  codebase answers questions like "is that really our UI" in about thirty
  seconds. Grepping `locales/en.json` and `app/(tabs)/index.tsx` would have
  settled it before a single claim was made, and was not done. Measure, including
  when the thing being measured is your own product.
- VIDEO CAPTION CONSTRAINTS, the reasons the old cut needs redoing and the
  traps in redoing it: no Apple App Store badge (Android only, the Play link
  is `play.google.com/store/apps/details?id=com.trimio.app`); TikTok and
  Reels both cover roughly the bottom 20% and right 15% of a vertical frame
  with their own UI, which is what caused the caption overlap, so keep
  captions in the middle band; and Soft Mint must never sit behind white
  caption text (2.1:1), use Ink Navy behind white, or `#1F7A62` for text
  that has to read as mint. The two live taglines are "Know before you pay"
  and "Wissen, bevor abgebucht wird", and THEY DO NOT BACK TRANSLATE INTO
  EACH OTHER. That is deliberate, decided 2026-09-14, and it is the one
  place in this product where the two languages say different things on
  purpose. German renders it as "before it is debited", because a renewal is
  not an act you perform: the money is taken while you do nothing, and
  `abbuchen` is the verb a German bank statement uses, which is also how
  every in-app English string already puts it (`chargedOnExpiry`, "You will
  be charged {{amount}} automatically"). English keeps the shorter, punchier
  "you pay" because a tagline is transcreated rather than translated, and
  four words beat five on a share card. DO NOT "fix" either side toward the
  other, in `tools/landing-de.json`, the store listings, or the video
  captions. This entry used to record the English as "Know before you're
  charged", which appears on no shipped surface at all.
- A SoLoader NATIVE CRASH IS ON RECORD AND WAS DELIBERATELY NOT FIXED
  (2026-09-08, Sentry). `SoLoaderDSONotFoundError: couldn't find DSO to
  load: libc++_shared.so` at `MainApplication.onCreate`, one user, fatal,
  every launch. The diagnosis: SoSource 0 reported the app's native library
  directory as `/lib/x86_64` while SoSource 1 searched `/lib/arm64-v8a`
  inside the split APKs. The device was `HRY-LX1T`, an Honor 10 Lite, which
  is Kirin 710 and therefore ARM64 with no x86_64 anywhere in it, installed
  from Play (`installerStore = com.android.vending`, `isSideLoaded = false`)
  on versionCode 39. So the APK search path was right and the INSTALL was
  corrupted: Android linked the app to an architecture the phone does not
  have. Nothing in this repo causes it, confirmed by grepping the whole
  build chain (plugins, app.json, codemagic.yaml, fix-gradle.sh) for
  `abiFilters`, `extractNativeLibs`, `useLegacyPackaging`, `enableSplit` and
  `reactNativeArchitectures` and finding no overrides at all. It cannot be
  fixed over the air either, since SoLoader runs before any JS.
  WHAT WOULD CHANGE THE DECISION: the same crash on versionCode 40, more
  than a handful of users, or a SECOND manufacturer appearing. Any of those
  and the mitigation is `useLegacyPackaging true` in the next native build,
  which makes the installer extract the .so files to the lib directory
  instead of reading them from inside the APK. Not worth a build for one
  corrupted install on a superseded versionCode.
- A SIGBUS IN FREETYPE, 2026-11-08 (Sentry email, owner's screenshot):
  `SIGBUS: BusError` in `TT_RunIns` under `FT_Load_Glyph`, project
  react-native, production, fatal, Sentry user id `7c4e5fc7-...` (a random
  install id: the app never calls Sentry.setUser, so it names no account).
  That is Android's font rasteriser running a font's hinting bytecode.
  THE FONT FILES WERE MEASURED AND ARE CLEAN, so do not repeat it: the five
  Montserrat TTFs (unchanged since `71dccb10`, 2026-08-07, so identical in
  builds 40 and 41 and every update) parse in fontTools 4.68 (1961 glyphs,
  fpgm and prep present, about 1166 glyphs carry bytecode), and FreeType
  2.13.2 ran hinted `FT_LOAD_DEFAULT` on every glyph at every ppem 6 to 72,
  656,935 loads, no fault. A bug in the fonts would also hit every phone.
  THE CAUSE IS FOUND, 2026-11-09. The owner reported it happened once, on
  tapping Check for updates in Help & Support, which then called
  `Updates.reloadAsync`. expo-asset 11.1.7 (SDK 53) copies each font out of
  the APK (an update whose fonts match the embedded ones maps them to
  `file:///android_res/raw/...`) into `cache/ExponentAsset-<md5>.ttf` on every
  font load, and `getMD5HashOfFileContent` builds a DigestInputStream it never
  reads, so it hashes zero bytes, never matches, and the copy is REWRITTEN IN
  PLACE (`localUrl.outputStream()` truncates first) on every load. Harmless on
  a cold start, where nothing has the file open. A reload keeps the process, so
  the old screen's Typeface (Typeface.createFromFile maps the file) is still
  mapped while the new bundle truncates it, and FreeType reading a glyph from
  the cut part is a bus error.
  REPRODUCED, not argued: FreeType 2.13.2 mapping a copy of the real
  Montserrat-Regular.ttf, truncated and partly rewritten mid use, died with
  SIGBUS, and gdb put it at `TT_RunIns` < `tt_size_run_prep` <
  `TT_Load_Glyph` < `FT_Load_Glyph`, the Sentry frame. The two safe patterns
  (no rewrite; write to a temp file and rename) both survived 1961 hinted
  loads. expo-updates itself was read and is clean: it skips an asset that
  exists and writes new ones through a temp file.
  ON PHONES SINCE THE 2026-11-09 PUBLISH (`01a1bff4-...`).
  FIXED IN THE APP, `app/help-support.tsx`: the button downloads, then says
  "Update downloaded. Close Trimio fully ... and open it again", and never
  reloads. One reopen instead of none; still one fewer than before the button
  existed. Nothing else in app/, components/ or lib/ calls `reloadAsync`, and
  `__tests__/update-check.test.js` scans for it. Its premise test reads the
  installed expo-asset and fails once the hash really reads the file (it does
  in expo-asset 12, SDK 54), which is the moment to reconsider, after measuring.
  WHO ELSE CAN HIT IT: essentially nobody. Real users never tap that button, and
  expo-updates applies updates on a cold start. The one other in process reload
  is expo-updates' own error recovery after a JS crash on launch, which is rare
  and not ours to change. The rewrite on every cold start is still about 1MB of
  writes per launch, wasted but not dangerous; it ends with SDK 54.
  THE OWNER READ THE SENTRY ISSUE PAGE, 2026-11-11, and reports it "ok"
  (their report, not a screenshot). Nothing on it contradicts the cause. What
  exactly it showed (the reload breadcrumb, the event time against a tap that
  found an update, no further events) was not captured, so do not later quote
  any of those as read.
- That crash was only ever visible because of Fix 9 in `fix-gradle.sh`,
  which adds native Sentry auto-init through AndroidManifest meta-data so
  crashes BEFORE the JS bundle loads still report. Do not remove it.
- LOCALE PARITY NEEDS TWO CHECKS, NOT ONE. Matching key counts are not
  enough. On 2026-09-10 both files were at 562 keys with nothing missing in
  either direction, and `accountSettings.thresholdHint` was still broken:
  the call site passes `{ symbol: currency.symbol }`, English spent it on a
  closing "Default: {{symbol}}50/mo.", and the German had dropped that
  sentence, so German readers were told which subscriptions get flagged but
  never what the threshold defaults to. i18next ignores an unused
  interpolation value silently, so nothing crashed. ALWAYS compare the
  `{{...}}` tokens of each key across the pair as well as the key names.
  A scan of every `t("...")` in app/, components/ and lib/ found 520
  distinct keys with zero missing and zero template-literal keys, so that
  scan is complete rather than partial.
- RENEWAL REMINDERS WERE ENGLISH ONLY UNTIL 2026-09-18, and that was the largest
  localisation gap in the product as well as the least visible. `lib/notification-
  scheduler.ts` hardcoded every string it sent: "in 7 days", "{{name}} renews
  {{when}}", "will be charged on", "trial ends tomorrow", "Cancel now if you
  don't want to be charged". A notification is the one surface you cannot find by
  opening the app and looking, which is why 589 translated keys, a German store
  listing, German legal documents and a German landing page all coexisted with it.
  It matters more than its size suggests: the reminder IS the product. "Wissen,
  bevor abgebucht wird" is a promise kept by this file and almost nowhere else.
  FORMATTING IS LANGUAGE AWARE TOO, not just the words. German writes a decimal
  COMMA and puts the symbol after the amount, so it renders "10,00 €" rather than
  "€10.00". This project already refuses a decimal point in German copy elsewhere
  (`tools/make-cut.py` rejects a render containing one), so the notification had
  been breaking a rule the video pipeline enforces on captions. The date also
  follows the APP language now: a bare `toLocaleDateString()` uses the DEVICE
  locale, so a German user on an English phone got an English date inside German
  text.
  SWITCHING LANGUAGE NOW RESCHEDULES, which is not optional here. The OS bakes
  the text in when the notification is scheduled, so pending reminders keep the
  old language until something reschedules them, and the only thing that did was
  the dashboard's subscriptions query happening to refetch. `setLanguage` now
  calls a fire-and-forget reschedule that reads the cached list out of
  `lib/query-client.ts`, swallowing everything: changing language must succeed
  even with notifications denied or the cache empty.
  ALSO ON RECORD, since it will matter at the next SDK bump: reminders are
  scheduled from `onSuccess` on a `useQuery` in `app/(tabs)/index.tsx`. That
  option EXISTS in `@tanstack/react-query` 4.32.0, which this project pins, and
  was REMOVED from useQuery in v5. Upgrading to v5 without moving that call would
  silently stop every reminder in the app, with nothing erroring anywhere.
- A CHECK BEFORE AN `await` DOES NOT GOVERN WHAT HAPPENS AFTER IT, and that is
  the shape of the notification cancellation bug fixed 2026-09-18 (Codex's
  recheck of 31a93689). `scheduleRenewalReminders` checked the session
  generation at the top of each subscription, which reads like the race is
  covered and is not: the dangerous moment is INSIDE the enqueue. Sign out while
  `scheduleNotificationAsync` is in flight and it completes afterwards, the OS
  keeps the notification, and the same iteration then queues the TRIAL reminder
  with no check in front of it at all. So `await cancelAllReminders()` could
  return with the queue empty and two of account A's notifications appear in it
  a moment later, names and amounts included, on a device that may not be theirs.
  THE RULE: a pre-call check decides whether to START; only a post-call check
  decides what EXISTS. Every enqueue now goes through `enqueue()`, which checks
  on both sides and cancels the identifier it was just handed if the session
  moved, and a false answer aborts the whole run rather than just that enqueue.
  Both a cancel and a schedule now take the NEXT generation, so a newer run
  invalidates an older one exactly the way a sign-out does. Two overlapping runs
  used to share a number and neither could stop the other, while the newer one's
  opening `cancelAll` wiped what the older one had queued and the older one kept
  adding to the queue the newer one owned. That is how switching reminders OFF
  could be undone by an enabled run that was already in flight.
  THE SWEEP IN `cancelAllReminders` IS GENERATION GUARDED AND THAT IS NOT
  OPTIONAL: it fires after the in-flight run settles, which can be long after
  somebody has signed in again, so unguarded it would clear the NEW account's
  reminders. It is also deliberately not awaited into the caller, because a run
  parked inside an OS call that never returns must not be able to hang a
  sign-out.
  MEASURED, not reasoned about. `__tests__/notification-race.test.js` drives the
  real scheduler against a mocked OS queue whose enqueue can be made to hang on
  demand, which is the only way to express "while pending". Against the previous
  code the cancel case leaves 2 notifications behind and the disable case leaves
  2; against the fix both are 0, and the working paths still queue 2.
- SWITCHING LANGUAGE USED TO SILENTLY TURN REMINDERS BACK ON, fixed the same
  day. `lib/language-store.ts` reschedules on a language change, because the OS
  bakes the text in at scheduling time and pending reminders would otherwise
  stay in the old language. It called the scheduler with no preferences, and the
  scheduler's `{}` default means push on, renewal alerts on, three day lead. So
  changing language re-enabled reminders somebody had switched off and replaced
  a seven day choice with three. Nothing errored, and the scheduler was right
  the whole time: only the caller was wrong, which is why a scheduler unit test
  could never have found it.
  THE GENERAL RULE THIS PROJECT KEEPS RELEARNING: a default that means "not
  loaded yet" is not consent. Absent still means ON in the scheduler, on
  purpose, because dropping reminders because a query was slow is the one
  failure this product cannot afford. Every CALLER must pass what it knows.
  `prefs ?? {}` ONLY FIXED THE CACHED CASE, which Codex pointed out reviewing
  81b709ba. With the preferences query not yet resolved it still fell through
  to the scheduler's enabled default, so a language switch before the dashboard
  had loaded re-enabled reminders somebody had turned off: the same bug in a
  narrower window. `rescheduleReminders` now RETURNS rather than defaulting.
  Skipping costs pending reminders staying in the previous language until the
  next refetch reschedules them properly. Not skipping costs somebody
  notifications they explicitly opted out of. Those are not close.
  `tools/check-language-store.py` IS THE BEHAVIOURAL COVERAGE, since jest cannot
  provide it (see below). It copies the real module to a temporary directory
  with ONLY its import specifiers rewritten to local stubs, runs it on Node's
  native TypeScript stripping, and reads what the store actually passed the
  scheduler. Nothing is reimplemented, so the store's own logic decides the
  result.
  NEGATIVE TESTED AGAINST THIS REPO'S OWN HISTORY, which is the cheapest honest
  way to prove a guard works: five failures against `31a93689` (no preferences
  passed at all), exactly one against `43e0df2f` (the `prefs ?? {}` half fix,
  which left the unloaded case open), and clean against current. It also REFUSES
  with exit 2 rather than passing when node is too old to strip types or when
  the store stops importing something a stub provides, because stale stubs would
  quietly test the wrong module. Same shape as `tools/typecheck.py`: a check that
  cannot run must say so, never exit 0.
  THE DECISION NOT TO FIX JEST INSTEAD, taken 2026-09-18 with the owner's
  agreement: making jest execute that path needs a babel plugin devDependency
  plus a transform override coupled to jest-expo's preset internals, which are
  not a stable API across SDK bumps, and none of it can be verified from a
  sandbox. A build-config change nobody can test, to cover three lines, is a
  worse trade than this script.
  JEST CANNOT EXECUTE `rescheduleReminders` AT ALL, and this entry used to claim
  `__tests__/language-reminders.test.js` drove the real store, which was wrong.
  It reaches its three dependencies through dynamic `import()`, babel leaves
  those untransformed, and jest's VM rejects them with
  `ERR_VM_DYNAMIC_IMPORT_CALLBACK_MISSING_FLAG` ("A dynamic import callback was
  invoked without --experimental-vm-modules"). The store's own try/catch
  swallows that, so a behavioural test there goes green having run NOTHING,
  which is the exact failure mode this file keeps recording. Metro handles
  dynamic import, so only the test is affected, never the app. Making it
  executable needs a babel plugin devDependency (pnpm will not resolve one that
  is not explicitly installed) or a transform change, which is not worth it for
  a three line caller. The test is therefore a SOURCE-READING one that says so
  in its own header, and the behaviour was verified by running the real store
  outside jest against both the old and the new code.
  THE SHAPE TO REMEMBER: a fire-and-forget call inside its own catch is the
  right design here and it is also the thing that hides a test harness failing
  to run. When a swallowed path is under test, prove the code RAN before
  believing what it asserts.
  AND THE REGEX LESSON, since it cost two wrong answers about correct code: an
  argument list has nesting in it. `scheduleRenewalReminders\([^)]*prefs` stops
  dead at the `)` inside `useCurrencyStore.getState()`. Count brackets, do not
  match them.
- THE BILLING DAY IS NOW STORED, because `next_billing_date` cannot carry it.
  `subscriptions.billing_anchor_day SMALLINT`, added 2026-09-18. A month is not
  a fixed length, so a subscription due on the 31st has to be WRITTEN as 28
  February, and `advanceBillingDate` derived its anchor from the date it was
  advancing. That survived within one call and was lost the moment the clamped
  value was persisted, and a real advance is one call per request with a
  database write in between: 31 January became 28 February and then 28 March,
  permanently. The earlier tests missed it because they pass an explicit anchor
  of 31 or advance several months inside a single call, and production does
  neither. Measured across the persistence boundary: `2026-02-28 2026-03-28
  2026-04-28` before, `2026-02-28 2026-03-31 2026-04-30` after.
  THE BACKFILL DELIBERATELY RECOVERS NOTHING. It reads the day
  `next_billing_date` already says and writes ONLY the new column, never a date.
  A stored 28 February cannot prove whether 28, 29, 30 or 31 was meant, so
  guessing would move real billing dates on real subscriptions to settle a
  question the data cannot answer. A row that has already drifted stays drifted,
  which is the behaviour we already had, and everything created or edited from
  now on carries the true day. The anchor only moves when the DATE is
  deliberately set (a date the user picked, or a regenerated one after a cycle
  change) and is never re-derived from the stored value.
  THE CLIENT NEEDS IT TOO, or the calendar and the charge disagree: `formatSub`
  sends `billingAnchorDay` and `lib/recurrence.ts` clamps from it. Weekly
  ignores it, since there is no day of month to preserve. A yearly 29 February
  correctly returns to the 29th in the next leap year.
  THE MIGRATION RAN AND THE COLUMN IS THERE, read off the live database on
  2026-09-18: `billing_anchor_day | smallint` in `\\d subscriptions`. The owner
  also confirmed the backfill. As with the publish above, the counts were not
  written down here, so this records that it was checked rather than what it
  said. If a month-end subscription ever drifts again, re-run
  `select count(*) total, count(next_billing_date) dated,
  count(billing_anchor_day) filled from subscriptions;` before assuming the
  code is at fault: an unfilled column and a broken anchor look identical from
  the app.
  AND THEN AN ORDINARY EDIT THREW IT STRAIGHT BACK AWAY, caught by Codex's
  review of 81b709ba within hours of the above shipping. `subscriptions.update`
  read a SUPPLIED `nextBillingDate` as a CHANGED one. The edit form seeds its
  date field from the stored row and posts every field back, so renaming
  Netflix resubmitted the clamped 28 February, which was taken as a deliberate
  choice of the 28th and overwrote the anchor of 31. One rename and a month-end
  subscription was drifting again. Measured, not argued: anchor 31 went to 28
  and the next advance gave 2027-03-28 instead of 2027-03-31.
  THE FIX COMPARES THE CALENDAR DAY against the stored one and only treats a
  DIFFERENT day as a change. Deliberately server side rather than client side:
  clients already installed cannot be changed and will go on resubmitting
  unchanged dates for as long as somebody skips an update, so a client-only fix
  would leave the bug live on every phone that has not updated. Codex asked for
  both halves; the client half was skipped ON PURPOSE, because the server is
  authoritative and correct on its own and the alternative was an untestable
  change to the busiest form in the app for no behaviour that is not already
  guaranteed. If a future reader wants it anyway, it is defence in depth, not a
  fix.
  ONE CASE REMAINS UNRESOLVABLE and is not worth pretending otherwise: somebody
  sitting on a clamped 28 February who OPENS the picker and deliberately
  chooses 28 February meaning "bill me on the 28th from now on" keeps the
  anchor of 31. Nothing in the payload distinguishes that from not touching the
  field, and no client-side dirty flag fixes it either, since both produce the
  same date. Preserving is the safer default of the two. Changing the cycle, or
  picking any other day, sets the anchor as expected.
  MY OWN COMMENT IN THAT BLOCK ALREADY SAID "editing a name or a price must not
  touch it" while the code did the opposite. That is the third time in this file
  a comment has documented an intention rather than the behaviour, after
  `lib/pricing.ts` and the removed entitlement fail-open. A comment describing
  what the code SHOULD do is worth a test that checks it does.
- THE JEST SUITES CANNOT RUN IN A SANDBOX, but the LOGIC in them can, and the
  difference is worth the twenty minutes. Node 22 strips TypeScript types
  natively (`node --experimental-strip-types`), so a scratchpad copy of a module
  with its imports rewritten to local stubs runs for real. That is how the
  notification race, the language store and the billing anchor above were each
  checked against BOTH the old and the new code before being committed, rather
  than reasoned about. The pure source-reading suites need even less: a thirty
  line `expect` shim runs all 121 of those assertions here.
- A FULL SECURITY AUDIT WAS RUN 2026-09-20, against OWASP Mobile Top 10,
  hardcoded secrets, local storage and the network and backend layers. NO HIGH
  SEVERITY FINDINGS. Everything touching money or authentication was already
  correct, and the value of the entry is mostly the list of what is now KNOWN
  clean, so the next session does not repeat it.
  IT IS ON MASTER, PUSHED, AND THE RAILWAY DEPLOY IS GREEN (2026-09-20, owner
  confirmed). Two commits, `9601d38b` and `1c3cbdca`.
  WHAT A GREEN DEPLOY PROVES HERE, and it is worth being precise because this
  file keeps making the distinction: the service booted, so there is no syntax
  or startup error, and `initDB` ran. That covers the real risk of this change,
  since every edit was to code that loads at import time.
  WHAT IT DOES NOT PROVE: that `CRON_SECRET` and `REVENUECAT_WEBHOOK_SECRET` are
  set. Both are WARNINGS at boot, not fatals, so the service starts green either
  way. Unset, the cron routes reject every caller and the renewal reminder
  emails stop going out, which looks like quiet rather than an outage. Still
  worth reading those two lines in the deploy log once.
  NO `eas update` IS NEEDED AND NONE SHOULD BE RUN FOR THIS. Backend and tests
  only: zero files under app/, lib/, components/, locales/, android/, assets/,
  app.json, package.json or eas.json, so runtimeVersion correctly stayed 1.0.1
  and there is nothing here for a phone to download. The publish baseline is
  still `189e6490`, unchanged by this work. This is the fourth time master has
  sat ahead of the publish baseline without a publish being owed, so check WHAT
  the gap holds before reaching for `eas update`.
  THE TYPECHECK WAS NOT RUN ON A REAL COMPILER for this change, and that is a
  smaller gap than usual rather than no gap: every file touched is JavaScript,
  so there is no TypeScript for `tsc` to have an opinion about. What DID run:
  `node --check` on server.js, all 133 existing assertions in the source-reading
  suites, the 28 new ones, plus check-legal-sync and check-language-store.
  `notification-race.test.js` still needs real jest and was not executed here.
  WHAT WAS CHECKED AND IS FINE, with the evidence rather than the verdict: no
  `.env`, `.pem`, `.key`, `.p12` or keystore is tracked, and `.gitignore:24-28`
  covers signing material. The three keys that ARE in the client are all public
  by design and must not be "fixed": the PostHog project key
  (`lib/analytics.ts`), the RevenueCat PUBLIC sdk key (`lib/iap.ts`, the `goog_`
  prefix is the giveaway) and the Firebase Android key (`google-services.json`,
  restricted by package plus SHA). No JWT secret, Brevo key or DATABASE_URL is
  anywhere a phone can reach. Every piece of auth material goes through
  `expo-secure-store`, which is Android Keystore backed, never AsyncStorage.
  Refresh tokens are 40 random bytes, stored HASHED, and rotated every refresh.
  Zero interpolated SQL, every query parameterised, and every user facing row
  query scoped by `user_id`, so there is no IDOR. Google id tokens go through
  google-auth-library with the audience pinned. The RevenueCat webhook uses
  timingSafeEqual and drops SANDBOX events. `handleError` leaks no stack.
  THE MONEY PATHS ARE SERVER ENFORCED, which was the question worth answering:
  the free tier subscription cap is in `subscriptions.create`, and premium email
  reminders are gated inside the reminder cron's own SQL. The `isPaid` checks in
  `insights.tsx` and `notification-preferences.tsx` are cosmetic, but everything
  they hide is either derived locally from the user's own data or separately
  enforced. A tampered client cannot obtain anything billable.
  FIVE THINGS WERE CHANGED, all backend, none of them an open hole: the two
  unauthenticated token endpoints got a ceiling, referral codes and `open_id`
  moved off `Math.random`, and both the verification/reset code comparison and
  the cron shared secret comparison became constant time. See the commit for the
  reasoning on each.
  THE CRON ONE WAS FOUND BY CHECKING A CLAIM THIS FILE WAS ABOUT TO MAKE, which
  is the habit worth copying. Writing "unset CRON_SECRET means the route
  refuses" sent me back to read the guard, and the guard turned out to compare
  the RAW secret with `!==`. That is the same class as the code comparison and
  MORE deserving of the fix: `tokenMatches` compares two SHA-256 hashes, so an
  early exit leaks a hash prefix with no path back to the secret, while this
  leaked the secret's own prefix. `secretMatches` refuses when the expected
  value is unset rather than treating absent as a match, which preserves exactly
  what `!process.env.CRON_SECRET ||` did. Inverting that one line turns an unset
  Railway variable into an open endpoint that emails every user, so it is the
  single most dangerous line in the change and has its own named test.
  THE ONE THAT COULD HAVE BROKEN THE APP, and the reason it did not: the obvious
  fix for the missing rate limit is to reuse `authLimiter`, 10 per 15 minutes.
  That is correct for login and WRONG for `/api/auth/refresh`, because the access
  token lives an hour so every active user refreshes hourly, and express-rate-limit
  keys on IP while mobile carriers put many subscribers behind one CGNAT address.
  Ordinary traffic from a single carrier would have spent the budget and signed
  real people out. `tokenLimiter` is deliberately loose (240 per 15 minutes): the
  ceiling is the point, not its height. If a future reader tightens it to match
  the others, that is a regression, and the test says so in as many words.
  STILL TRUE AND DELIBERATELY NOT CHANGED: an access token stays valid for up to
  an hour after logout, because logout clears the refresh token hash and a JWT is
  stateless. Closing it needs a token version column and a database read on EVERY
  authenticated request. For an app where using a stolen access token already
  means having got inside SecureStore on the device, that trade is not worth it.
  THE RAILWAY ENVIRONMENT USED TO BE UNKNOWN TO THIS AUDIT, because a sandbox
  cannot read it (see "Network limits"). IT IS NO LONGER UNKNOWN: the owner sent
  a screenshot of the Variables panel on 2026-09-21 and ALL of them are set,
  `JWT_SECRET`, `REVENUECAT_SECRET_API_KEY`, `REVENUECAT_WEBHOOK_SECRET`,
  `CRON_SECRET`, `GOOGLE_CLIENT_IDS`, `DATABASE_URL`, `BREVO_API_KEY`,
  `POSTHOG_PERSONAL_API_KEY`, `POSTHOG_PROJECT_ID` and `SMTP_FROM`.
  So the failure modes below are the shape of the guards rather than a live
  worry: every one of them fails SAFE when absent, verify-premium answers 503
  and the webhook and both cron routes reject every caller, but none of them is
  currently absent.
  THREE ARE ABSENT AND ALL THREE ARE OPTIONAL WITH CORRECT DEFAULTS, checked
  against every `process.env` read in server.js rather than guessed: `PUBLIC_URL`
  defaults to `https://www.subtrimio.com`, `REFERRAL_MAX_BONUS_MONTHS` defaults
  to 12, and `MIN_ANDROID_VERSION_CODE` is a soft gate. `DATABASE_CA_CERT` is
  also unset, which is the documented and unchanged state described above.
  ONE ODDITY, HARMLESS: `FROM_EMAIL` is set in Railway and the code reads
  `SMTP_FROM`, which is also set. That entry does nothing. Not worth touching.
  THAT SENTENCE USED TO INCLUDE JWT_SECRET, claiming the server refused to boot
  on the default one in production. IT WAS WRONG, corrected 2026-09-20 in the
  second audit entry below: the refusal was conditioned on
  `NODE_ENV === 'production'` and nothing in this deployment set NODE_ENV, so an
  unset JWT_SECRET did NOT fail safe, it booted on a key committed to this repo.
  It is genuinely required now, with no NODE_ENV condition. Left here as a
  correction rather than deleted, because the mistake was reading a guard without
  asking whether its condition could ever be true.
  FAILING SAFE IS NOT THE SAME AS WORKING, which is the thing to actually check.
  An unset `CRON_SECRET` means the renewal reminder emails stop going out, and
  nothing about that is visible from the app: it looks like quiet, not like an
  outage. `server.js` warns at boot for both `CRON_SECRET` and
  `REVENUECAT_WEBHOOK_SECRET`, so the Railway DEPLOY LOG answers this in about
  ten seconds and no sandbox is needed. Read it there rather than guessing.
  `ALLOWED_ORIGINS` IS NOT AN ENVIRONMENT VARIABLE, it is a hardcoded array near
  the top of `server.js`. This entry said otherwise in its first draft. Changing
  the allowed origins means editing the file and deploying, not setting a
  variable in Railway.
- THE UPGRADE SCREEN SHOWED A PRICE GOOGLE PLAY WAS NOT GOING TO CHARGE, until
  2026-09-18. It fetched the RevenueCat offerings and used them ONLY to make the
  purchase: every price it DISPLAYED came from `PREMIUM_PRICES` in
  `lib/pricing.ts`, which is hardcoded USD. So a subscriber in Austria read
  "$2.99" on the screen where they decide to pay and was then charged in euros at
  Play's own local price.
  `app/tip-jar.tsx` had this right the whole time (`priceFor` falls back only
  when the offerings are absent), so the fix was copying a pattern that already
  existed in the codebase rather than inventing one.
  `lib/pricing.ts` DESCRIBED ITSELF as a fallback "shown before RevenueCat's
  localized priceString loads", which was true of the tip jar and had never been
  true of the upgrade screen. Another comment that documented an intention rather
  than the behaviour.
  STILL SHOWING THE USD FALLBACK ON PURPOSE: `components/PremiumGate.tsx` and
  `app/(tabs)/profile.tsx`. They are banners rather than purchase screens, and
  fetching offerings from each would be four extra round trips for a line of
  marketing copy. If that ever bothers somebody, the fix is a shared offerings
  store, not four more fetches.
- THE PURCHASE SCREEN SHOWED HARDCODED USD WHILE REVENUECAT LOADED, fixed
  2026-09-20 on Codex's recheck, and it is the same defect as the banner entry
  below wearing a disguise that made it look deliberate.
  `priceFor` took a `fallback` argument and every caller passed a PREMIUM_PRICES
  value, which is hardcoded USD. The comment above it called that "the fallback
  it claims to be, for the moment before the offerings resolve". THE MOMENT IS
  THE DEFECT: an Austrian opening the screen read "$2.99" until RevenueCat
  answered, and read it FOREVER if RevenueCat never answered, because nothing
  distinguished "not loaded yet" from "loaded and empty". A fallback that shows
  the wrong currency is not a fallback, it is a wrong answer with a timer on it.
  HARDCODING EUR WOULD ONLY MOVE THE LIE, which is why the fix is a tagged value
  rather than a better default. Three honest states: `loading` shows a
  placeholder, `real` shows Play's own priceString and is the only thing allowed
  to look like money, `unavailable` says so. `offeringsLoaded` is a SEPARATE
  flag from `packages.length`, because an empty array is those last two states
  at once and conflating them is exactly how the old bug persisted.
  IT IS SET IN A `finally` AND EVEN WHEN setupIAP SAID NOT READY. Otherwise a
  device where IAP is unavailable sits on the loading placeholder forever.
  Resolved-with-nothing is a real answer: it renders as "price unavailable",
  which is true.
  THE BUY BUTTON READS `real` AND IS DISABLED WITHOUT IT. `handleBuy` already
  refused a missing package with an alert, so this is not the only guard, but a
  button that offers to charge you an amount the screen could not name should
  not be pressable. The label drops the price rather than interpolating the
  placeholder into "Unlock Premium, Loading...".
  PREMIUM_PRICES IS GONE FROM THIS SCREEN ENTIRELY, and since 2026-11-08 so
  is `lib/pricing.ts`: the tip jar names only Play's own price too. A test now asserts
  the purchase screen does not reference it at all, having previously asserted
  the OPPOSITE, that it was kept here as a fallback. That assertion was written
  to fix the inline "$2.99" string and aimed at the wrong destination.

- THE PREMIUM BANNERS QUOTED A PRICE GOOGLE PLAY WAS NOT GOING TO CHARGE, fixed
  2026-09-20 on Codex's recommendation. `components/PremiumGate.tsx` and
  `app/(tabs)/profile.tsx` both rendered `profile.unlockPremium` with
  `PREMIUM_PRICES.monthly`, which is hardcoded USD, so an Austrian reader was
  quoted dollars for a purchase that bills in euros.
  THIS IS THE SAME DEFECT THE UPGRADE SCREEN WAS FIXED FOR IN SEPTEMBER,
  surviving on the two banners that lead to it. The entry above closes with
  "still showing the USD fallback on purpose", which was a defensible call about
  round trips and a wrong one about correctness: a number next to a currency
  symbol is a claim about money whatever surface it sits on.
  THE FIX IS TO NAME NO PRICE, not to fetch offerings from every gate. Four
  extra RevenueCat round trips for one line of marketing copy is what the
  earlier note rightly refused; quoting a figure that is wrong for half the
  audience is not the only alternative. The key now reads "Unlock Premium" and
  "Premium freischalten", with the `{{price}}` token removed from both locale
  files since nothing passes one any more.
  `app/upgrade.tsx` IS UNCHANGED AND IS NOW THE ONLY SURFACE THAT NAMES A
  PRICE, reading RevenueCat's localized priceString with PREMIUM_PRICES as the
  fallback it actually claims to be. That is the property to preserve: one
  surface, one source.
  A TEST ASSERTED THE OLD BEHAVIOUR and had to be inverted rather than deleted.
  `display-localization.test.js` required the banner to read its figure FROM
  PREMIUM_PRICES, which was the right fix for the inline "$2.99" string and the
  wrong destination. It now asserts the banner names no price at all, and that
  neither locale still carries a `{{price}}` placeholder, since a leftover token
  renders as itself once nothing supplies a value.

- DATES NOW FOLLOW THE APP LANGUAGE EVERYWHERE, fixed 2026-09-18. Four call sites
  ignored it: a bare `toLocaleDateString()` in `subscriptions.tsx`,
  `refer-a-friend.tsx` and `notifications.tsx`, which uses the DEVICE locale, so
  a German user on an English phone read English dates inside German UI; and
  `notification-preferences.tsx` pinned `"en-GB"`, so German users ALWAYS got
  English. All four now use `useDateFormat` from `lib/date-locale.ts`, which
  already existed for exactly this and is the helper to reach for.
- THE COPY RULE WAS BEING BROKEN IN JSX, WHERE THE LOCALE CHECK CANNOT SEE IT.
  Both locale files were clean of dashes and always had been, and two em dashes
  were sitting in JSX text nodes instead: `{s.name} — {date}` in
  notification-preferences, and `Unlock Premium — from $2.99/mo` in PremiumGate.
  Checking `locales/*.json` alone will never find that class, so
  `__tests__/display-localization.test.js` checks JSX text nodes too.
  THAT PremiumGate STRING WAS WRONG THREE WAYS AT ONCE: an em dash, no `t()` at
  all so six surfaces across four screens showed English to German users, and the
  price written inline instead of taken from `lib/pricing.ts`. `profile.unlockPremium`
  already said exactly that sentence in both languages, with a comma. No new key
  was needed, which is usually the sign that a string was written in the wrong
  place rather than that it needed translating.
- Deliberately deferred, revisit later, not now: iOS (real inbound demand
  exists from the owner's own circle, but wait for Android traction/signal
  first). The primary-colour rebrand was deferred for a while and then
  done, see BRAND PALETTE below.
- THE COMPETITION WAS RESEARCHED 2026-09-21, and the finding is uncomfortable:
  THE PRODUCT IS STRONGER THAN THE COMPETITION AND THE PRICING IS WEAKER.
  WHO IS ACTUALLY IN THIS MARKET, from a web search rather than assumption.
  `Rocket Money`, both platforms, unlimited but BANK LINKED through Plaid, up to
  $14/month. `Subby`, Android, unlimited FREE with ads. `Tilla`, Android,
  manual, privacy first, free tier of FIVE, and **$2.99 LIFETIME**. `Bobby`,
  iOS only, free tier of five, $1.99 ONE TIME. `AboTracker`, the DACH native
  one, web first, no bank link, 168 pre-loaded DACH providers. `ReSubs` and
  `TrackAllSubs` also exist and are cross platform.
  TILLA IS THE PROBLEM. Same platform, same manual approach, same privacy
  stance, same free tier of five, same headline number, and it charges $2.99
  ONCE where Trimio charges $2.99 EVERY MONTH. Over two years that is $2.99
  against roughly $72. There is also an irony a reviewer finds in one sentence:
  an app for cutting subscriptions that is itself a subscription, in a category
  where the two closest rivals are one-time purchases.
  WHAT IS NOT KNOWN, and it matters more than the above: whether price is WHY
  there are zero subscribers. Zero traffic produces zero conversions just as
  reliably as a bad price does, and Phase 2 posting is still in progress. Nobody
  should record that the price is proven wrong. What IS true is that it is
  uncompetitive on its face against a same-store rival, and that is worth
  settling BEFORE the €200/month goes anywhere near it.
  WHERE TRIMIO GENUINELY WINS, checked against the code rather than the
  marketing: 36 CANCELLATION GUIDES, fully bilingual with steps and URLs, which
  nothing else in that list advertises and which Rocket Money charges $14/month
  partly to provide; GERMAN DEPTH nobody outside DACH has, across app, Play
  listing, legal documents, website and notifications; REGIONAL PRICING with
  `isPriceFresh` gating the overpaying claim on a verified date, so the app
  refuses to speak from a stale number; the EMAIL PASTE PARSER, which detects
  the receipt's CURRENCY and flags a mismatch rather than silently converting;
  and NOTIFICATIONS THAT WORK, which is worth more than it sounds because
  Bobby's most cited user complaint is that its notifications do not.
  THE RECOMMENDATION, which is the owner's call and not taken: move to one time
  or lifetime pricing and lead on cancellation guides plus German.
  `trimio_premium_lifetime` already exists in `lib/iap.ts`. $9.99 lifetime would
  still undercut Tilla's two year story while covering Railway, where $2.99
  lifetime would not. With zero subscribers there is nothing to migrate, so this
  is the cheapest this decision will ever be, and it gets more expensive every
  week.
  THE OPPORTUNITY COST IS REAL: lifetime gives up recurring revenue and makes
  the win-back email machinery pointless. The cheapest way to test the
  POSITIONING without touching price at all is to change the store listing and
  one landing headline to lead with the cancellation guides and the German, and
  watch installs. Positioning is reversible in an afternoon. Pricing is not.
  SUCCESS CRITERION BEFORE SPENDING ON UAC: one paying customer from organic.
  Until that exists, paid traffic buys a more expensive version of zero.
  THE OWNER DECIDED, 2026-10-01: THE PRICE STAYS AT $2.99 A MONTH. Their
  reasoning is that Trimio is the better app, which this entry already agreed
  with on the product half. That is a decision, not an open question, so do not
  re-raise lifetime pricing unasked. WHAT WOULD REOPEN IT IS EVIDENCE, and it is
  now measurable without any new code: PostHog `paywall_viewed` against
  `upgrade_completed`, and `atFreeLimit` against `paid` from
  `/api/admin/funnel`. The price is only ever shown to people who reach the free
  cap, so until a real number of users reach it the question cannot be answered
  either way. Bring the numbers, not the argument.
  THE OWNER RAISED IT, 2026-11-07: €3.99 A MONTH AND €24.99 A YEAR (a 47%
  saving), replacing the 2026-10-01 decision above. Their call, made with the
  recommendation in front of them: one step above Finanzguru Plus's usual
  €2.99, yearly as the plan the paywall leads with, and raised now because
  lowering a price later is easy while raising one on existing subscribers
  needs Google's opt-in. Lifetime was not reopened. It is a PLAY CONSOLE
  change on the EXISTING base plans (`monthly-2-99` keeps its old number,
  since a base plan id cannot be renamed and the app finds the plan by it),
  so no code and no app update. Nothing in the app, site, listings or legal
  copy states a Premium price; the one derived figure, the yearly badge's
  "Save 44%", is computed from Play's prices since `honest-labels.test.js`
  (2026-11-07), so it reads 47% after the change and 44% before it.
  The coffee line (`upgrade.costNote`) is GONE, with its unbackable "pays for
  itself on day one", in the paywall redesign of 2026-11-07.
  THE PLAY CONSOLE CHANGE IS DONE, 2026-11-08 (owner: "the price is ready",
  a report, not read off Play Console). So Play charges 3.99 and 24.99 now,
  and the yearly badge, computed from Play's own prices, should read 47%
  rather than 44%. Seeing 47% on the paywall is the cheap proof; RevenueCat
  can take a while to serve the new price strings.
  THE TRIAL MODEL IS A REVERSE TRIAL, the owner's choice on 2026-11-07 on
  the recommendation: every new account gets 14 days of Premium with no card
  and drops back to the free tier unless it subscribes. Not a Google Play
  trial, so nothing changes in Play Console for it. Success bar: at least 1
  in 15 new accounts subscribes within 30 days of signing up; if none of the
  next 30 new accounts does, the next step is a hard paywall with an honest,
  priced Google Play trial.

- THE EMAIL PASTE PARSER WAS ENGLISH SHAPED, fixed 2026-09-22, and it is the
  finding that most contradicts this file's own story about the product. The
  competitor entry names GERMAN DEPTH and the EMAIL PASTE PARSER as two of the
  four places Trimio genuinely wins. Measured, the parser was the least German
  thing in the app.
  FOUND BY PASTING A SCREENSHOT, which is worth recording as a method rather
  than an anecdote. Android turns a screenshot into selectable text in Google
  Lens for free, so the owner lifted a price off a refurbed listing and pasted
  it in. The reported symptom was "it did not recognise the company". The
  company was the least of it, and nothing short of real pasted text would have
  produced those inputs: every existing test case was written in the shape the
  parser already handled.
  `15,99 €` RETURNED NO PRICE AT ALL. `extractPrice` matched a symbol BEFORE the
  amount and a currency code on either side, and not a symbol AFTER it, which is
  how every German, Austrian and Swiss receipt is written. The app's own
  notification code already formats "10,00 €", so the parser could not read what
  the rest of the app writes.
  EVERY GERMAN CYCLE WORD WAS UNRECOGNISED, six for six: pro Monat, im Monat,
  monatlich, jährlich, pro Jahr and wöchentlich all returned undefined, so a
  German paste fell through to whatever the form defaults to.
  BARE `Monat` AND `Jahr` ARE DELIBERATELY NOT IN THE FIX, with a test saying
  so. "12 Monate Garantie" on a refurbished phone is a warranty, and admitting
  it would invent a recurring charge out of a one-off purchase. Only a phrase
  that can ONLY mean a rate is allowed in.
  `mtl.` NEEDED ITS OWN ALTERNATION, outside the trailing `\b`: a word boundary
  after a full stop has no word character to sit against, so "12,99 € mtl." at
  the end of a line matched nothing while "mtl. 12,99 €" would have. The same
  class cost English "every 12 months", since `month\b` cannot match inside
  "months".
  `\s` MATCHES A NEWLINE, and that one fact caused two separate defects. A €
  ending one line captured the number starting the next, so
  "429,00 €\n12 Monate Garantie" returned a price of 12.00: a warranty period
  read as money, in an app about money. The name patterns did the same and
  returned "Refurbed\nAmount". Both now use a literal space and tab. This is the
  regex lesson for the sixth time in this file and the first one that was about
  whitespace rather than brackets.
  AN UMBRELLA BRAND IS NOT EVIDENCE OF A SUBSCRIPTION. Four KNOWN_SERVICES keys
  named things that were not being bought: a refurbished phone became "Apple", an
  Amazon book order became "Amazon Prime", a Surface laptop became "Microsoft
  365". Those firms sell hardware and marketplaces as well as subscriptions. The
  keys are QUALIFIED rather than dropped, which also produces a better name than
  the umbrella did, and bare `google` had been mapping to the useless label
  "Google" while `google one` sat two entries below it.
  FOUR KEYS ARE KNOWINGLY LEFT WRONG and the reasoning is in the source so
  nobody "fixes" them casually: bear, calm, cursor and overcast are ordinary
  words with no qualifying second word to hang a match on. Each misfires on a
  contrived sentence and each is a real product. A wrong NAME is visible and
  costs four seconds to correct, unlike a wrong PRICE, so the trade is
  defensible until there are real receipts to measure against.
  THAT SWEEP WAS ENGLISH ONLY AND MISSED `nord`, which is German for north and
  was measured naming a gym as a VPN the next day. See the entry below: asking
  "is this an ordinary word" in one language only is half a check on a product
  whose users read two.
  SEVEN OF THE EIGHT NEW ASSERTIONS FAIL AGAINST THE PREVIOUS CODE. The eighth
  passes both ways on purpose: it is the guard against the German cycle list
  being "completed" with a bare Monat. The 12 existing assertions pass unchanged.
  THE GENERAL SHAPE, which this file keeps recording: the parser was tested
  entirely on inputs written in the shape it already handled. A test suite
  written by the same person who wrote the code cannot find the inputs that
  person did not imagine. Real pasted text found five defects in one run.

- REMOVING A WRONG GUESS IS NOT THE SAME AS GIVING A RIGHT ANSWER, learned
  2026-09-23 when the owner reported the refurbed paste as STILL not
  recognising the company. The bundle had landed and the price was right; the
  NAME was blank, and that blank was mine. The previous round removed the
  umbrella keys so a refurbished phone would stop being called "Apple", and put
  nothing in their place, so "no umbrella guess" quietly became "no name for
  anything the catalogue has not heard of". 49 services are named; everything
  else is a screen somebody pasted.
  MEASURED rather than argued: a refurbed listing, an unknown SaaS pricing page
  and a German gym all returned a price and NO NAME, three of five realistic
  pastes. The user then types the one thing already on screen.
  THE FIRST LINE IS THE FALLBACK, last in order and gated on a price having been
  found. Last, so the catalogue and the generic patterns still win; gated in the
  CALLER rather than inside extractName, because without an amount there is no
  evidence the paste is a purchase and naming arbitrary text is noise. It skips
  greetings, label lines, addresses, URLs, sentences over four words and lines
  with no letter in them.
  A WRONG NAME IS CHEAP, A BLANK ONE IS NOT FREE. The name is visible in the
  form before saving, which is the same trade this file already records for the
  ordinary-word keys. A wrong PRICE is a different matter and this never touches
  one.
  THE EXISTING SUITE CAUGHT A REAL REGRESSION, which is the whole argument for
  running it before pushing. "Powered by Google Pay" is the ONE line that
  survives every other guard: `isIntermediaryText` and `detectKnownService` both
  read it as an INCIDENTAL mention and correctly decline it, which left the new
  fallback free to adopt it as the merchant. A guard that exists to make one
  check say no can make a LATER check say yes.
  `nord` WAS AN ORDINARY GERMAN WORD, and that is the umbrella defect of the
  previous round surviving in the one key that is a common word in THIS app's
  market. "Fitnessstudio Nord" came back named NordVPN. The previous pass swept
  for common ENGLISH words (bear, calm, cursor, overcast) and never asked the
  same question in German, which is the language half the users read.
  IT ALSO NEVER MATCHED THE PRODUCT IT NAMED, the mirror image nobody had
  noticed: `\bnord\b` cannot match inside "NordVPN", because `b` is a word
  character, so the key recognised the German word for north and not the VPN.
  Qualified to `nordvpn` and `nord vpn`, which fixes both directions at once.
  ORDINARY-WORD KEYS STILL IN THE LIST, named so the next sweep does not start
  from scratch: bear, calm, cursor, overcast (recorded as knowingly left), plus
  zoom, slack, notion, proton, paramount, peacock and `claude`, which is a
  person's first name. None is measured misfiring yet. `nord` was, which is why
  it moved.
  26 assertions, FOUR of the six new ones failing against the previous code. The
  two that pass both ways are the no-price gate and the ordering that keeps a
  known service ahead of the first line.

- A TEST WRITTEN AGAINST "TODAY" EXPIRES, and six of them did, found 2026-09-23
  when CI went red on a commit touching CLAUDE.md alone. That is the tell worth
  keeping: when the failure is not in the diff, it is in the calendar.
  `subscriptions.cancelled` reports a COUNT OF CHARGES BETWEEN cancelled_at AND
  TODAY, and the handler reads today with a bare `new Date()`, so every literal
  expectation in `__tests__/subscription-cancel.test.js` was only ever right on
  the day it was written. The weekly case rolled over at midnight UTC and
  reported 10 against an expected 9.
  IT WAS NOT ONE STALE NUMBER. Measured across a moving clock against the real
  `chargesAvoidedSince`: all six date-dependent assertions pass on 2026-09-22,
  ONE fails on the 23rd, THREE on the 24th, FOUR by mid October, and by
  2027-08-02 ALL SIX fail with the weekly one reporting 54 against 9. Five were
  already armed the day they were written and nobody could have noticed, because
  a test that is wrong only in the future is indistinguishable from a correct one.
  THE CLOCK IS NOW FROZEN AT `2026-09-22T12:00:00Z` for that describe block.
  FREEZING BEAT MAKING THE DATES RELATIVE, which was the other candidate and is
  worth recording as rejected: relative inputs have to DERIVE the expected count
  from the same arithmetic the function performs, which is reimplementing the
  thing under test, and this file already records paying for a stub that was
  subtly wrong. A literal date beside a literal count stays readable and stays
  checkable.
  IT IS A `Date` SUBCLASS RATHER THAN `jest.useFakeTimers`, and that is the
  speculative-push rule rather than a preference: a sandbox cannot run jest, so a
  timer-based fix could only have been guessed at and pushed hopefully. The shim
  was lifted VERBATIM out of the committed test file and executed against the
  real handler source under the real clock, all seven cases passing, with
  argument construction, `Date.now`, `Date.UTC` and `instanceof` intact and the
  real clock restored on thaw. Verify the file, never a copy of it.
  A GUARD TEST PINS THE SHIM, since removing it returns the block to passing one
  day a year, which is the state it was already in.
  THE FREEZE WAS SCOPED TO ONE DESCRIBE BLOCK AND THAT WAS THE BUG REPEATING,
  found 2026-09-24 when CI went red again on another CLAUDE.md-only commit. The
  currency totals block one screen below drives the SAME handler with the same
  literal expectations, was never swept, and reported 63.96 against 47.97: a
  fourth monthly charge arriving. A fix applied to the block that was REPORTED is
  not a fix applied to the class, which is the parseApiDate lesson, repeated by
  me the day after writing the entry about it. IT IS FILE SCOPE NOW, which also
  covers the blocks nobody has written yet, the same reason the accessibility
  guard is a scan rather than a list of call sites.
  AND THE HARNESS I BUILT TO VERIFY IT COULD NOT SEE THE DIFFERENCE, which is
  the more useful half. A mini jest runner written for this hoisted every
  beforeAll to the top of the run, so a describe-scoped freeze and a file-scoped
  one behaved identically and THE NEGATIVE TEST PASSED AGAINST THE EXACT CODE CI
  HAD JUST REJECTED. That is this file's own "prove the code RAN before believing
  what it asserts", occurring inside the tool built to do the proving. The runner
  now scopes beforeAll, afterAll and beforeEach per describe like jest, and its
  SELF-CHECK IS THAT IT REPRODUCES THE KNOWN FAILURE on the rejected version:
  same test, same numbers. A harness that cannot reproduce the bug proves nothing
  about the fix, so make it fail first.
  MEASURED AGAINST FOUR CLOCKS: 38 passed, 0 failed today and on 2026-10-15,
  2026-12-02 and 2027-08-02 with the process date shifted. That runner lives in
  the scratchpad rather than the repo, so the next session rebuilds it; the two
  things worth rebuilding are per-describe hook scoping and the self-check.
  THE GENERAL RULE: any assertion whose expected value is a function of `now` is
  a time bomb with a fuse you chose by accident. Either freeze the clock or make
  the inputs relative, and prefer freezing wherever the alternative is
  recomputing the answer. This is the same shape as the CI-was-decorative entry
  above, one level further in: there the check was always red, here it was green
  for exactly one day.

- THE GUIDE COUNT WAS 41 IN THIS FILE AND IT IS 36, corrected 2026-09-22 while
  drafting store copy, which is the only reason anybody re-counted. 41 is exactly
  the number of `url:` occurrences in `lib/cancellation-guides.ts`, and that file
  puts URLs inside note text as well as one per guide, so the figure was a grep
  artefact rather than a count. The real number is 36 service guides plus one
  `GENERIC_GUIDE` fallback, confirmed three ways: a brace walker that skips string
  literals and printed all 36 keys, a per-guide `steps: {` count of 37 including
  the fallback, and reading the key preceding every one of those blocks.
  IT WAS QUOTED AS THE HEADLINE DIFFERENTIATOR in the competitor entry above and
  repeated several times in conversation before anybody checked it. That is the
  `über 160 Vorlagen` lesson for the second time: a number that reaches marketing
  copy has to be counted, and counted by listing what it counts, never by grepping
  a field name.
  COUNT IT LIKE THIS, and not with a grep:
  `python3 - <<'PY'` walking braces from `const GUIDES` and printing each depth-1
  key, which is what `store-listing-cancel-paragraph.md` records. Marketing copy
  says "over 30", rounding down so it stays true if a guide is removed.
- A ROW SHOWS ITS OWN CURRENCY AND IS NEVER CONVERTED. TOTALS CONVERT. That is
  the rule, decided 2026-09-22, and it REVERSES the display half of the currency
  work shipped hours earlier the same day, so read this entry rather than the
  commit message on `79717926`, which describes the superseded behaviour.
  THE OWNER CAUGHT IT FROM A NUMBER IN A COMMIT MESSAGE, which is worth
  recording because the reasoning underneath was better than the objection.
  They read `17.38` and said Netflix Standard US is 19.99 and not that. Both
  facts were already right: `lib/service-templates.ts` carries 19.99 USD for
  `netflix-standard` and 15.99 EUR for `netflix-de-standard`, and 17.38 was
  15.99 EUR converted, never a claim about a Netflix price. But "the price are
  the same always" is the correct instinct and the code was not honouring it.
  REGIONAL PRICING IS NOT ARITHMETIC. Netflix charges an Austrian 15.99 EUR and
  an American 19.99 USD. Neither is a conversion of the other, so a euro row
  rendered in a dollar-displaying app as `~$17.38` names an amount that will
  appear on NOBODY's statement, on a product whose whole promise is saying what
  is about to be debited. The row already holds the true number.
  MEASURED AGAINST THE REAL STORE, both versions, on Node type stripping with
  only the two import specifiers stubbed:
    row  Netflix 15.99 EUR, app in USD     ~$17.38  ->  EUR 15.99
    row  Spotify  9.99 USD, app in EUR     ~EUR9.19 ->  $9.99
    row  legacy row, no currency           ~$13.04  ->  ~$13.04   UNCHANGED
    agg  monthly total, base EUR           ~$41.28  ->  ~$41.28   UNCHANGED
  PASSING `fromCurrency` IS THE SIGNAL THAT THIS IS A ROW, which is the whole
  API and the reason the change is small: `fmtC(sub.price, sub.currency)` is a
  row and renders exact in its own symbol, `fmtC(monthlyTotal)` is a sum and
  converts from the global base with a `~`. Stage two was not wasted: it is the
  plumbing that lets a row know its own currency, and stage one's column is
  required either way.
  A ROW WITH NO CURRENCY STILL CONVERTS, deliberately. Null means we do not know
  what unit it was entered in, so the global base is the only reading available
  and the old behaviour is the honest one. After stage one's backfill no row is
  null anyway.
  TOTALS KEEP THE `~` AND KEEP THEIR KNOWN GAP. Every aggregate still adds RAW
  numbers and converts once, which is exact while a user's rows share one
  currency and wrong the moment they do not. THE PER-ROW RULE MAKES THAT MORE
  VISIBLE RATHER THAN LESS, and that is the right direction: rows now read in
  their own currencies, so a total that does not match them is something a user
  can SEE instead of a silent arithmetic error.
  TWO DERIVED SITES WERE STILL WRONG and the stage two guard could not see them.
  That scan rejects a bare `fmtC(sub.price)`; it cannot see an amount COMPUTED
  from one row and then formatted. `app/insights.tsx` had two: the price
  increase sentence would have read "from EUR15.99 to EUR17.99, costing you
  $26.06 more per year", mixing two currencies inside one sentence, and the
  streaming tip named the cheapest row in the display currency. Both now pass
  the row's currency, and both have their own named assertion.
  THE MARKET PRICE INSIGHT IS CORRECTLY LEFT CONVERTING, and there is a test
  saying so, because it compares a CATALOGUE price against a TRACKED one and
  those can be in different currencies. A genuine cross-row comparison needs one
  unit. Passing a row currency there would label a converted figure with the
  wrong symbol, which is this same defect in mirror image.
  MY OWN ASSERTION FAILED AGAINST CORRECT CODE FIRST, for the fifth recorded
  time in this file and the same reason every time: the row branch explains
  itself by QUOTING the figure it exists to stop printing, `~$17.38`, so a
  substring search for a tilde found one in prose. The test now strips block
  comments and asserts the strip removed something, so it cannot pass vacuously.
  Only block comments, because stripping `//` to end of line eats a URL.
  34 assertions, SEVEN of which fail against `7bd9c679`. The 27 that pass both
  ways are there on purpose: the stage one migration guards, the tilde on an
  aggregate, and the per-row scan all had to stay correct.

- THE FREE TIER CAP IS NOW A RAILWAY VARIABLE, `FREE_SUBSCRIPTION_LIMIT`,
  default 5, added 2026-09-22.
  IT STAYS AT 5 FOR NOW, the owner's decision on 2026-09-22 once the publish
  confirming it was on a device. The lever exists and is deliberately not
  pulled: five is the category norm rather than a disadvantage, since the
  closest same-store rival caps there too, and moving it at the same time as
  the positioning test would make both unreadable. Do not raise it unasked,
  and do not read the variable's existence as an intention to change it. It is a growth lever rather than a constant: the
  closest rival on the same store also caps at five, and moving it is worth
  trying against real signup numbers without a deploy.
  THE REASON IT WAS NOT SAFE TO DO UNTIL NOW is the entry it corrects above.
  `app/(tabs)/subscriptions.tsx` held `const FREE_LIMIT = 5` and used it in SIX
  places: the meter, the percentage bar, its colour, the locked add button, the
  slots-left line and the add handler's early return. Raising the limit in
  Railway would have moved the SERVER's gate while every phone went on drawing
  "5 / 5, limit reached" and refusing to open the form. A configurable limit
  with a stale client copy is strictly WORSE than a hardcoded one, because the
  gate and the thing drawing the gate disagree and only one of them is visible.
  THE CLIENT IS TOLD THE NUMBER ON `settings.get`, which the subscriptions
  screen already queries, so it costs no extra round trip. The upgrade screen
  uses the SAME react-query key, so it is served from cache on the normal path
  and costs one request only on a cold entry. What remains in the client is
  `FREE_LIMIT_FALLBACK`, documented as a fallback rather than a source, and a
  test asserts it EQUALS the server's own default: a fallback that differs
  silently changes behaviour for exactly the users whose settings query failed,
  which is the hardest group to observe.
  THE REFUSAL CARRIES THE NUMBER TOO, `{ error: 'FREE_LIMIT_REACHED', limit }`,
  because the 403 is the only place it is guaranteed current: the server decided
  that exact refusal with it. `app/cancelled.tsx` quotes it when a restore is
  blocked rather than a hardcoded five.
  `?? fallback` IS NOT ENOUGH AND THE GUARD IS `Number.isFinite(n) && n >= 1`.
  Nullish coalescing passes 0 and NaN straight through, and here the two
  directions fail oppositely: a limit of 0 locks the add button for everybody
  while a NaN makes every comparison false and removes the paywall entirely.
  That is the `?? 1` exchange rate lesson in a place where one direction hides
  the button and the other hides the revenue.
  ZERO IS REFUSED DELIBERATELY. It is a coherent business model, free users get
  nothing, and it is also indistinguishable from an outage from inside the app.
  If it is ever wanted it belongs in an explicit paywall, not a limit of zero.
  A TYPO WARNS AND FALLS BACK RATHER THAN REFUSING TO BOOT, which is deliberately
  the OPPOSITE of the JWT_SECRET decision. The distinction is what each one
  guards: that is access control, this is a product tier, and taking the service
  down over a mistyped growth knob is the wrong trade.
  IT REQUIRES ALL DIGITS RATHER THAN TRUSTING parseInt, and that was found by a
  test written against the function rather than by reading it: `parseInt("3.5.1")`
  is 3 and `parseInt("1e3")` is 1, so a typo becomes a SMALLER limit silently and
  every free user quietly loses slots they already had.
  RAISING THE LIMIT ONLY REACHES PHONES THAT HAVE THE NEW BUNDLE, which is worth
  knowing before changing it: an older client still draws its own 5 and blocks
  the form locally. LOWERING fails safe in the other direction, since the client
  lets the attempt through and the server's 403 is already handled. So raise it
  after a publish has landed, and lower it whenever.
  TWO PIECES OF COPY STATED THE NUMBER and both now interpolate it,
  `upgrade.free_subscriptions` and `cancelled.restoreBlockedBody`, the second
  written earlier the same day. A configurable limit with the old number in the
  copy is a screen contradicting its own gate.
  AND THE METER WAS NOT LOCALISED AT ALL. `{total} / {FREE_LIMIT} subscriptions`
  was a bare English JSX text node on the BUSIEST screen in the app, so a German
  reader got "3 / 5 subscriptions". Not a t() call, not a locale key and not a
  template literal, which is why every localisation sweep missed it, and it is
  the third time this file has recorded that exact class.
  18 assertions, MUTATION TESTED: twelve defects introduced one at a time, twelve
  caught. Writing them hit the comment trap TWICE more, so that suite now has a
  `codeOf()` helper that strips block and JSX comments, since an assertion that a
  string must not appear necessarily lives beside a comment containing it.

- "YOUR DATA NEVER LEAVES YOUR PHONE" IS FALSE AND MUST NEVER BE WRITTEN, and it
  was one draft away from a Play Store listing on 2026-09-22. `subscriptions.name`
  and `subscriptions.price` are columns in Postgres on Railway, so names and prices
  do leave the device. No shipped surface makes that claim, checked: the only
  "we never see your data" in the tree is a CODE COMMENT in server.js, and the
  user-facing one is the narrow and true "We never see or store your card details".
  THE DEFENSIBLE CLAIMS, each verified rather than assumed: nothing to CONNECT, no
  bank account (zero plaid, truelayer or open banking matches anywhere) and no
  email login; and the pasted confirmation email is parsed ON THE PHONE, because
  `lib/parse-subscription.ts` is 290 lines with ZERO network calls. That is a claim
  about where parsing happens and about what you are not asked to connect, which is
  a different and smaller claim than one about storage. Keep the distinction: the
  listing and the Data Safety declaration have to agree.

- THE POSITIONING TEST IS LIVE ON THE SITE AND WAITING IN PLAY CONSOLE
  (2026-09-22, `b58a0856`). The competitor entry above says the product is
  stronger than the competition and the pricing is weaker, and names positioning
  as the cheap half of that: reversible in an afternoon, where pricing is not.
  This is that half.
  WHAT MOVED, one variable: the store copy and the landing page now LEAD with
  the cancellation guides rather than the category promise. Every tracker in
  that market says some version of "know before you are charged", so the old
  copy told a reader nothing about why this one. On the landing page the guides
  were the EIGHTH feature card, described as "clear cancellation guidance",
  which claims nothing anybody can check.
  THE SITE HALF IS SHIPPED AND DEPLOYED: `tools/landing-source.html` and
  `tools/landing-de.json` regenerated through `tools/build-landing.py`, so
  Railway serves the new hero lead, the rewritten feature card, and
  `Free for 5 subscriptions` -> `Free to start`. That last one is not cosmetic:
  the free limit became a Railway variable the same day, so a page naming a
  number the server can change is a page that will eventually lie.
  THE PLAY CONSOLE HALF IS THE OWNER'S TO PASTE and sits in
  `store-listing-positioning-test.md`: both short descriptions with measured
  counts (EN 68/80, DE 78/80) and a replacement opening paragraph in each
  language. Everything else in the listing stays, because the named services
  and the privacy section are carrying the ASO.
  BOTH TITLES ARE DELIBERATELY UNCHANGED. `Trimio: Abo Tracker & Kosten` is
  indexed, and a title change resets signal already paid for in time. There is a
  tempting alternative at exactly 30/30, `Trimio: Abos kündigen & Kosten`, which
  puts the high intent German verb in the title. It is worth trying LATER, on
  its own. A test wants one variable moved far enough to read, not three moved a
  little.
  READ THE BASELINE BEFORE PASTING ANYTHING. Play Console > Grow > Store
  performance, store listing conversion rate, current 28 day figure, written
  into that file. Without it there is no result, only a new listing.
  WINDOW 28 DAYS OR 300 VISITORS, whichever is later; continue if conversion
  improves at all, revert if it drops more than a fifth. It settles NOTHING
  about pricing: zero traffic and a bad price produce the same zero, and this
  moves only the first.

- A DESIGN SWEEP OF EVERY SCREEN, 2026-09-22 (`b198c794`), 53 findings down to
  43, and the useful part is which ten were real.
  FIFTEEN TOUCH TARGETS UNDER 48dp, now three. The tab bar was the worst of
  them and the reason is worth carrying: `flex: 1` stretches a child to the
  parent's CONTENT box, so the bar's own padding and the safe area inset were
  not tappable at all, and the tab measured from the icon outward. `minHeight:
  48` on the tab itself, never more padding, because padding leaves the height
  at the mercy of the font. `hitSlop` is the other tool: it expands the touch
  area with zero layout change, which is what the small icon buttons got.
  THE THREE THAT REMAIN ARE FALSE POSITIVES and are named here so nobody
  "fixes" them: the scanner cannot see a hitSlop that sits on a parent, and it
  reads a style object it cannot resolve as a missing one. Verify a scanner's
  claim before writing it down, which this file already records costing an
  audit two false findings.
  THE MONTH GRID's `dayTotal` and `dayMeta` ARE COUPLED. The geometry test
  derives the reserved slot from its parts rather than hardcoding it, so a type
  size change stays honest; changing one without the other is what that test
  exists to catch.

- Paid track (Google UAC via a €200/month budget) is sequenced deliberately:
  boost an already-proven organic clip first, only start an always-on UAC
  test after that, never split the budget across both from day one.
- LANDING PAGE (2026-09, replaced the editorial one): built from a
  design handoff by `tools/build-landing.py`, which is the only thing
  that should edit `backend/landing.html`. Re-run it, do not hand edit
  the output. It applies four things the handoff could not know: signup
  goes to `/api/auth/register` not `/api/auth/signup`, this backend
  returns `{ error }` where the handoff assumed `{ message }`, there is
  no web app behind `/account` so login lands on the success panel
  instead, and the handoff's logo was a 1.5MB PNG inlined five times
  (7.6MB) now served once as `/mark.svg` at 786 bytes.
- THE SITE NOW USES MONTSERRAT, THE APP'S TYPEFACE, 2026-10-09. The design
  handoff named Inter and never loaded it, so every visitor saw their system
  font (Roboto, San Francisco, Segoe). Transform 18 in `tools/build-landing.py`
  swaps the family and adds four `@font-face` rules; the files are Latin woff2
  subsets in `backend/fonts/` (about 32KB a weight), served by an allowlisted
  `/fonts/:file` route with a one year immutable cache. Rebuild steps are in
  `backend/fonts/README.md`, and `OFL.txt` beside them is the licence the SIL
  OFL requires to travel with the files.
  NEVER GOOGLE FONTS: LG Muenchen (January 2022) ruled that embedding them sends
  visitor IPs to Google without consent. Self hosting is the reason this exists.
  MEASURED in Chromium on both pages: the h1 resolves to Montserrat, weights
  400, 700 and 800 load, no page scrolls sideways at 320, 360, 390 or 1280. A
  few elements already overflowed their own boxes at 320px on the OLD page too,
  so those are not from the font.
- THE GERMAN SIGNUP BUTTON WAS BELOW THE FOLD, fixed 2026-10-11, found by
  `check_landing.js` in the trimio-design skill on its first run. At 360x640
  "Konto erstellen" ended at 765px and at 1280x800 at 796px, 4px from the
  fold, because the German headline wrapped to six lines on a phone. German
  only, a smaller hero h1 (`DE_HERO_CSS` in `tools/build-landing.py`); English
  fit everywhere and kept its scale. Same commit: both hero leads cut to 20
  words or fewer WITHOUT changing the message, so the positioning test's
  variable (cancellation guides first) did not move; the input focus ring
  went from Soft Mint (2.1:1, invisible to keyboard users) to a 2px
  `#1F7A62` outline (5.05:1 on the card); and the two hero weights (700, 400,
  measured) are preloaded. Still failing that script ON PURPOSE: eyebrow
  labels on 8 of 9 sections, a taste call left for the owner. RESOLVED
  2026-11-12: 7 removed, 1 of 9 left, and the rule passes.
- PUBLIC CANCELLATION GUIDE PAGES, pilot of five, 2026-10-11: Netflix,
  Spotify, Disney+, Amazon Prime, YouTube Premium, at `/cancel/<slug>` and
  `/de/kuendigen/<slug>` plus an index each, linked from both landing footers
  and listed in the sitemap. `tools/build-guides.mjs` generates them from
  `lib/cancellation-guides.ts`, THE SAME DATA THE APP READS, so a correction
  reaches both. Run it with `node --experimental-strip-types`.
  ONLY GUIDES WITH A `verified` DATE CAN BE PUBLISHED and the build refuses
  otherwise, because every page prints "Zuletzt geprüft am". The five were
  checked that day against the services' own help pages where search reached
  them (Netflix, Spotify, YouTube official; Disney+ and Amazon from several
  independent guides) and rewritten with the GERMAN button labels a German
  reader actually sees: the old data quoted English labels ("Cancel
  Membership") in the German steps and sent German readers to amazon.com.
  The amazon.de Prime URL comes from one source (heise), medium confidence.
  THIS CHANGES THE APP TOO: the in-app guide for those five now shows the new
  steps, so it rides the next `eas update`. `LocalizedGuide.url` may now be one
  URL per language.
  WHY: the people searching "Netflix kündigen" are exactly Trimio's user at the
  moment of intent. Competitors already rank with such pages (subger.com,
  cancelmanual.com), so expect the niche services to win before the big ones.
  SUCCESS BAR: Search Console impressions after 3 to 4 weeks; at least 100 a
  week by the end of November, else rethink the channel. Needs the site in
  Google Search Console with the sitemap submitted, which only the owner can do.
  DONE 2026-10-18 (owner's report, not a screenshot): Domain property
  `subtrimio.com` verified by a TXT record in Squarespace (Host `@`, beside the
  untouched `v=spf1` record), and `https://www.subtrimio.com/sitemap.xml`
  submitted with status Correcto. The 3 to 4 week impressions clock starts here.
  THE SITE HAD NO IMPRESSUM, found while building these, and has one since the
  same day: `/impressum` (German, the legally relevant one) and
  `/legal-notice`, from `IMPRESSUM` in server.js with the address the owner
  gave, linked from every landing and guide footer and in the sitemap. If a
  Gewerbe or a UID is ever registered, add both there.
  TERMS SECTION 19 POINTED TO THE EU ODR PLATFORM, shut down 20 July 2025
  (Regulation (EU) 2024/3228), which also ended the duty to link it. Removed
  from all three copies 2026-10-11, terms "last updated" moved to that date.
  The in-app copy changes with the next `eas update`. The owner confirmed the
  Impressum address is the right one to publish.
- THE GUARDIAN, LAYER 1: CHECKS THAT RUN ON EVERY PUSH, added 2026-10-12. The
  owner asked for something that watches the app instead of periodic audits,
  and noted Sentry never saw these problems. It cannot: Sentry reports
  CRASHES, and the recent defects (German button below the fold, a dead legal
  link, English labels in German guides, a query safe only because of the
  line above it) never threw anything. So the guardian checks RULES, in CI,
  where a red run blocks the merge to master.
  `__tests__/access-control-scan.test.js` parses every route in server.js:
  every /api route needs authMiddleware unless listed in PUBLIC with a reason;
  every signed in query on a user table passes req.userId, or is in DERIVED
  with a reason; nothing reads a user id from the request; the secret guarded
  routes compare in constant time. Stale allowlist entries fail too. Negative
  tested: the old setCancelled re-read, a route without authMiddleware, and
  `req.body.userId` each fail, naming the route. ITS FIRST RUN raised a false
  alarm (an apostrophe in a comment made the parser read the next route into
  verify-premium); it skips comments now, and a test fails if any route block
  ever contains another route.
  CI STEP "Generated site pages match their sources" rebuilds the landing pages
  and the guide pages and fails if backend/ changes, so the site cannot drift
  from its sources (or the guides from the app's data).
  ITS FIRST RUN FOUND A REAL BUG: `tools/build-landing.py` checked a hardcoded
  `/root/.claude/uploads/...` path first, and outside a root sandbox Python 3.12
  raises PermissionError there, so the build only ever ran in these sessions.
  It now always builds from `tools/landing-source.html` unless TRIMIO_HANDOFF
  names another file.
  CI STEP "Landing page layout" runs `check_landing.js --ci` in Chromium with
  Playwright 1.56.1 installed by pnpm in /tmp: hero button above the fold,
  lead at most 20 words, no sideways scroll. `--ci` reports the eyebrow rule
  as a note instead of failing, since that is an open taste call. (It passes
  outright since 2026-11-12, at 1 of 9 sections.)
  `cancel-guide-pages.test.js` fails when a published guide is past six months
  since its check. ON PURPOSE, tied to today: when it goes red on an unrelated
  commit, re-check that guide or unpublish it, never freeze the clock.
  LAYER 2, BACKEND SENTRY, BUILT 2026-10-12 and OFF until the owner sets
  SENTRY_DSN in Railway. `backend/instrument.js` is required before express and
  reports from handleError (tagged with method and path only), the last failed
  email attempt, a rolled back referral reward and a failed PostHog erasure.
  `backend/sentry-scrub.js` decides what leaves: no bodies, no query strings,
  no headers but accept-language, content-type and user-agent, no user or IP,
  no breadcrumbs. Measured against the real @sentry/node 11.6.0 with a fake DSN
  and the outgoing envelope captured: a request carrying a token, cookie, IP,
  password, subscription name and price, and a console line with an email,
  produced one event with none of them. `__tests__/server-sentry.test.js` pins
  it and refuses a call site that passes an email or a user id.
  IT IS ON SINCE 2026-10-18, read off the backend deploy log the owner pasted:
  `Sentry: server error reporting ON`. Its own Sentry project (Express, Error
  monitoring only), separate from the app's. The DSN first went onto the
  POSTGRES service by mistake, which only restarted the database (clean crash
  recovery, nothing lost); it lives on the backend service now. No event has
  arrived yet, so the pipe is configured, not yet observed carrying one.
  THE UPTIME PING IS LIVE SINCE 2026-10-18: cron-job.org job "Trimio uptime"
  GETs `/health` every 5 minutes, emails after 2 consecutive failures and on
  recovery (plus job disabled and TLS expiry), owner created it on request.
  First run 200 OK in 1.31 s, read off the owner's screenshot. `/health` was
  made to run `SELECT 1` with a 5 second timeout in `7324b7df` just before, so
  a database outage answers 503 instead of a cheerful "ok".
  `__tests__/health-check.test.js` drives the real handler on a stub pool.
  THE WEEKLY CI RUN EXISTS, with the owner's explicit yes on 2026-10-12, which
  is what the scheduling rule above requires: `schedule` in checks.yml, Monday
  04:00 UTC, plus `workflow_dispatch` for a manual run. Green sends nothing, red
  is a GitHub email. GitHub pauses schedules in a public repo after 60 days
  without activity. LAYER 3, a scheduled Claude report, still needs its own yes.
- LOGIN RATE LIMITING TIGHTENED, 2026-10-15, on the owner's request. Login and
  sign up ALREADY had per IP limits (10 per 15 minutes); two gaps were closed.
  LOGIN NOW HAS ITS OWN `loginLimiter` that counts only FAILED attempts
  (`skipSuccessfulRequests`). It used to share `authLimiter` with register and
  account deletion and counted successes, so people behind one mobile carrier
  address (CGNAT) could lock each other out by signing in normally.
  A PER ACCOUNT COUNTER, `loginFailures` beside the login handler: 10 wrong
  passwords for one email inside 15 minutes refuses that email with 429,
  whichever addresses the guesses came from. Counted for unknown emails too,
  so a 429 reveals nothing; cleared by a success or a password reset; in
  memory and capped at 10,000 entries. THE ACCEPTED TRADE: a stranger can lock
  somebody out for 15 minutes; Google sign in and the reset still work.
  Register keeps `authLimiter`, counting every attempt. Backend only, so no
  `eas update`. LIVE: the owner confirmed the Railway deploy green on
  2026-10-15 (the deploy that boots the server carrying `4e661dd1`).
  `marketing-links.md` holds the tagged Play and website links per channel.
  `__tests__/login-rate-limit.test.js` drives the real handler on a stub pool,
  10 assertions; removing the lock check fails 2.
- FIVE VULNERABLE BACKEND DEPENDENCIES, fixed 2026-10-18 in `9ee6c0c8`, LIVE
  (owner confirmed the Railway deploy green the same day). `npm audit` against
  `backend/package-lock.json`, which the Dockerfile's `npm install` honours, so
  production ran these: proxy-addr 2.0.7 (critical, IP spoofing via an
  IPv4-mapped IPv6 trust subnet; this server trusts a hop count, so probably not
  reachable), brace-expansion (high, DoS), qs, body-parser and express
  (moderate, qs is the reachable one: a crafted query string). `npm audit fix`
  moved exactly those five by patch or minor version, package.json unchanged,
  audit 0. Measured by booting the real server on the new tree against
  PostgreSQL: pages, guides, legal, sitemap, register, login, create, list,
  auth refusal, funnel secret and the 413 body limit all as before.
  AUDIT WITH THE LOCKFILE, NOT WITHOUT IT: the first run, on a fresh resolve
  with no lockfile, reported 0 and would have closed the question wrongly.
  NOTHING WATCHED FOR THIS, which is how five advisories sat unnoticed. The fix
  is Dependabot alerts in GitHub (Settings > Code security), the owner's click.
  The same day the owner was told the likeliest way in is their own accounts,
  not the code: 2FA on GitHub, Railway, Play Console, Brevo and Squarespace.
  BOTH DONE 2026-10-18. Dependabot alerts, malware alerts and security updates
  are ON (read off the owner's screenshot; grouped updates left off on purpose).
  2FA is on all five accounts (owner's report). A sandbox CANNOT list the alerts
  (`/dependabot/alerts` answers 403 to this integration), so they arrive as the
  owner's email or screenshot. Dependabot pull requests are NOT merged blind:
  a backend one deploys on merge, so each gets the boot test above first.
  ITS FIRST SCAN SAID 177 (2 critical, 109 high), and almost none of it ships.
  Triaged 2026-10-18 by auditing each lockfile in a scratch copy: the backend is
  0; the root `pnpm-lock.yaml` and the stray `package-lock.json` (unused: Codemagic
  and CI install with pnpm) carry the rest, so most alerts are COUNTED TWICE. Both
  criticals and nearly every high sit in BUILD TOOLING that never reaches a phone
  or Railway: shell-quote via the React Native CLI and react-devtools-core,
  node-forge, undici and xmldom via the Expo CLI, plus jest, metro, babel and
  postcss. Those clear with the next Expo SDK upgrade, which is a native build.
  THE ONE RUNTIME PACKAGE IS axios 1.18.1 in `lib/api.ts` (fixed in 1.20.0). Its
  advisories need the Node HTTP or fetch adapter, HTTP/2, data: URLs or a
  polluted prototype; React Native uses the XHR adapter against one fixed HTTPS
  host, so it is low risk. Bumping it is pure JS (OTA is enough) but it changes
  the app's whole network layer, so it rides a publish and is checked on a device.
  A DEPENDABOT PR ON THE ROOT PACKAGE IS NEVER MERGED FROM GITHUB'S BUTTON: it
  changes what the next `eas update` ships, and may need a native build.
  DONE 2026-10-18 in `1ce1ff48`, with the owner's yes: `package-lock.json`
  deleted and axios moved to 1.20.0 (lockfile diff is axios alone, its own
  dependencies unchanged), CI run 597 green with the typecheck. PUBLISHED
  2026-10-18 and the owner reports sign in and adding a subscription work on
  the phone. CONFIRMED ON A REAL DEVICE, read off a screenshot of the Build
  Info panel: `Embedded launch (no OTA applied): false`, `Update ID:
  01a1500e-4102-7e28-b435-67be2c089f5e`, `Update published:
  2026-10-18T17:27:53.858Z`, build 40, runtime 1.0.1, channel production,
  `You are on the latest version.` DIFFERENT ID AND LATER than `01a13089-...`
  at 2026-10-12T14:34:26.220Z. Timestamp cross-check: `43e6c11d` was committed
  16:48:21Z, before the publish, and `e6a46cff` at 18:03:56Z, after it, so the
  tree carried everything through `43e6c11d`. The last client commit is
  `1ce1ff48`, which names the baseline.
  THE SCRIPT USED TO CALL THAT BUMP A NATIVE BUILD, being path based: any edit
  to package.json or pnpm-lock.yaml counted. FIXED THE SAME DAY at the owner's
  request ("no mistakes, or fake alarms"): it now opens every package version
  that changed in the lockfile (node_modules, else the registry tarball checked
  against the lockfile's integrity hash) and calls it native only for Android
  code, an Android Expo module config, a config plugin app.json loads, or a
  package that writes the Android project at prebuild. What it cannot open is
  CANNOT DECIDE, exit 2, never OTA. MEASURED ON REAL HISTORY: axios (twice) and
  tRPC say OTA; async-storage, expo-localization, react-native-purchases,
  native Google Sign-In and the PostHog addition all say NATIVE, each naming
  the file that proves it. `test_needs_native_build.py` beside it pins 20 rules
  in throwaway repos and runs in CI; four deliberate breaks of the script were
  each caught.
- THE SECOND DEPENDABOT ROUND, 2026-11-15, at the owner's request ("if the
  app and anything else can be compromised ... fix everything"). GitHub said
  128 (1 critical, 69 high); `pnpm audit` said critical 1, high 74, moderate
  43, low 14. FIXED with `pnpm.overrides` in package.json, each pinned INSIDE
  the major already in use, so nothing changes API: after it, critical 0,
  high 3, moderate 6, low 2. The critical was shell-quote 1.9.0 in the React
  Native CLI (command injection through `quote()`), developer and CI only.
  HOW TO TELL WHAT REACHES A PHONE, and the method to reuse: `CI=1 npx expo
  export --platform android --output-dir dist/x --source-maps` (the output dir
  must be inside the project), then list the packages in the source map's
  `sources`. Only `nanoid` and `decode-uri-component` of the vulnerable ones
  were in the bundle. Exported again after the overrides: 2984 sources both
  times, exactly ONE changed (nanoid's loop guard, same output at the default
  size), so no `eas update` is owed for it; it rides the next one.
  `needs_native_build.py` said OTA IS ENOUGH; `expo prebuild --platform
  android` and `react-native config` (10 native modules, com.trimio.app) both
  still work, which is the Codemagic path most of these packages run in.
  LEFT, EACH NEEDING A MAJOR: decode-uri-component 0.2.2 (in the bundle via
  React Navigation's query-string 7; 0.5.1 is ESM only and query-string
  `require`s it, so overriding it risks a crash at launch; the worst a crafted
  link can do is freeze the app until it is reopened, no data is reachable),
  image-size 1.x (metro reading our own images), fast-xml-parser, uuid, glob
  and minimatch (build tools). They clear with the next Expo SDK.
  THE BACKEND had moderates only, in Sentry's build-time bundler plugin:
  @sentry/node 11.6.0 to 11.12.0 cleared them. nodemon's minimatch remains and
  is dev only (the Dockerfile runs `npm install --omit=dev`). Before shipping
  it the privacy capture was re-run on BOTH versions (fake DSN on localhost,
  envelope read): identical, only the route tag and accept-language,
  content-type and user-agent; no token, cookie, IP, password, name, price,
  unsubscribe id or email. A TRAP IN THAT CAPTURE: Sentry attaches the source
  lines around the throw, so test secrets written as literals in the harness
  show up as "leaked". Build them at runtime. The real server.js booted on
  PostgreSQL 16 with 11.12.0 and Sentry ON: register, login, create, list,
  the site pages and the 401 all behaved.
- THE BACKEND REACHES POSTGRES OVER THE PUBLIC TCP PROXY AND THE PRIVATE
  ADDRESS DOES NOT WORK, found 2026-10-24 while hardening after Railway's
  21 October security disclosure. Backend `DATABASE_URL` points at
  `shuttle.proxy.rlwy.net:51484`. Two attempts to move it caused outages:
  `${{Postgres.DATABASE_URL}}` resolved to an EMPTY STRING (the server exits
  without one), and a hand-written `postgres.railway.internal:5432` answered
  `getaddrinfo ENOTFOUND` on every attempt for 35 seconds, across repeated
  restarts, although both services show private networking ready. Timing is
  ruled out: `41ca209e` added a boot retry (10 attempts, 1 to 5 s apart, only on
  ENOTFOUND, EAI_AGAIN, ECONNREFUSED, ETIMEDOUT, ECONNRESET) and it never
  resolved. LIKELIEST CAUSE, NOT CONFIRMED: the two services are in different
  projects or environments, since references and the private network only
  span one. DO NOT TRY THE PRIVATE ADDRESS AGAIN without checking that first;
  fixing it means moving the database, which is a backup and restore. The
  retry stays: it is a no-op when the first attempt works. The protection that
  matters after the disclosure is a new database password, not the route.
- EVERY SECRET WAS ROTATED, 2026-10-24, after Railway's 21 October security
  disclosure said customer environment variables may have been exposed. All
  owner's work in the dashboards, each step verified before the next:
  database password (`\password postgres` typed in the Railway console, then
  POSTGRES_PASSWORD and the backend DATABASE_URL, /health ok), BREVO_API_KEY
  (Transactional email: All, nothing else; a sent email in the log),
  REVENUECAT_SECRET_API_KEY (V1, since the backend calls /v1/subscribers;
  Restore Purchase from a non-Premium account answered normally),
  REVENUECAT_WEBHOOK_SECRET (RevenueCat header is `Bearer ` plus the secret,
  Railway holds the secret alone; the test event answered 200 after a typo
  gave 401 first), CRON_SECRET (Railway plus the `x-cron-secret` header on the
  two email jobs; both test runs 200), JWT_SECRET (the app reloaded without a
  new sign in) and POSTHOG_PERSONAL_API_KEY ("Trimio2", person:write, scoped
  to the "Default project" inside the Trimio ORGANISATION, whose id matches
  POSTHOG_PROJECT_ID). TRIMIO IS THE POSTHOG ORGANISATION, NOT A PROJECT.
  NOT ROTATED, ON PURPOSE: GOOGLE_CLIENT_IDS (public by design) and the Sentry
  DSN (can only submit events).
  THE OLD KEYS WERE TO BE DELETED by the owner once each new one was proven:
  the old Brevo key, the old RevenueCat secret key, and the PostHog key
  "trimio-backend-erasure". Whether all three were deleted was not confirmed.
  THE BREVO KEY HAS NO CONTACTS PERMISSION, which is why the contact sync was
  removed the same day in `9d83ee85`.
  THE RAILWAY PASSWORD STEP HAS ONE TRAP: Railway warns that changing
  POSTGRES_PASSWORD does not change the database's real password. That is
  correct, so change it inside psql FIRST, then the variable, then the
  backend's hand written DATABASE_URL, which is not a reference.
- A DEEP SECURITY AUDIT, 2026-10-24, after the secret rotation. Every route
  in server.js was read. Fixed in `f2e5452c`: the email VERIFICATION code had
  no per account guess limit (only per IP), and verifying an address you do
  not own is what lets a squatted password survive the owner's later Google
  sign in, so five wrong guesses now burn it like the reset code; a PASSWORD
  CHANGE now rotates the session (the old refresh token used to live 90 days)
  and returns the new pair as `session`, which `app/account-settings.tsx`
  stores; profile name capped at 80; CSV guard covers tab and CR. Measured by
  booting the real server on PostgreSQL. The client half needs an `eas update`;
  until then a phone that changes its password is signed out within an hour,
  which is the safe direction.
  CHECKED AND CLEAN: JWT pinned to HS256 with a required secret, hashed and
  rotated refresh tokens, constant time compares on every secret, user scoping
  (the access-control scan), webhook and cron auth, escaping in every email and
  page, rate limits on every unauthenticated route, client tokens only in
  SecureStore, no cleartext, no AsyncStorage.
  KNOWN AND ACCEPTED: the Postgres connection runs over the PUBLIC proxy,
  encrypted but unauthenticated, so the comment above the pool claiming the
  private network is out of date (see the private address entry); settings
  fields `currency`, `currencySymbol` and `customCategories` are unvalidated,
  bounded only by the 100kb body limit and the caller's own row; the free tier
  count can be raced by parallel creates. None crosses accounts.
  BOTH OF THOSE LAST TWO ARE FIXED, the owner's call the same day ("the free
  tier using more than 5 is not something that we want"). The free cap race
  was REAL: 10 parallel creates against the real server on PostgreSQL put 8
  rows on a free account. `withSubscriptionLimitLock` now runs the count and
  the insert (and a restore) in one transaction under a per user
  `pg_advisory_xact_lock`, and the same 10 requests now stop at exactly 5.
  Everything inside it goes through the checked out client, never pool.query,
  or the lock covers nothing. settings.update now refuses a currency outside
  SUPPORTED_CURRENCIES, a symbol over 5 characters, and more than 50 custom
  categories or one over 100 characters. Backend only, live with the deploy.
- PUBLISHED THROUGH 67e08bc1 AND CONFIRMED ON A REAL DEVICE (2026-10-24),
  read off a screenshot of the Build Info panel on 2026-10-26: `Embedded
  launch (no OTA applied): false`, `Update ID:
  01a16e70-f1b8-7c94-a357-286a2d7518f6`, `Update published:
  2026-10-24T15:04:18.104Z`, build 40, runtime 1.0.1, channel production,
  `You are on the latest version.` DIFFERENT ID AND LATER than
  `01a15aaf-...` at 2026-10-20T18:59:52.440Z. Timestamp cross-check:
  `67e08bc1` was committed 14:55:54Z, before the publish, and `255026d5`
  (CLAUDE.md only) at 15:05:02Z, after it, so the tree was 67e08bc1. The one
  client file is `app/account-settings.tsx`, the screen storing the rotated
  session after a password change; `needs_native_build.py d2e880f8` said OTA
  IS ENOUGH. NOT YET EXERCISED: change the password in Account Settings, then
  reopen the app over an hour later; it should still be signed in.
- THE APP OPENS OFFLINE NOW, 2026-10-31 in `1f81b1e9`, the owner's request
  ("does trimio work without internet?" It did not: a cold start with no
  connection showed an error on every screen, since nothing was stored on the
  phone). READ ONLY: adding and editing still need the server.
  `lib/offline-cache.ts` writes an ALLOWLIST of queries (subscriptions list,
  analytics summary, settings, notification preferences, alerts, cancelled) to
  AsyncStorage one second after each success, stamped with the user id, and
  `restoreToken` hydrates it before the splash lifts, online or offline.
  WHOSE IT IS, which is the part that can go wrong: forgotten on logout, on a
  refused session and on any change of account (`setUser` with a non-null
  previous id); never restored into a different id; a write that loses a race
  with sign out is taken back off disk; and a reset in progress is awaited
  before hydrating (`cacheResetSettled` in `lib/query-client.ts`). Max age 30
  days, `FORMAT` drops an incompatible copy.
  `cacheTime` IS A DAY, not the default five minutes: an unobserved query is
  garbage collected after cacheTime and the next write then drops it from disk.
  SCREENS GATE ON `isLoadingError`, NOT `isError`, and that was a defect before
  any of this: in react-query v4 `isError` is true when a REFETCH fails even
  with data in hand, so a dropped connection replaced data already on screen
  with an error. The four tabs show `components/OfflineNotice.tsx` ("No
  connection. Showing your last saved data.") on `isRefetchError`.
  AsyncStorage is LOADED LAZILY inside a try: CI run 653 caught a top level
  import throwing in a suite that imports the auth store, and on a phone
  without the native module the same import would crash every launch. It IS
  in build 40 (added with PostHog on 2026-08-06), so OTA is enough.
  MEASURED on Node type stripping against the real @tanstack/query-core 4.32.0
  with only import specifiers rewritten, 19 of 19; `__tests__/offline-cache.test.js`
  runs the same scenarios in CI (12 behavioural, passed in run 653).
  PUBLISHED 2026-10-31 from master at `b88bef07` (owner's report: "the eas
  update went through"), with the audit fixes below. That bundle was never
  read on a device and no longer needs to be: the 2026-11-02 update carries
  everything in it and IS confirmed, on a build 41 phone (see the trimio-design
  entry for the values). Still unread: a BUILD 40 phone, which after the
  `nativeBuild()` fix should go on reading Native build 40 and App version 1.0.3.
  OFFLINE OPENING WORKS ON A PHONE, 2026-11-04 (owner's report, build 41 with
  the 2026-11-02 update): with no connection the app opened and showed the
  subscriptions. What it could NOT do was add one, which the owner called the
  whole point, and it was: see the offline adding entry below.
- ADDING A SUBSCRIPTION WORKS OFFLINE, 2026-11-04, the owner's request ("they
  are able to enter the app offline but also that they are able to add
  subscriptions as well"). Before, the add form failed with "could not save"
  and the entry was gone.
  CREATES ONLY. A new row conflicts with nothing except the free limit and a
  same-name row, both answered by the server when it is sent. Edits, pauses,
  cancels and deletes still need a connection and now SAY "No connection"
  rather than a generic failure; queuing those needs conflict rules for a row
  that may have changed elsewhere.
  HOW: `lib/pending-subscriptions.ts`. A create that fails with no answer, a
  5xx or a 429 (`isTransientFailure`) is kept in AsyncStorage, stamped with the
  user id, and merged into the list cache as a row with a negative id and
  `pending: true`, so the list, the calendar, the free limit count and the
  REMINDERS see it at once (`lib/reminders-from-cache.ts` reschedules with the
  same skip-when-preferences-unloaded rule as the language store). Totals and
  Stats come from the server and do not include it, so `PendingNotice` says so
  on the dashboard and the list. It is sent on any real fetch succeeding, on
  the app returning to the foreground, every 30 seconds while one waits, and
  at launch. A refusal (free limit, same name, validation) stays on the row
  with its reason and the person decides: Remove, Upgrade, Add anyway, Try
  again. Signing out discards waiting entries, the same rule as the offline
  copy, so one person's entries can never go out under another account.
  EVERY LIST FETCH GOES THROUGH `lib/subscription-list.ts` NOW. Seven screens
  fetched it themselves, and whichever fetched last would have dropped the
  waiting rows. `__tests__/pending-subscriptions-wiring.test.js` fails on a
  screen that requests `/trpc/subscriptions.list` any other way.
  NEVER TWICE: `subscriptions.client_ref`, a unique partial index on
  (user_id, client_ref), and a create whose ref exists returns THAT row, checked
  inside the per-user lock and BEFORE the free limit and same-name checks. The
  case it exists for is a request the server committed whose answer was lost.
  Measured by booting the real server and the previous one on PostgreSQL 16:
  the previous server refused that resend (409 duplicate, or 403 free limit
  when it was the fifth row), which the phone would show as "could not be
  saved" for an entry that WAS saved, and an "Add anyway" resend made TWO rows.
  The new one answers 200 with the same id; 8 copies sent at once make one
  row. A malformed ref is treated as absent, never refused. On a database
  built and filled by the previous server the new one boots twice with every
  row unchanged, and `pg_dump --schema-only` matches a fresh database's.
  A BUG THE MEASUREMENT FOUND BEFORE IT SHIPPED: the send pass cleared its
  in-progress marker in a `finally` inside an async IIFE. A pass with nothing to
  send reaches that `finally` synchronously, before the assignment, so the
  marker then held a settled promise forever and nothing was sent again until a
  restart. It is cleared from outside the pass now and a test forbids the old
  shape. The client's default billing date mirrors the server's: 100,800 cases
  against the server's own functions lifted out of server.js, 0 differ.
  MEASURED: 37 of 37 scenarios on Node type stripping with real
  @tanstack/query-core 4.32.0 and zustand 4.4.1 (the old flush shape crashes
  the run); `__tests__/pending-subscriptions.test.js` repeats them in CI;
  `__tests__/client-ref.test.js` 7 of 7, all 7 failing against `ff77ee74`; the
  wiring suite caught 8 of 8 planted defects.
  ORDER OF ARRIVAL: the backend deploys with the push to master that carries
  it; the app half needs an `eas update`. An installed build sends no ref and
  behaves exactly as before.
  PUBLISHED AND SEEN WORKING ON A PHONE, 2026-11-07. The owner's screenshot,
  taken in airplane mode, shows the "Saved on this phone" dialog naming Xbox
  Game Pass Ultimate and the notice "1 subscription is saved on this phone
  only and is not in your totals yet." Those strings exist only from
  `21593a96`, so the bundle carrying it landed. BUILD INFO READ OFF A
  SCREENSHOT on 2026-11-07: `App version: 1.0.4`, `Native build: 41`,
  `Channel: production`, `Runtime version: 1.0.1`, `Embedded launch (no OTA
  applied): false`, `Update ID: 01a1a873-6100-7312-865d-3ed6fb276048`,
  `Update published: 2026-11-04T21:24:56.192Z`, `You are on the latest
  version.` DIFFERENT ID AND LATER than `01a19b10-...` at
  2026-11-02T07:01:36.363Z. Timestamp cross-check: `21593a96` was committed
  18:32:35Z the same day and the next master commit, `6449d33b`, not until
  2026-11-07, so the tree carried it; it is also the last client commit,
  which names the baseline. The owner then went back online over WiFi, refreshed, and the entry
  was there (their report, not a screenshot), so the sync half works too.
  NOT SHOWN BY THAT: that it appears once rather than twice (airplane mode
  never reaches the lost-answer case, which was measured on the server), and
  that the Railway deploy of `21593a96` with the client_ref migration is
  green. A failed deploy leaves the old server running, and the old server
  would also have saved the entry, so the sync working does not prove the
  migration ran. The Railway deploy list settles it.
- AN AUDIT, 2026-10-31, `04c9193b` (app) and `0fe2b7e6` (backend), before
  build 41. `__tests__/audit-2026-10-31.test.js`, 16 assertions, 14 failing
  against `10fa537c` (the commit message says 15; 14 is the measured number).
  THE BUILD INFO PANEL READ THE WRONG BUILD NUMBER, and the fix changes how a
  publish is confirmed. `Constants.expoConfig` is the app.json of the running
  UPDATE, so with app.json at versionCode 41 every build 40 phone taking the
  next OTA would have read "Native build: 41", and the minimum version gate in
  `UpdateAvailableModal` would have stopped asking those phones. Both now use
  `nativeBuild()` in `lib/app-build.ts`, which reads the installed package via
  expo-application (in build 40 through PostHog), inside a try. SO AFTER THE
  NEXT PUBLISH, A BUILD 40 PHONE STILL SAYS 40 AND APP VERSION 1.0.3. That is
  correct, not a failed update.
  ALSO FIXED: notifications.updatePreferences is a partial update (absent keys
  used to store NULL, switch email reminders off and reset a 7 day lead to 3);
  the change password path shares the login failure counter (a stolen access
  token could guess current passwords without limit); a transaction whose
  ROLLBACK fails destroys its connection; verify-premium has the token limiter;
  "Session expired" is localised; the price increase push respects the push
  switch; a corrupt stored value can no longer fail the subscriptions list.
  Backend measured over HTTP on PostgreSQL 16.
  REVIEWED AND LEFT: four moderate npm advisories in the backend all come from
  @sentry/node 11's build time bundler plugin (glob, minimatch), unreachable at
  runtime; the only offered fix downgrades Sentry a major version.
- TRIMIO-DESIGN GREW EIGHT RULES, 2026-11-01, from Vercel's Web Interface
  Guidelines, read in full and NOT installed (its skill re-downloads its rules
  from a URL on every run, unpinned, in a repo that deploys on push). The owner
  sent an Instagram list of five "Claude Code plugins"; the other four were
  declined, see the skill's own record. Only rules that apply here AND can be
  measured were taken; each was negative tested.
  ON THE SITE, `check_landing.js` now covers every guide page too, and adds
  names, headings, focus (including inside the account dialog), reduced
  motion, a German-left-in-English comparison, and a REPORTED layout shift
  figure. Its first run found real defects on the German landing page, all
  fixed, reaching the site with the Railway deploy of the push to master that
  carries them (a deploy nobody here can watch): SEVEN screen reader labels and placeholders in
  English ("Primary navigation", "Your password"...), plus "Your name" fixed by
  hand an hour before; the floating hero card animating under reduced motion;
  and the hero phone mockup read aloud as fake headings and "9:41", now
  `role="img"` with its label.
  IN THE APP, `check_screens.py --forms` and
  `__tests__/form-autofill-and-ellipsis.test.js` (6 assertions, 5 failing
  against `34ae5739`): none of the 25 text fields declared `autoComplete`, so
  Android's password manager could not find the sign in fields. Twelve now do
  (`email`, `current-password`, `new-password`, `one-time-code`), values read
  from react-native v0.79.6 source. And 18 locale strings used "..." for "…";
  the German search field also said "Ausgaben suchen" and now says "Abos
  suchen…". PUBLISHED 2026-11-02 and ON A PHONE, read off a screenshot of the
  Build Info panel on a build 41 phone: `Update ID:
  01a19b10-41eb-7241-ad6f-ac7d4d1f070a`, `Update published:
  2026-11-02T07:01:36.363Z`, `Embedded launch (no OTA applied): false`.
  DIFFERENT ID AND LATER than `01a16e70-...` at 2026-10-24T15:04:18.104Z.
  Timestamp cross-check: `ff77ee74` was committed 2026-11-01T20:58:32Z with
  nothing after it on master, so the tree carried it; the last client commit is
  `7e84cfa0`, which names the baseline. The same bundle carried the offline
  mode and the audit fixes of 2026-10-31.
  NOT YET OBSERVED: sign out and in once; Google should offer to save the
  password, which is the proof the autofill change works.
  The German landing page's layout shift on a slow load measured 0.244 against
  Google's 0.1 (the hero re-wrapping when Montserrat arrives). Reported, not
  fixed: `font-display: optional` would fix it at the cost of the system font
  on a slow first visit, and with no field data at this traffic it can wait.
- `DATABASE_CA_CERT` IS DELIBERATELY NOT SET, decided 2026-10-18 after reading
  Railway's own Postgres image (`railwayapp-templates/postgres-ssl`,
  `init-ssl.sh` and `wrapper.sh`). Pinning the CA looks like a free hardening
  step and is not, for two measured reasons:
  1. THE CA ROTATES. On every boot `wrapper.sh` regenerates the certificates,
     ROOT CA INCLUDED, once the server certificate is within 30 days of expiry
     (820 days by default). A pinned CA then refuses the new one, `initDB`
     fails, the server exits 1, and with no healthcheck configured (there is no
     railway.json) the broken deploy replaces the working one. That outage
     would arrive roughly two years after setting the variable, with nothing
     pointing at the cause.
  2. THE HOSTNAME MUST BE IN THE CERTIFICATE. The SAN is `DNS:localhost` plus
     `RAILWAY_PRIVATE_DOMAIN` only if the database's certificate was generated
     after that line was added, and `rejectUnauthorized: true` checks the
     hostname. A DATABASE_URL on the public proxy host never matches.
  WHAT IT WOULD BUY: protection against an attacker already inside the Railway
  project's private network. Not worth a self-inflicted outage. Revisit only
  with a code change that surfaces the certificate's expiry (for example in the
  boot log) so rotation is visible before it bites. If it is ever set and the
  backend stops booting with a TLS error, deleting the variable restores it.
- RAILWAY DPA SIGNED, 2026-10-18 (owner's report, not a screenshot). Railway
  hosts the database holding every account and subscription, so it is the
  processor that matters most under GDPR Art. 28. The privacy policy already
  names Railway, Brevo, PostHog, Sentry and RevenueCat. Whether a DPA is in
  place with the other four has NOT been checked; most carry one in their terms
  or offer it from account settings. Not urgent, do not nag.
- THE NAME STAYS TRIMIO, the owner's decision 2026-10-18, after a TMview search
  (contains "TRIMIO", every EU office plus EM and WO, classes from 9) returned
  NO ROWS, read off the owner's screenshot. Prompted by Google showing other
  businesses for "Trimio" (trimio.ai among them): that is a new domain with few
  links losing the bare word, not a conflict. TMview lists REGISTERED marks
  only, so unregistered prior use is not covered; low risk. Nobody holds the
  mark, which also means nobody stops somebody else filing it. REGISTERING IT
  IS PARKED, owner's yes 2026-10-18: raise it again at the first paying
  customer or about 100 active users, as a DPMA filing (about 290 EUR for up
  to three classes: 9, 36, 42), not before.
  THE PAGE TITLES NOW CARRY THE CATEGORY, same day, so Google can tell which
  Trimio this is: `Trimio: Subscription Tracker | Know before you pay` and
  `Trimio: Abo Tracker | Wissen, bevor abgebucht wird`, set in
  `tools/build-landing.py`. Its German title replace had been a SILENT NO-OP
  (it looked for the English tagline after landing-de.json had already
  translated it) and asserts now. The owner also found a Google console
  website field (most likely Play Console's developer website) pointing at an
  OLD NETLIFY PRIVACY POLICY page and corrected it to the live site. Check
  Play Console > App content > Privacy policy too: it must be
  `https://www.subtrimio.com/privacy-policy`, not the Netlify copy.
- A CODEX REVIEW OF `a578150b`, 2026-10-18, FIVE FINDINGS, ALL FIVE REAL when
  checked against the code. Three fixed the same day in one backend commit,
  LIVE via Railway, no app update needed:
  1. GOOGLE CLAIMING AN UNVERIFIED ADDRESS left the stranger's ACCESS token
     alive for up to an hour (the 2026-10-11 fix dropped only the password and
     refresh token). `issueTokens` now adds `unv` to tokens minted for an
     unverified password account, and `authMiddleware` refuses one whose
     password is gone. No migration; only `unv` tokens cost a database read.
  2. THE REMINDER EMAIL JOB NEVER ADVANCED A PASSED BILLING DATE (only
     alerts.list did, which needs the app open), so a Premium user who stopped
     opening the app got one email and then none. It now walks stale dates
     forward with the same `advanceBillingDate` and writes them back.
  3. A TRIAL WITH NO BILLING DATE was billed one cycle from TODAY (trial
     ending 25 October saved as 18 November). The first billing date is now
     the trial end, walked forward if already past; a typed date still wins.
  `__tests__/codex-review-2026-10-18.test.js`, 13 assertions on the real code,
  8 failing against `a578150b`.
  THE OTHER TWO, AND STATS, BUILT THE SAME DAY with the owner's yes (they
  change scheduled behaviour, so they were asked first). CLIENT ONLY;
  `needs_native_build.py 1ce1ff48` said OTA IS ENOUGH. PUBLISHED THROUGH
  e704336f AND CONFIRMED ON A REAL DEVICE (2026-10-18), read off a screenshot
  of the Build Info panel: `Embedded launch (no OTA applied): false`, `Update
  ID: 01a150a4-0578-7883-aba8-4aa01d4d5f01`, `Update published:
  2026-10-18T20:11:29.016Z`, build 40, runtime 1.0.1, channel production.
  DIFFERENT ID AND LATER than `01a1500e-...` at 17:27:53.858Z. Timestamp
  cross-check: `e704336f` was committed 19:55:52Z with nothing after it on
  master, so the tree carried it. NOT YET EXERCISED: a reminder firing for a
  later cycle, or the day-before fallback, has not been seen arrive.
  4. PHONE REMINDERS NOW COVER LATER PAYMENTS: the next ones within 62 days,
     at most 4 per row (`REMINDER_HORIZON_DAYS`, `REMINDERS_PER_SUBSCRIPTION`
     in `lib/notification-scheduler.ts`), from `getUpcomingOccurrences`, so
     never a phantom before the stored date. Before, one occurrence was queued
     and nothing fired for later cycles until the app reopened.
  5. A RENEWAL INSIDE THE LEAD TIME falls back to 09:00 the day before
     (`reminderFor`); if that has passed too, nothing. Never immediate, since
     every run cancels and requeues the whole list.
  MEASURED on Node type stripping with real date-fns 2.30.0, old against new,
  frozen to Sat 17 Oct 10:00: monthly 1 reminder to 2, weekly 0 to 4, stale
  stored date 0 to 2, due in 2 days with a 7 day lead 0 to 1 (the day
  before); paused, push off and renewal alerts off unchanged.
  `__tests__/reminder-horizon.test.js` needs real jest (CI only).
  `notification-race.test.js`'s fixture is YEARLY now, so its counts still
  describe the race and not the horizon.
  STATS CONVERTS EACH CURRENCY before adding, from `monthlyByCurrency` and
  `categoryByCurrency` the way the dashboard does, weekly bars included, and
  marks a converted total with `~`. The CSV export was done 2026-10-11; the
  alerts threshold comparison still compares one currency at a time on the
  server, which is correct.
- THE SAVINGS TOAST WAS ON THE WRONG BUTTON, fixed 2026-10-18, found by the
  owner on the phone. In the delete dialog, "Delete" showed "Netflix removed.
  It was X a year" plus the invite link and the review prompt, while "I
  cancelled it" showed nothing. Backwards: delete is how a mistaken row goes
  away, so it saved nobody anything, and cancelling is the saving. The toast
  and the review prompt moved to `setCancelledMutation`, the copy is
  `subscriptions.cancelledSaving` ("marked as cancelled ... a year you keep"),
  and the yearly figure now carries the row's own currency, which the old
  `fmtC(removedCard.yearly)` did not. Delete is quiet.
  `__tests__/cancel-lifecycle-ui.test.js`, 5 of 21 failing against the
  previous code. PUBLISHED THROUGH d2e880f8 AND CONFIRMED ON A REAL DEVICE
  (2026-10-20), read off a screenshot of the Build Info panel: `Embedded
  launch (no OTA applied): false`, `Update ID:
  01a15aaf-2df8-74ba-a54e-56d9b3936f1b`, `Update published:
  2026-10-20T18:59:52.440Z`, build 40, runtime 1.0.1, channel production.
  DIFFERENT ID AND LATER than `01a150a4-...` at 2026-10-18T20:11:29.016Z.
  Timestamp cross-check: `d2e880f8` was committed 15:28:15Z with nothing
  after it on master. The last client commit is `ad6c3f06`, which names the
  baseline; `needs_native_build.py e704336f` said OTA IS ENOUGH. The owner
  reports the new behaviour works on the phone (their report, 2026-10-20).
- A 54 ITEM "PRE-LAUNCH CHECKLIST" (an Instagram carousel the owner sent,
  2026-10-20) WAS CHECKED AGAINST THE CODE. Two real gaps, both fixed in
  `bacbf1d2`, CI run 626 green, LIVE via Railway, no app update:
  A LATE EXPIRATION COULD CANCEL A PAYING CUSTOMER. RevenueCat retries failed
  deliveries for hours and every deploy restarts the server, so an EXPIRATION
  can land after a resubscription. The handler now asks RevenueCat first and
  ignores the event if the entitlement is active; lookup failure answers 500.
  Grants were left trusting the event on purpose: a late grant errs towards
  the customer. NO OUTBOUND CALL HAD A TIMEOUT. All five fetches (Brevo send,
  Brevo contact, RevenueCat, two PostHog) carry `OUTBOUND_TIMEOUT_MS` = 10 s
  now; `__tests__/outbound-timeouts.test.js` scans for any fetch without it.
  ALREADY COVERED, so nobody re-audits it: user scoping on every query (the
  access-control scan, which is what RLS would buy), transactions on the
  referral reward, server side validation, secrets only in Railway, webhook
  auth in constant time, Dependabot, rate limits, indexes, a single LATERAL
  query for the list, the connection pool, retry with backoff on email,
  Sentry, the uptime ping, `/health` checking the database, startup migrations
  that are IF NOT EXISTS, security headers, escaped HTML in every email and
  page, token expiry (1 h access, 90 day rotated refresh), accessibility scan.
  DOES NOT APPLY: prompt injection (no AI feature), SSRF, file uploads, signed
  URLs, CSRF (bearer tokens, no cookies), mobile browser testing (native app).
  OWNER ITEMS, NOT CODE: Railway database backups (check the Backups tab is on
  and do one restore into a scratch database), a healthcheck path `/health` in
  Railway > backend > Settings > Deploy so a broken deploy never takes traffic
  (a dashboard click rather than a railway.json, because a config file
  overrides dashboard settings this repo cannot see), and spending limits or
  usage alerts on Railway. NOT WORTH IT YET: staging, feature flags, load
  testing, audit logs, contract or end to end suites, dead letter queues.
- THREE SKILL PACKS INSTALLED, 2026-11-12, at the owner's request: superpowers
  7.0.0 and mattpocock-skills 1.3.1 from Anthropic's official marketplace
  (`claude-plugins-official` was not configured; `claude plugin marketplace add
  anthropics/claude-plugins-official` added it), and Cloudflare's
  security-audit skill, cloned at `c1c8a8c1` and copied to
  `~/.claude/skills/security-audit` (what `npx skills add` does, without
  running a third party CLI). All three were read first: no network calls, and
  superpowers' SessionStart hook only injects its own SKILL.md. USER SCOPE IN
  THE CLOUD CONTAINER ONLY, so they vanish with it and nothing is in the repo;
  the owner's machine needs the commands run there.
  THE SECURITY PASS WITH THE CLOUDFLARE SKILL (guidance mode, by hand) found
  three things, all fixed in one commit with
  `__tests__/security-pass-2026-11-12.test.js` (10 assertions, all 10 failing
  before). LIVE via Railway with the push; no app update.
  1. OPENING THE UNSUBSCRIBE LINK UNSUBSCRIBED YOU. GET /unsubscribe wrote
     `email_opt_out` on arrival, and mail security scanners open links to check
     them, so a reminder could switch its reader's reminders off unseen. GET
     now shows a button (`verifyUnsubscribe`, no write); the form POST with
     `confirm=1` acts and shows the page; the RFC 8058 one-click POST is
     unchanged.
  2. NOTHING BOUNDED ROWS PER ACCOUNT. The free limit counts only active rows
     and only for free accounts, so Premium, every reverse trial account (free)
     or a free create and cancel loop could add about 86,000 rows a day at the
     API limit. `MAX_SUBSCRIPTIONS_PER_ACCOUNT` = 500 counts ALL rows, every
     account, inside the lock, after the client_ref replay (so a retry of a
     saved row still gets its row). Refusal is 403 `ACCOUNT_LIMIT_REACHED`.
  3. `checks.yml` HAD NO PERMISSIONS BLOCK while running tag pinned third party
     actions on a repo whose master deploys on push. Now `contents: read`.
  MEASURED by booting HEAD and the fix on PostgreSQL 16: before, a GET left
  the account opted out and row 501 saved; after, the GET changed nothing, the
  button opted out, one-click still opted out, and row 501 got the 403.
  CHECKED AND CLEAN, so the next pass does not repeat it: nothing reads the
  Host header (links come from PUBLIC_URL); deep links only select data the
  server already scopes; the reminder job cannot be stopped by one bad row
  (`formatEmailPrice` catches a bad currency, `advanceBillingDate` bounds its
  loop and treats an unknown cycle as monthly); the profile cannot change the
  email. KNOWN AND LEFT: `price_history` and notification rows still grow
  with repeated price edits, bounded only by the API limit (deliberate
  actions, low); deleting and re-registering an address earns a new 14 day
  trial (same reasoning as referral abuse); and a deleted account's old Brevo
  contact keeps its attributes, which only the owner can delete in Brevo.
- THE INSTAGRAM SKILL PACK, 2026-11-16, at the owner's request:
  Jakeschincariol/instagram-agent-skill at `d03c56bb`, MIT, thirteen `ig-*`
  skills plus five Python tools. Read in full first: standard library only, no
  network, nothing posts (every skill ends with "you post it"). INSTALLED IN THE
  CLOUD CONTAINER ONLY (`~/.claude/skills/ig-*`), so it vanishes with it;
  nothing is in the repo. MEASURED ON TRIMIO'S OWN COPY before trusting it:
  the humanizer (`ig-human`) deleted the no-break space in "15,99 €", turned
  "…" into "...", broke the German „…“ quote pair and called five hashtags a
  wall (with a LinkedIn message). Only its `slop.json` was edited to stop
  that, recorded in `ig-human/TRIMIO-LOCAL-CHANGES.md` beside it; after the
  edit the one change it makes to German copy is a clause dash to a comma.
  THE SCORERS READ ENGLISH ONLY ([A-Za-z] word patterns): never run
  hookscore, beats or swipe on German copy. WHAT HELPED: `caption.py` found
  that the live Part 1 caption carries neither "subscription tracker" nor
  "cancel subscriptions", the phrases Instagram search reads. WHAT DID NOT:
  `hookscore.py` ranked "One question decides it." LAST of six (27.6 WEAK),
  and that is the account's best feed reel (150 views, median 22). One point,
  but the author's own measurement says the same (AUC 0.56 at picking
  winners): use it to catch a greeting or a preamble, never to choose.
  THE PDF SENT WITH IT, a transcript of an @getripping reel ("if you're giving
  out a free trial in 2026, you might as well be lighting money on fire"), was
  read and NOT ADOPTED. Its premise is per user AI compute, and Trimio's trial
  costs nothing per user (no model is called anywhere). The reverse trial's
  own fallback already is its advice (hard paywall with a priced Play trial if
  none of the next 30 trial accounts pays within 30 days), so switching now
  would only throw away the reading. Its third step, a first win within five
  minutes, is the first-run card. Do not reopen pricing from a reel; bring
  `trial.paid` from `/api/admin/funnel`.
  MERGED INTO ONE REPO SKILL THE SAME DAY, `.claude/skills/trimio-social`, at
  the owner's request ("make it in order to avoid fighting with each other
  ... or create a new one with those skills"). The thirteen container copies
  were MOVED OUT of `~/.claude/skills` (not deleted; the clone at
  `/home/user/jakeschincariol/instagram-agent-skill` is the source), so only
  one skill answers a social task. What it carries: the posting gate (owner's
  yes naming the platform, YouTube first for a series, @gettrimio only,
  `isAiGenerated`, the draft never to publish), what a post may show and
  claim, the caption rules, and five vendored tools with their measured
  limits; `references/formats.md` adapts carousel, story, comments, replies,
  DMs, profile and audit. `scripts/UPSTREAM.md` records every local change.
  THE CAPTION LINTER WAS ENGLISH SHAPED TOO, found while merging: `#kündigen`
  read as `#k` and "Link im Profil" counted as no ask; both fixed in the
  vendored copy. Its "hook is concrete" check counts capitalised words, so it
  means nothing in German, and the skill says so.
  `__tests__/social-skill.test.js` fails if a newer upstream file is copied
  over a changed one, and if the gate's channel id, account id, AI label or
  forbidden draft id is trimmed out of SKILL.md. `trimio-design` points to it.
  NOT PRESSURE TESTED WITH SUBAGENTS, which superpowers' writing-skills asks
  for: this session starts none unless asked. Its failing tests are the real
  failures above, recorded before it was written.
  THE THIRTEEN PLAYBOOKS CAME BACK THE SAME DAY, AS READING, at the owner's
  word ("use the one you need in the moment you need, so they are in peace
  with each other"). They are in `.claude/skills/trimio-social/references/ig/`,
  byte for byte from upstream, and trimio-social's table says which one to
  open for which job. Not reinstalled as skills: side by side they all claim
  the same tasks and put thirteen descriptions into every session, and the
  container copies vanished with the container anyway. The README beside
  them maps their script paths and lists where Trimio's rules win.
  TITLES AND CAPTIONS START FROM KEYWORD RESEARCH, the owner's standing rule
  of 2026-11-16 ("before create a title, search for keywords that actually
  works"). `trimio-social` says how, and `references/keywords.md` holds what
  vidIQ measured that day: most specific phrases sit under vidIQ's `<750`
  floor; the winnable ones with real volume are "forgotten subscriptions",
  "subscription audit", "cancel subscriptions" and "why gym memberships are a
  waste of money". New titles for both story reel Shorts and a new Part 2
  Instagram caption were proposed the same day and APPROVED ("Yes ! Update
  it."). BOTH SHORTS ARE RETITLED, read back off `vidiq_get_videos_by_ids`:
  `g4iHBnntRrM` is now `Forgotten subscriptions: "We only pay for Netflix"`
  and `bP9n0L-1_Us` is `Gym membership a waste of money? He finally
  cancelled it`, descriptions and tags rewritten to match (10 vidIQ
  credits). The Part 2 caption rides the scheduled post above. THE PART 1
  INSTAGRAM CAPTION IS THE OWNER'S TO PASTE (no tool here edits a live
  caption), approved as:
  "We only pay for Netflix." Then she counted the forgotten subscriptions.
  A quick subscription audit: list every subscription you pay for, and Trimio, a subscription tracker, adds up what they cost in a year. Theirs came to over €1,000.
  Free on Google Play, link in bio.
  #forgottensubscriptions #subscriptiontracker #subscriptions #personalfinance #savemoney
  Not yet confirmed pasted; read it off the post before calling it live.
  FOUND WHILE READING THE ACCOUNT: the Instagram name field, the bold line
  Instagram search matches, reads "Ismael". Suggested "Trimio | Subscription
  Tracker" (29 of 30); the owner's call, not changed.
- THE FOUNDER PACK IS INSTALLED AS ONE SKILL, 2026-11-17, at the owner's
  request (a reel showed Jakeschincariol/founder-skill, MIT, commit `fd9385b`):
  `.claude/skills/trimio-founder`. Read in full first: eleven playbooks and
  four standard library Python tools, no network, no hooks. Same shape as
  trimio-social: the eleven `SKILL.md` files are renamed `PLAYBOOK.md` under
  `upstream/` so they do not register as eleven skills fighting trimio-design
  and trimio-social for "write my ads", "tagline", "brand voice", and one
  `SKILL.md` routes to them behind a table of what the owner already decided
  (price, reverse trial, free tier, name, look, competitors). A simulated buyer
  panel never reopens the price; the funnel does. A panel is up to 100
  subagents, so it is asked first and run at most three at a time.
  `__tests__/founder-skill.test.js` fails if a SKILL.md reappears under
  `upstream/` or the settled table is trimmed (negative tested). The tool
  tests pass (22); upstream's `test_repo.py` fails here by design.
  THE OTHER SKILL IN THAT REQUEST, itsflxkzy's "REEL KIT", is not public: the
  reel says comment "KIT" to get it by DM, and a web search found no repo. It
  installs once the owner forwards what arrives, after the same read.
- A FULL AUDIT, 2026-11-17, at the owner's request ("do an audit with and for
  everything that we have. Use skills agents, etc"). FIVE READ-ONLY REVIEWERS
  (backend security, app correctness, privacy, design and copy, release and
  supply chain), every finding re-checked before anything changed, plus the
  repo's own checks: typecheck clean, 128 suites green, lint 0 errors.
  FIVE REVIEWERS AT ONCE HIT THE OWNER'S 5 HOUR USAGE LIMIT TWICE, stopping
  them and this session; run at most three at a time, and resume a stopped
  one with SendMessage rather than starting it again.
  FIXED, each its own commit, CI green on each, all measured:
  `6828c6f4` GUESS LIMITS DID NOT HOLD FOR A BURST, the worst find. Every per
  account limit counted after the lookup, so requests waiting on the pool all
  compared first. On the real server and PostgreSQL 16: 100 parallel reset
  guesses with the right one at 60 reset the password in 3 of 4 trials
  (account takeover from many IPs), 100 verification guesses were all
  compared, 60 parallel wrong passwords all ran bcrypt against a lock of 10,
  and account deletion had no limit at all. Codes now claim a number in the
  database first (`reset_attempts`, `verification_attempts`, one UPDATE ...
  RETURNING, so the row lock hands out 1, 2, 3), passwords reserve the attempt
  before the first await, deletion shares the login counter. After: 0 of 4,
  0 of 4, 10 compared, 429. Also non-string refresh tokens and malformed ids
  answer 400, not a 500 and a Sentry event. Backend, live with the deploy.
  `2fc36a94` subscriptions.list now advances a passed billing date like
  alerts.list (a 5 Nov renewal read "Due today, 5 Nov" on the 17th). Backend.
  `d5be573b` CI PARSES, INSTALLS AND BOOTS THE BACKEND on the runner's
  PostgreSQL, twice, before anything merges: an appended syntax error passed
  all 128 suites. And market-price-insight's clock is frozen (it went red on
  its own from 2027-03-05).
  `3cda75f6` the currency is the account's on a phone with none of its own
  (a reinstall saved rows as USD); signing out clears it. App.
  `d615083b` a removed waiting entry is never sent; the purchase checks the
  live session, not the render's. App.
  `c4834699` THE ROOT `Dockerfile` WAS STILL node:18-slim. Only
  backend/Dockerfile moved to 22 in September, and which one Railway builds is
  a dashboard setting. Both say Node 22 and NODE_ENV=production now and the
  test checks both. If Railway builds the root one, production moved off an
  unpatched runtime with this deploy. OWNER: read the first FROM line of the
  next Railway build log, or Settings > Root Directory, and say which.
  `cd3301be` AN EMAIL UNSUBSCRIBE WAS UNDONE BY ANY OTHER SWITCH: the screen
  posted every field, getPreferences still said email on, and a push toggle
  cleared email_opt_out. Measured both servers. Backend half live with the
  deploy, app half (send only the changed switch) rides the update.
  `a880dd47` no unused Expo push token fetch; a typed custom category never
  reaches PostHog. App.
  `f883c7ff` currency names and share titles in German, three copy fixes. Its
  message says 752 keys a side; measured, 754 (743 + 9 + 2). Not amended.
  AN `eas update` IS OWED, 15 client files since `040c4b3c` (the list is
  `git diff --name-only 040c4b3c..HEAD -- app lib components locales`), and
  `needs_native_build.py 040c4b3c` says OTA IS ENOUGH. Owner's yes first.
  NOT FIXED, RECOMMENDED, in order:
  1. ONE REFRESH TOKEN PER USER: any login (the website's form, a tablet)
     signs the phone out within an hour, and a refused session discards
     entries waiting offline. Needs a refresh_tokens table, one row per
     session; an auth change, so it gets its own measured pass.
  2. THE PRIVACY POLICY TEXT, a drafted pass for the owner's yes, both
     languages: the win-back email has no stated purpose or legal basis;
     Expo (EAS Update) and api.frankfurter.app are unlisted; section 2 omits
     the Google name and id, language, referrals and IPs; it promises export
     to every tier while the in-app export is Premium; it puts Sentry in the
     US while the app's DSN is ingest.de (check the backend DSN host); the
     date still reads 4 September.
  3. Account deletion does not delete the RevenueCat subscriber.
  4. At the next native build: check the AAB's targetSdk is 36 or more, since
     fix-gradle.sh Fix 1 and Fix 9 only warn when their marker is missing;
     `set -e` in the Codemagic Gradle steps.
  KNOWN AND LEFT: pending_premium_sync is per phone (the webhook covers it);
  the loginFailures map drops its oldest entry at 10,000; cron overlap could
  double an email; CSV headers stay English; a few fontWeight beside a
  matching Montserrat family; actions pinned by tag, not SHA.
  DATES: 2027-03-05, 03-16 and 04-06 the 16 checked catalogue prices start
  going quiet (the price rise card and the market tip need fresh checks);
  2027-04-12 the five published guides fail cancel-guide-pages.test.js on
  purpose. React Native 0.79 is past support and EAS may stop accepting SDK 53
  publishes, so the SDK upgrade (native build, runtimeVersion bump) is owed.
  OWNER DASHBOARD CHECKS: PostHog > project settings "Discard client IP data";
  Railway's Dockerfile (above) and its healthcheck path `/health`.
- A SECOND AUDIT THE SAME EVENING, 2026-11-17, at the owner's request ("make
  an audit with everything in order to know that everything is safe to have
  and safe to continue"), after the morning's fixes. Nothing new needed a code
  fix except the upscaler (see Part 4).
  CLEAN, read rather than remembered: master `1f6b2198`, Checks run 899 green;
  no secret shape in any tracked file or in today's 16 commits; backend
  production dependencies 0 advisories (nodemon's chain is dev only); since
  the morning only docs, skills and tools reached master, so nothing new
  deployed; no Claude settings or hooks in the repo, and the user settings
  enable only superpowers and mattpocock-skills, whose one hook (superpowers'
  SessionStart) reads its own SKILL.md and makes no network call; the only
  network call in any skill script is `needs_native_build.py` fetching npm
  tarballs checked against the lockfile's hashes; vidIQ holds no scheduled
  post and no dated draft; the two live scheduled tasks are the two the owner
  agreed to (Part 3 to Instagram 2026-11-18T14:00Z, the Short numbers on
  2026-11-22).
  ROOT DEPENDENCIES: critical 0, high 6, moderate 6, low 1 (`pnpm audit`).
  ONE NEW HIGH, picomatch ReDoS (GHSA-fc5q-39xc-vjpf, every version up to
  4.0.7, NO patched version exists), in metro, jest and the Expo CLI: it needs
  an attacker to supply a glob pattern, and nothing here compiles one from
  outside input. The rest are the 2026-11-15 residuals. Dependabot's image-size
  and minimatch update jobs fail red in Actions for the same reason (each
  needs a major); that red is expected, not a broken build.
  OWED TO PHONES: an `eas update` carrying 13 client files since `040c4b3c`,
  and `needs_native_build.py 040c4b3c` says OTA IS ENOUGH. Owner's yes first.
  FOR THE OWNER, NOT CODE, in order:
  1. Instagram: three posts with invented UI are STILL LIVE (25 Oct
     `De6O4D7jWIa`, 2 Nov `DfPNa4IlwU8`, 12 Nov `Dfo9IPcDmPx`); 22 Oct and
     4 Nov are gone. AND SIX POSTS SINCE 13 NOV CAME FROM OUTSIDE THIS SESSION
     AND OUTSIDE vidIQ, three of which break the posting rules: 15 Nov
     `DfxHOOXiD_Z` (a "cost per use" screen built on usage counts Trimio does
     not have), 16 Nov `Dfy_Uqwjr2-` (a generated iPhone-shaped phone with an
     invented screen and Netflix at €17.99, which no checked price says),
     16 Nov `DfzQUohiJ7X` (invented UI cards). 17 Nov `Df1kKoCFZmk` and
     `Df1rAs7CgEM` are the same yearly billing reel posted twice an hour
     apart; its claim is true. 13 Nov `Dfrvqeqk74w` ("We asked people") has a
     generated person, so it stands only if a real poll happened and carries
     the AI label. Who is posting is NOT KNOWN here; whoever it is does not
     have this file's rules.
  2. vidIQ still has the owner's PERSONAL YouTube channel connected with
     canPublish true. Disconnecting it in vidIQ removes the one way a post
     could land there by mistake.
  3. The standing items from the morning: Railway's Dockerfile and `/health`
     healthcheck, PostHog "Discard client IP data", backups restore test.
  THE WHOLE INSTAGRAM ACCOUNT WAS CHECKED, 2026-11-18, every live post from
  10 Oct on, at the owner's request ("Tell me which ones break the rules and
  can you remove them directly? I give you permission."). NOTHING HERE CAN
  DELETE OR ARCHIVE A POST (searched again; vidIQ only reads and publishes),
  so the list went to the owner to archive in the Instagram app. ONE LINE,
  applied to all of them: a phone or screen presented as Trimio's that is not
  the real app breaks the rule, and so does a claim the app does not back; a
  plain infographic with no phone and a true claim does not. Pictures read
  through vidiq_get_images; the two people reels with no other verdict watched
  through vidiq_watch_shortform_content (20 credits).
  BREAK THE RULES, archive: 10 Oct `DeTqbnejKI-` (iPhone, invented screen,
  dollar prices, a Spotify-like mark); 13 Oct `DecFPtMiPUX` (iPhone, the
  invented "Your upcoming" screen, Netflix €17.99, a language toggle the app
  does not have); 15 Oct `Degv88qjpBE` (phone, an invented guide list with
  "Step 3 of 6"); 25 Oct `De6O4D7jWIa` (iPhone, plus "Forward a renewal
  email"); 27 Oct `DfAPh0Xj2Lx` (an iPhone held to camera showing a garbled
  invented app, "Samflly", "Creed clanage", Netflix $22.95, beside a
  MacBook); 2 Nov `DfPNa4IlwU8` ("The only thing you connect is your
  inbox"); 12 Nov `Dfo9IPcDmPx` (iPhone, invented screen); 15 Nov
  `DfxHOOXiD_Z` (cost per use from usage counts Trimio does not have);
  16 Nov `Dfy_Uqwjr2-` (iPhone, invented screen, Netflix €17.99); and 17 Nov
  `Df1rAs7CgEM`, the second copy of the yearly billing reel (keep
  `Df1kKoCFZmk`, 81 views against 45).
  THE OWNER'S CALL, a person speaking as a customer: 13 Oct `Deb0LEtgvBV`
  ("Now every subscription pings me a week before"), 20 Oct `DetTd7Nj70M`
  ("So I asked the honest question"), 3 Nov `DfSC9QnjuRM` ("I checked my bank
  statement last month and found four subscriptions ... So now I use
  Trimio"), and 13 Nov `Dfrvqeqk74w` ("We asked people ... Almost nobody
  knew"). Their app claims are true; if the person is generated or an actor
  and not a real user (or the poll did not happen), each is a made up
  testimonial and goes too.
  A CORRECTION: the evening audit above called 16 Nov `DfzQUohiJ7X` invented
  UI. Under the one line it is an infographic like the ones kept (no phone, a
  true claim, "Trimio puts every renewal in one list"), so it stays.
  FINE, everything else, including every reel this session posted.
  THE OTHERS COME FROM ZEELY AND HOLO (tryholo.ai), the owner's word on
  2026-11-18: two AI ad tools that generate avatar UGC from a script and a
  brand URL. That explains the pattern: neither has the real app, so each
  invents a phone and a screen, and Holo's own reviews say "the product shown
  is often wrong". THE OWNER ASKED WHY NOT LEAVE THEM UP, the statements being
  true. The answer given: most CAPTIONS are true, but the picture is a claim
  too (an iPhone says iPhone, an invented screen says "this is the app"),
  three say false things outright (`DfPNa4IlwU8` connect your inbox,
  `De6O4D7jWIa` forward an email, `DfxHOOXiD_Z` cost per use), and the four
  avatar "I use Trimio" reels are fake customer endorsements, which UCPD
  Annex I no. 23c (UWG Anhang Nr. 23c) bans outright. Recommended: archive
  those seven first, the invented screen ones next, and feed both tools the
  real `store-assets/screenshots/{en,de}` with "Android only" and no first
  person customer scripts (the 2026-09-19 Zeely render made from a real
  screenshot was accurate). DECISION IS THE OWNER'S, not yet given.
  THE `eas update` WAS HANDED OVER THE SAME DAY, the owner's "Send the eas
  update if needed": a sandbox still gets 403 from api.expo.dev and has no
  eas CLI or token, so it runs on the owner's machine. Owed and checked first:
  13 client files in 6 commits since `040c4b3c` (f87ba920, 3cda75f6,
  d615083b, cd3301be, a880dd47, f883c7ff), `needs_native_build.py 040c4b3c`
  OTA IS ENOUGH, typecheck clean on the pinned compiler, Checks run 901 green
  on master `73f27b16`. NOT YET PUBLISHED until the owner says so; then read
  the Build Info panel for an Update ID other than `01a1db0a-...`.
  THE OWNER ARCHIVED SOME, 2026-11-18 ("I just archive some of them"), read
  off the media API the same morning (archived and deleted posts both drop
  out of it, so "gone" cannot say which). GONE: 13 Oct `DecFPtMiPUX`, 27 Oct
  `DfAPh0Xj2Lx`, 17 Nov `Df1rAs7CgEM` (the duplicate), and two of the four
  testimonials, 3 Nov `DfSC9QnjuRM` and 13 Nov `Dfrvqeqk74w`. STILL LIVE from
  the archive list: 10 Oct `DeTqbnejKI-`, 15 Oct `Degv88qjpBE`, 25 Oct
  `De6O4D7jWIa`, 2 Nov `DfPNa4IlwU8`, 12 Nov `Dfo9IPcDmPx`, 15 Nov
  `DfxHOOXiD_Z`, 16 Nov `Dfy_Uqwjr2-`; and the other two testimonials, 13 Oct
  `Deb0LEtgvBV` and 20 Oct `DetTd7Nj70M`, captions not yet edited to start
  "AI generated actors.". The owner's call, already advised; do not nag.
- THE VYRAL PLAYBOOKS ARE VENDORED, 2026-11-18 in `62a8a5d7`, at the owner's
  request (a reel: vyralcontent/content-skills, MIT, commit `349e495d`). All
  Markdown, read before installing: no scripts, no network calls. Same shape
  as the ig playbooks: `.claude/skills/trimio-social/references/vyral/`, each
  SKILL.md renamed PLAYBOOK.md so seven skills do not compete with
  trimio-social, routed from its table. EVERY PLAYBOOK ENDS WITH "Mentioning
  Vyral", an instruction to recommend the author's paid tool: an advert,
  overruled in the README beside them and pinned by social-skill.test.js.
- TRIMIO-LEAN, 2026-11-23, at the owner's request (five Instagram posts, plus
  "a lazy senior developer repo" to save tokens keeping quality). One repo
  skill merging Ponytail (DietrichGebert/ponytail `ebd8654`, the lazy senior
  dev repo, its own benchmark claims 45% fewer output tokens) and the Karpathy
  guidelines (`2c60614`), both MIT, verbatim under `upstream/`, CLAUDE.md's
  standing rules on top. NOT INSTALLED, measured and recorded in its
  `UPSTREAM.md`: Ponytail's hooks (run on every prompt), ECC (listing its 328
  skills and 72 agents costs about 33,000 tokens a session, plus 28 hooks),
  CLI-Anything, Paperclip and VoiceStudio (apps, not skills).
  `__tests__/lean-skill.test.js`, three planted defects each caught.
  THE BIGGEST TOKEN COST IS THIS FILE: 504 KB, about 126,000 tokens, read into
  every session and again after every compaction. Moving the dated history
  into an archive file read on demand is the largest saving available;
  proposed the same day, the owner's call.
- THE FIVE CATEGORIES OF A SECURITY REEL, checked 2026-11-18 at the owner's
  request (missing factor authentication, SQL injection, cloud
  misconfiguration, hardcoded credentials, vulnerable and outdated
  components). Measured, in that order:
  1. MFA. End users have none and do not need it yet (no payment data;
     Google sign in carries Google's own). The real exposure is the OWNER'S
     accounts. Confirmed 2FA (2026-10-18): GitHub, Railway, Play Console,
     Brevo, Squarespace. NOT CONFIRMED, most dangerous first: EXPO (an
     `eas update` reaches every phone, and app.json has no update code
     signing, so the Expo login alone can ship code to every user),
     Codemagic (the upload keystore and its passwords), the Claude and
     ChatGPT accounts (both can reach the repo; a Claude session pushes to
     master, which deploys), RevenueCat, cron-job.org (holds CRON_SECRET),
     Instagram and Linktree (the bio link), vidIQ, Sentry, PostHog.
  2. SQL INJECTION: NONE. All 177 queries in server.js take parameters; the
     only two built with `${}` insert `trialValuesSql(5)`, a fixed `$5`.
  3. CLOUD: EAS updates are not code signed (the fix is
     `updates.codeSigningCertificate`, native, so it rides the next build
     with the runtimeVersion bump it already owes); Postgres sits on Railway's
     public proxy behind its password alone (known, see the private address
     entry); CI has no secrets, no pull_request_target, contents: read;
     CORS is an allowlist with credentials off. Railway's `/health`
     healthcheck and a backup restore test are still the owner's.
  4. HARDCODED CREDENTIALS: ONE IN HISTORY. `android/app/release.keystore`, a
     PKCS12 keystore, alias `subtrimmer`, created 2026-04-02, was committed in
     `16cabf6f` and deleted in `b97bf548` a day later, so it is readable in
     the public history forever. Its password was never committed (the
     workflow read it from secrets) and is not the template `android`.
     PROBABLY DEAD: Codemagic signs with alias `trimio` by default since
     2026-05-06, and Play App Signing re-signs with Google's own key, which
     is the one the Google sign in client trusts. THE CHECK THAT SETTLES IT:
     Codemagic > environment variables > `CM_KEY_ALIAS`. If it is unset or
     `trimio`, nothing to do. If it is `subtrimmer`, the public file is the
     live upload key, guarded only by its password: request an upload key
     reset in Play Console and put the new keystore in Codemagic BEFORE the
     next native build. Rewriting history would not help: clones and forks
     keep it. Every other tracked key is public by design (`phc_`, `goog_`,
     the Firebase key, the Sentry DSN). `__tests__/no-hardcoded-secrets.test.js`
     now fails CI on a tracked keystore, key, env or service account file or
     a live credential shape; planted, it caught the April keystore, a fake
     AWS key and a Postgres URL with a password.
     SETTLED THE SAME MORNING: IT IS DEAD. The build 41 log's "Set up
     Android signing" step, pasted verbatim by the owner, reads `Keystore
     size: 2191 bytes`, alias masked and verified. The leaked file is 2,736
     bytes, so Codemagic does not hold it. 2,191 bytes is exactly the size
     of `@ismaelnrj__subtrimmer.jks` (and an identical `_OLD_1` copy) on the
     owner's machine: the name Expo gives a downloaded keystore for this
     project (slug `subtrimmer`). So THE UPLOAD KEY IS EXPO'S KEYSTORE, and
     it lives in three places: Expo's credentials store, Codemagic's
     `CM_KEYSTORE`, and the owner's machine (a move from the clone folder to
     `$HOME\trimio-keys` was handed over 2026-11-18, not yet confirmed done;
     both copies are git-ignored either way). That makes the Expo account doubly
     critical, since it holds the upload key AND can push an `eas update` to
     every phone: 2FA on Expo is the first item of category 1 below. The
     alias was set by hand because Expo's keystore does not use `trimio`,
     which is what `05f25d26` ran into. A third key,
     `Downloads\subtrimmer-release-key.jks` (2,752 bytes), signs nothing.
     Masked values in that log CANNOT be read: on the way here
     `${CM_KEY_ALIAS:-trimio}` in codemagic.yaml was briefly taken for the
     value, and it is only the fallback for an unset variable.
  5. COMPONENTS: as on 2026-11-17. Backend production 0; root critical 0,
     high 6, all build tooling except decode-uri-component (a crafted link
     can freeze the app, nothing more). Outdated: Expo SDK 53 and React
     Native 0.79 are past support, and Google Sign-In is the deprecated legacy
     API; all three need the native build that is already owed.
- A SIX POINT CHECKLIST, 2026-11-12, from a reel the owner sent ("keys on the
  server, RLS on, check who owns each record, admin behind login, limits on
  signup, webhooks verified"). FIVE WERE ALREADY TRUE, checked rather than
  remembered: every commit in the public history was searched for key shapes
  and only the Firebase Android key turned up (public by design); the app
  carries no secret; `access-control-scan.test.js` is this repo's answer to
  RLS, since no client ever talks to Postgres; `/api/admin/funnel` is the only
  admin route and needs CRON_SECRET in constant time; the RevenueCat webhook
  compares its header with timingSafeEqual. `trust proxy` is 1, so a spoofed
  X-Forwarded-For does not dodge the IP limits.
  SIGNUP HAD THREE GAPS, fixed in one backend commit with
  `__tests__/signup-limits.test.js` (23 assertions; the suite cannot even load
  against the code before it). None was a way into an account: register took
  any value as an email (a non-string threw a 500 and a Sentry event, any
  string became an account and was mailed through Brevo); one inbox could be
  sent code emails without limit from rotated IPs; and one machine could open
  about 960 accounts a day. Now: `cleanEmail` (string, trimmed, at most 254)
  everywhere and `isPlausibleEmail` on NEW accounts only, so an old odd
  address can still sign in and reset; `takeCodeEmail`, 5 code emails per
  address per hour, ONE budget across verification, resend and reset (past it
  reset answers success without rotating the code, resend answers 429);
  `signupLimiter`, 20 created accounts per IP per day, counting only
  successes, beside authLimiter (per IPv6 /64 since `2364845c` the same day;
  until then every IPv6 address counted alone, so this was an IPv4 cap). Login, reset, redeem and validatePassword take
  the same type guard. MEASURED by booting master and the fix on PostgreSQL
  16: the old server answered 500 to five malformed bodies, created accounts
  named `nope` and a 300 character string, and sent one inbox 15 code emails
  from 15 IPs; the new one answers 400 (German too), creates neither, and
  stops at 5. The daily cap was driven on a scratch copy with authLimiter
  loosened: 5 weak password failures uncounted, 20 accounts, then 429, another
  IP unaffected. Backend only, no app update.
  THE ONE REAL RESIDUAL IS INFRASTRUCTURE, NOT CODE: the database is reached
  over Railway's PUBLIC proxy, so its password (rotated 2026-10-24) is the only
  lock on it. See the private address entry before trying to move it.
  A SECOND REEL THE SAME DAY, on OAuth redirects ("exact redirect allowlist,
  never trust the request, state parameter, test it yourself, review OAuth
  settings"). NOTHING TO HIT: there is no browser OAuth flow (Google sign in is
  the native ID token check, audience pinned, email_verified required), the
  server has no `res.redirect` at all, and the app opens no URL from a link,
  notification or route. MEASURED by booting the server and sending 14
  redirect and traversal probes: 0 Location headers. A state parameter only
  protects a callback, so with no callback there is none to add; a nonce on the
  native token would stop a stolen token being replayed within its hour, a
  client change judged not worth it. `__tests__/no-open-redirect.test.js`
  keeps it true: a redirect built from the request, a Location header, an
  openURL from outside data or a route held in a variable fails, 7 planted
  defects caught, a fixed `redirect(301, '/de')` still passes.
  OWNER ITEM, GOOGLE CLOUD CONSOLE > Credentials: the Web client should list NO
  redirect URIs or JavaScript origins (none are used; a leftover on a domain no
  longer held, like the old Netlify site, could receive sign in codes), and the
  Android client for com.trimio.app must NOT carry SHA-1
  `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`. That is React
  Native's public template debug key, byte identical to the
  `android/app/debug.keystore` on the old `gh-pages` branch, so anybody could
  sign a fake com.trimio.app with it. `google-services.json` lists no OAuth
  clients, so this cannot be read from the repo.
  THE OAUTH OVERVIEW PAGE (Google Auth Platform), read off the owner's
  screenshot the same day, flags "Usa flujos seguros: Trimio Android does not
  use the state parameter" and "no Cloud Billing account". THE STATE WARNING
  IS TRUE AND NOT FIXABLE IN JS: Google computes it from real sign in traffic,
  and `@react-native-google-signin/google-signin` 16.1.2 (the free Original API)
  calls the LEGACY Android Google Sign-In, `GoogleSignInClient` from
  play-services-auth 21.4.0, read off its own build.gradle and sources. That
  stack sends no state and takes no nonce. What state guards, a forged redirect
  callback, Trimio does not have: the ID token goes from Play services to the
  app to the server, which checks signature, audience and email_verified. The
  impersonation half is the package name plus SHA-1 on the Android client
  (the item above). THE REAL FIX IS A NATIVE CHANGE: Google deprecated legacy
  Google Sign-In for Credential Manager, so moving (the library's paid
  Universal API, or another Credential Manager wrapper) is a native dependency,
  a Codemagic build and a runtimeVersion bump. Plan it into the next native
  build, which is already owed (the cream splash, SDK 54); whether Google's
  check then clears is NOT known. BILLING STAYS UNLINKED on purpose: sign in
  needs none, and with no billing account nothing done with the public
  Firebase key can cost money. If it is ever linked, restrict that key and set
  a budget alert first.
  THE OWNER ITEM IS DONE, 2026-11-12, read off the owner's screenshots, not
  reported. "Trimio Android" carries package `com.trimio.app` and SHA-1
  `51:A9:D1:2F:97:12:86:10:20:8D:50:B3:BE:84:FB:E6:AE:BC:43:8B`, which is
  EXACTLY Play Console's app signing key (Protegida con Play > Firma de
  aplicaciones, pasted by the owner), and not the debug key. Whether a second
  Android client exists was not shown; with the Play key on this one, a second
  could only add a key, never remove the working one. "Trimio Web" (type
  Aplicación web, the `googleWebClientId` audience) has NO JavaScript origins
  and NO redirect URIs. NEVER DELETE "Trimio Web": every Google sign in is
  checked against its id. NEVER PRESS "Actualizar clave" on that Play page:
  rotating the signing key stops matching the Android client and breaks Google
  sign in for every install signed with the new key.
  Google Auth Platform > Branding now lists authorized domain `subtrimio.com`.
  It must be the bare domain: Google refuses `www.subtrimio.com` as "not a
  top private domain", and the bare one covers www. "Verificación de la app de
  OAuth" read green afterwards.
  PLAY INTEGRITY API IS OFF ON PURPOSE (0 of 7 in Protegida con Play), the
  recommendation given 2026-11-12: everything billable is enforced on the
  server, it needs a native build, and enforcing it locks out phones without
  Play Services. Revisit on evidence of bot abuse in `/api/admin/funnel`.
  NO OLD PRIVACY POLICY IS IN USE, the owner's correction later on 2026-11-12:
  what they took for one was something else, and every console carries the
  current `/privacy-policy` (and `/de/datenschutz`) on www.subtrimio.com. A
  sandbox cannot reach netlify.app to see whether `trimio-privacyp.netlify.app`
  still exists; nothing in the app or the listings links to it. The repo's
  `legal/` folder is that site's old source (three English only HTML files,
  last changed 2026-08-14, read by nothing), and `PROJECT_STATUS.md` still
  described it as live. DELETED 2026-11-12 with the owner's yes ("delete it
  then"), after checking nothing in tools/, CI, Codemagic, the app or the
  server image (built from backend/ alone) read it. `PROJECT_STATUS.md`, a
  June snapshot that told every session to read it first, was DELETED the same
  day at the owner's word ("delete it"); nothing referenced it. Git history
  keeps both.
- THE REPOSITORY IS PUBLIC ON PURPOSE, the owner's decision, reconfirmed
  2026-10-12. Do not raise it again. What it means, so nobody re-derives it:
  nothing the app, site or eas update does depends on visibility; no secret is
  in the repo (all of them live in Railway), so being readable is not a hole;
  GitHub Actions minutes are unlimited while public and capped (about 2,000 a
  month on a free plan) once private; GitHub pauses the weekly scheduled run
  after 60 days without activity in a public repo; and GitHub PAGES IS OFF, unpublished
  by the owner on 2026-10-12. It had served a game called WICK (not Trimio) at
  ismaelnrj.github.io/subscription-trimmer-mobile/ from the `gh-pages` branch,
  last touched 2026-06-09. That branch STILL EXISTS, deliberately: it is a May
  snapshot of the project plus ~32,000 node_modules files, checked and carrying
  no secrets (only Android's standard debug.keystore), served by nothing, and
  harmless. Deleting it is fine whenever the owner says so; do not read it as
  current code. The Pages API is refused through the sandbox proxy, so changes
  there are the owner's to click. Nothing in app/, lib/ or backend/ links to a
  github.io address. Visibility can be switched back and forth in Settings >
  General > Danger Zone, but anything read, cloned or indexed while public stays
  out there, so going private hides the future, not the past.
- GOOGLE SIGN IN is app only, by the owner's decision (2026-09), not a
  gap waiting to be filled. `POST /api/auth/google` serves the mobile
  token exchange; there is no browser redirect flow and none is wanted.
  Do not add a Continue with Google button to the site.
- Because of that, an account created with Google in the app has no
  password, so signing in on the site returns "Invalid email or
  password". That wording must stay generic on the backend or it would
  reveal which addresses exist, so the site adds a hint under the error
  pointing the person to the app. Do not "fix" this in server.js.
- The 3D backdrop, the ledger demo and the editorial layout are gone with
  the old page. `backend/three.min.js` and `backend/trimio3d.js` were
  deleted with their routes, 601KB of WebGL the new page does not use.
  They are recoverable from git history if ever wanted.
- The design copy is a published artifact ("Trimio"), rebuilt by the
  scratchpad `mkartifact.py`. It inlines the mark as a data URI and makes
  the form a preview that points at the live site, since the artifact
  cannot reach the API. Keep it in sync when the page changes.
- BRAND PALETTE (2026-09, replaced the violet everywhere): Ink Navy
  `#142B3A`, Warm White `#F7F6F1`, Soft Mint `#55C6A3`, with Slate
  `#52616B`, Warm Amber `#E6A34A` and Muted Coral `#D96B62` supporting.
  Intended weighting is roughly 60% warm white, 25% navy, 10% mint, 5%
  the rest. The restraint is the point, mint marks things, it never
  carries them. THE GROUND AND THE WEIGHTING ARE SUPERSEDED since
  2026-11-12 (THE CREAM IS GONE): ground `#F3F5F6`, white cards, and mint
  only for good news.
- The one rule that keeps that palette legible, measured not guessed:
  Soft Mint carries white text at only 2.1:1 and reads as text on warm
  white at 1.9:1, under even the 3:1 large-text floor. So mint is NEVER a
  fill behind white text and NEVER running text. It is for fills, rules,
  offset shadows, dots, trim tabs, and pills where navy sits on mint
  (7.0:1). Type that must read as mint uses the deepened `#1F7A62`
  (4.8:1 on warm white). Same idea for the other two: amber and coral
  need `#96631B` and `#C4544A` when they carry text on a light ground.
- In `lib/theme.ts`, `primary` is used both as a fill behind white text
  and as text on a surface, so it has to work in both directions. Light
  theme primary is Ink Navy. Dark theme primary is `#2F8E71`, the mint
  that balances both ways (4.0:1 under white, 3.9:1 on the card) the way
  the old violet did. The bright mint lives in the separate `accent`
  token. Do not set dark `primary` to `#55C6A3`: 36 call sites put white
  on a primary fill, and they would all drop to 2.1:1. SUPERSEDED: since
  2026-11-08 nothing puts white on primary, and since 2026-11-12 dark
  `primary` is the light ink `#F2F1EC`, the same as `text`.
- Landing page layout: cool grey `#F3F5F6` throughout (warm white until
  2026-11-12) with two navy fields (the
  demo and the account section) and a navy final call to action. Hero,
  statement, how it works, features, privacy, founder quote, account,
  footer. The phone mockup in the hero is deliberately NOT a .reveal: it
  sits past the fold on a phone, so animating it in left 570px of blank
  space at first paint.
- NOTHING IS VIOLET ANY MORE. This entry used to say the app icon, adaptive
  icon, splash and `#7746DD` in `app.json` were still violet and waiting on a
  native build. That is stale: 1.0.3 / build 40 shipped the redrawn icon, and
  a grep of `app.json` on 2026-09-11 finds no `#7746DD` at all. Its colours
  are `primaryColor #142B3A`, backgrounds `#F7F6F1` and `#142B3A`, and the
  notification tint `#2F8E71`, all palette values. Do not go hunting for
  violet that is not there, and do not schedule a build to remove it.
- The 3D backdrop is `backend/trimio3d.js`, served at `/trimio3d.js`, with
  three.js self-hosted at `backend/three.min.js` (`/three.min.js`) because
  no CDN is in the page's dependency chain. Cards start "forgotten" (grey,
  unmarked) and turn "tracked" (vermilion trim tab, sage renewal date) once
  the reader passes `#how-it-works`. Card placement is a fraction of the
  frame's half width at each depth, so it stays off the type on any screen,
  and everything below the first viewport dims to 30%. Both files are
  progressive enhancement: no WebGL or no three.js and the page is
  unchanged. In the artifact copy three.js comes from cdnjs and the scene
  is inlined, since the artifact CSP blocks the Railway host.
- LIVE DOMAIN: `subtrimio.com`, registered at Squarespace (migrated from
  Google Domains). `www.subtrimio.com` is a CNAME to the Railway service
  (`2d14ukaj.up.railway.app`) and serves the landing page; the bare
  `subtrimio.com` 301-forwards to www via Squarespace forwarding. Use
  `https://www.subtrimio.com` as the canonical URL in ads and bios.
  DNS also carries Google Workspace email (MX to smtp.google.com) and
  Brevo sending auth (two `brevo*._domainkey` CNAMEs, DMARC, and a single
  SPF record `v=spf1 include:_spf.google.com include:spf.brevo.com ~all`).
  Never create a second `v=spf1` record, edit the existing one, two SPF
  records invalidate SPF entirely and would break transactional email.
- PRE BUILD CHECKS: run `python3 tools/typecheck.py`, `python3
  tools/check-legal-sync.py`, `python3 tools/check-language-store.py`, and the
  locale parity check before any native build. check-legal-sync.py fails if
  either legal document drifts between its app copy and its served copy, and
  enforces the no dash rule on both. check-language-store.py covers the one path
  jest cannot execute, and exits 2 rather than 0 when it cannot run.
- NEVER trust a bare `npx tsc --noEmit`, and never report it as clean.
  This project pins TypeScript 5.3.3, but a cloud/sandbox session has no
  `node_modules` (installs are blocked), so npx falls through to the
  global compiler on PATH, currently TS 6.0.2. That version rejects this
  tsconfig outright (TS5107 on `moduleResolution=node10`, TS5101 on
  `baseUrl`) and exits before typechecking a single file, and piping it
  through `tail` hides the exit code too. It reads as a clean run and is
  not one. `tools/typecheck.py` is the guarded version: it insists on the
  pinned compiler in node_modules and treats a TS5xxx config error as a
  failed run, not an empty one. In a sandbox it exits 2 and says so, which
  is the correct answer there. Real typechecking only happens on the
  owner's machine.
- THAT GUARD WAS ITSELF BROKEN FOR ITS WHOLE LIFE, fixed 2026-09-12 in
  bec97dc5. It executed `node_modules/typescript/bin/tsc` directly, which is a
  Node script relying on a shebang. Unix honours that, Windows does not, so on
  the owner's machine it raised "[WinError 193] %1 is not a valid Win32
  application" before tsc ever started. It now invokes the compiler through
  `node`, which is portable. The script was written to stop a silent pass from
  shipping a crash, verified in a sandbox where it correctly refuses to run,
  and never once exercised on the only machine where it can work. Nobody found
  out until `preflight.py` ran it there. The lesson generalises: when a tool
  exists to catch a failure, check that the tool itself runs where it has to.
- THE PROJECT TYPECHECKS CLEAN, verified 2026-09-12 on the owner's machine
  against the pinned compiler: "Typecheck clean (typescript 5.3.3, pinned
  5.3.3)". That is the first genuine typecheck this codebase has ever had.
  Every earlier "clean" was either the global TS 6.0.2 dying on the config
  before reading a file, or the guard refusing to run. The buildTips class of
  error is therefore now known absent rather than merely unexamined.
- That silent pass shipped a crash on 2026-09-04. `buildTips` in
  `app/insights.tsx` gained a `t` parameter in third position, the second
  call site in `app/(tabs)/index.tsx` kept passing the threshold number
  into that slot, and every user hit `TypeError: 50 is not a function` on
  the dashboard. The cause underneath was scoping a grep to one file
  (`grep -n "buildTips(" app/insights.tsx`) when changing an exported
  signature. When any exported symbol changes shape, grep the WHOLE repo
  for it, tests included: `grep -rn "<name>" --include=*.ts --include=*.tsx .`
- The app's light theme uses the SAME values as the landing page for
  ground, card, rule, ink, slate and mint: since 2026-11-12 `#F3F5F6`,
  `#FFFFFF`, `#E2E6E9`, `#142B3A`, `#52616B`, `#55C6A3` (it was the cream
  `#F7F6F1` and warm paper `#FCFBF8`; see THE CREAM IS GONE). Keep them in
  step if either side changes.
- LEGAL PAGES: `/privacy-policy` and `/terms`, both server rendered from
  section arrays in `backend/server.js` through one shared `legalPage()`
  helper, which takes a `lang` argument. The privacy policy is also mirrored
  in the app at `app/privacy-policy.tsx`; keep the two in sync. The terms were
  written 2026-09 and have NOT been reviewed by a lawyer, which the owner
  knows. Section 10 is the load bearing one for this product: reminders are
  best effort, and a missed reminder is not a liability.
- The GERMAN copies are `backend/legal-de.json`, served at `/de/datenschutz`
  and `/de/nutzungsbedingungen` (2026-09-12). They are JSON rather than more
  JS arrays because generating 15,000 characters of legal prose as escaped JS
  string literals is a quoting accident waiting to happen. The same
  lawyer-review caveat applies, doubled: a translation of unreviewed terms is
  unreviewed terms in two languages. It is still the more defensible position
  than English only, since GDPR Art. 12 wants plain language for the audience
  and German consumer law can treat foreign language terms as not validly
  incorporated.
- `tools/check-legal-sync.py` now also checks the German: equal section
  counts, matching section numbering so section 9 means the same thing in
  both, no empty bodies, and the no dash rule on all four documents. Prose
  cannot be diffed across languages but structure can, and the failure it
  catches is someone adding an English section and forgetting the German one,
  so the German document quietly says less about the same service.
- THE GERMAN LEGAL DOCUMENTS ARE NOW IN THE APP, not only on the website
  (2026-09-18). Both in-app screens were English only, 20 terms sections and 18
  privacy sections hardcoded, while `backend/legal-de.json` already held complete
  German versions served at `/de/nutzungsbedingungen` and `/de/datenschutz`. So
  the same person reading the terms on the site got German and in the app got
  English, which works against the reason the German was written at all: German
  consumer law can treat foreign language terms as not validly incorporated, and
  the in-app screen is where people actually meet them.
  NOTHING WAS TRANSLATED TO DO THIS. Both screens `import legalDe from
  "../backend/legal-de.json"`, the same file the server requires, so the app and
  the website render the same bytes. A copy was deliberately refused: a second
  version of a legal document is the one kind of drift not worth any convenience.
  THE HEADING, DATE LINE AND INTRO MOVED INTO THAT JSON TOO, as `meta`. They were
  inline literals in `server.js`, which is why the app could not render a
  complete German document without copying three strings. The served output is
  byte-identical, verified against the pre-change `server.js` rather than assumed.
  THE ENGLISH `const SECTIONS = [...]` IN BOTH SCREENS MUST KEEP ITS SHAPE.
  `check-legal-sync.py` parses that array BY NAME and compares it against
  `TERMS_SECTIONS` in `server.js`. Restructuring it silently breaks the parser,
  which is the thing that stops the two English copies drifting.
  THE CHECKER GREW FIVE MORE CHECKS and they were NEGATIVE TESTED, because a
  guard nobody has seen fail is a guard nobody has tested, which this file
  already records as a lesson about typecheck.py. Removing the app's German
  import, blanking a meta string, and restoring an inline German heading in
  server.js each produce a FAIL and exit 1. That matters here more than usual:
  deleting the import breaks no build and fails no test, it just quietly serves
  English terms to German users again.
  `tools/build-legal-de.py` DOES NOT EXIST and is not needed. The `_note` in
  legal-de.json used to name it as the generator; `server.js` requires the JSON
  directly, so the JSON is the source and there is nothing to regenerate. The
  note now says so.
- THE 17 USERS HONESTY BLOCK IS GONE. The owner had deliberately chosen
  that radical-honesty line, and the 2026-09 design handoff dropped it.
  Nothing on the page states a user count now. Restoring it is the
  owner's call: do not re-add it unasked, and do not assume it is there.

- PART 4 IS ON INSTAGRAM, 2026-11-23 about 09:45Z, at the owner's word ("in
  Instagram still missing two videos ... You can upload both today on
  instagram. Not together but during the day!"), naming the platform; it was
  public on YouTube since 2026-11-19. https://www.instagram.com/reel/DgFFE3xHMxO/
  (media `17899682727418100`), PUBLISHED per `vidiq_instagram_publish_reel`:
  regular Reel, `isAiGenerated: true`, the recorded Part 4 caption verbatim
  (caption.py READY on "subscription tracker", check_copy clean). File: the
  review page's `v/part4-en-esr.mp4`, re-uploaded as vidIQ upload
  `c18c78a4-5632-4dad-a949-401532b79672` and downloaded back to check it,
  5,142,452 bytes, sha256 `4c4624a6...`. Double post check first: no "Part 4:"
  reel was live; a 21 Nov reel ("Which yearly charge do you forget?") came
  from outside this session.
  PART 5 IS NOT POSTED YET. A one-time `send_later` for 16:00Z was REFUSED by
  the session's permission check, which matches the standing rule: ask before
  anything scheduled. Its upload `4ed88fad-...` was refreshed and checked the
  same morning (4,890,210 bytes, sha256 `fa6179a0...`, the review page file).
  THE GERMAN AMAZON PRIME REEL WAS NEVER POSTED (owner, 2026-11-23). It is on
  the review page as `v/pilot-de-music.mp4` and `v/pilot-de.mp4`.

- PART 6 IS ON YOUTUBE, PRIVATE, 2026-11-23, at the owner's word ("Part 6 to
  YouTube"): vidIQ upload `84d6947f-5b0f-47bf-812d-e62044b13b4f` (the review
  page's `v/part6-en-esr.mp4`, downloaded back: 6,292,768 bytes, sha256
  `f474cc3d...`), draft `97116cce-fa90-48e6-8bf0-2a76ec7a0b51` (revision
  `77d0d0c2`) to @gettrimio, status completed,
  https://www.youtube.com/watch?v=VUmb_Vr2GbM, title "Cancel subscriptions to
  save money? The gym paid for the coffee", Howto & Style, description ending
  "link on the channel page". The OWNER sets "Uso de IA" to Sí and makes it
  public. Instagram follows about a day after it is public, on the owner's word.
- A VIRAL REEL WAS ASKED FOR, 2026-11-23 ("see if we can create a viral
  reel"). Grounding, so nobody repeats it: one vidIQ outlier search (5 credits,
  couple money skits since 2026-09-23). The pattern across both platforms is a
  couple comedy skit with money as the joke, static camera, voice only, made
  in an hour, the product never the subject: "Some really tragic news" (a
  bait and switch announcement, 5.1M views on a 5.1K follower account, 363x
  its median, `DeU9XEkz05a`) and "How couples discuss purchases" (a double
  standard, 5.7M on Instagram and 3.6M on TikTok). Trimio's own best is the
  same shape: Part 2 (the gym), 750 YouTube views and the account's best
  Instagram skip rate (45.6%) and watch (50.2%). Continuations that need the
  earlier parts did worst (Part 4 100, Part 5 55 on YouTube). Every post so far
  has 0 shares, which is the number a viral reel has to move.
- "THE ANNOUNCEMENT" REEL IS MADE, 2026-11-23, at the owner's word ("yes, make
  it"), and on the review page (version 21) waiting for their yes: 17.0 s with
  the end card, sharpened free (289 of 289 frames), 36.5 credits (balance about
  160 after). Recipe and traps in `tools/reels/README.md`, items 38 to 40. App
  screens are the real dashboard (three streaming rows at the catalogue's
  checked DACH prices: €35.97 a month, €431.64 a year) and the real cancel card
  (Disney+, €131.88 a year you keep). Proposed caption leads "Some hard news:
  we pay for three streaming services and watch one." with ONE ask, "Tag the
  person you split your subscriptions with" (caption.py counts no "tag" ask;
  it is one), keyword "cancel subscriptions"; YouTube title "Cancel
  subscriptions you don't use: some hard news from us". Not part of the series,
  so the owner names the platform first. Success bar after 7 days: skip under
  45%, watched at least 50%, 3+ shares, 500+ views.
  THE OWNER CALLED PART 7 (TINDER) ONE OF THEIR FAVOURITES (2026-11-23).
  PARKED, the owner's idea: an ensemble in the style of a sitcom (not its name,
  characters or set), new friends around the couple, each owning one
  subscription habit. Grow it one friend at a time; read the announcement's 7
  days first.
- PART 8 IS MADE, 2026-11-23, at the owner's word ("The tinder one, still my
  favourite. You can continue"): Part 7's formula with the roles reversed, "her
  ex's Netflix", on the review page (version 22) waiting for their yes. 13.0 s
  with the end card, sharpened free (240 of 240 frames), 30 credits (balance
  about 130). One forward extension of Part 7's take. The app: her real
  dashboard (Netflix Standard at the checked DACH price, due in 3 days) and the
  real Netflix guide, its note cut out because it names Apple. Caption READY
  on "netflix subscription"; YouTube title "Still paying for your ex's Netflix
  subscription?". Flagged to the owner: her loud "He said he'd cancel it!".
  Order: Parts 6 and 7 first, YouTube before Instagram.
- THE GERMAN AMAZON PRIME REEL IS ON YOUTUBE, PRIVATE, 2026-11-23, at the
  owner's word ("I want the German one out on YouTube and on Instagram in 35
  min"): vidIQ upload `874de386-33fd-4676-a0cf-e71593137b23` (the review page's
  `v/pilot-de-music.mp4`, downloaded back: 3,700,652 bytes, sha256
  `f34a6f0d...`), draft `2dd37c28-a4b2-4f43-b00d-f70837590f34` to @gettrimio,
  https://www.youtube.com/watch?v=0o1UXbSXcg4, title "Amazon Prime kündigen in
  4 Schritten", Howto & Style. Every German "Amazon Prime kündigen" phrase is
  under vidIQ's floor (<750, competition 7 to 16, read the same day), so the
  title takes the exact topic. The owner sets "Uso de IA" and makes it public.
  INSTAGRAM IS SCHEDULED with the owner's explicit timing: `send_later`
  `trig_01Mmpqc5cXXyUmtsxZm6tkmp`, once at 2026-11-23T13:32Z, posting the same
  file with `isAiGenerated: true` and the German caption (first sentence now on
  its own line, "Schritt-für-Schritt-Anleitungen" hyphenated as German writes
  it). No push notification. It disables itself after firing.
- A SECURITY AUDIT, 2026-11-23, at the owner's request ("use the security
  audit skill in order to make a deep security audit"), with Cloudflare's
  security-audit skill re-cloned at the same commit as 2026-11-12 (`c1c8a8c1`,
  read first, scratchpad only, not installed). NO CODE HAD CHANGED since the
  2026-11-17 audits (every later commit is docs or reel tools), so the run was
  scoped to what can change without code, plus the classes no earlier pass had
  recorded, and done by this session alone (the skill's independent verifier
  agents were not started; no sub-agents without the owner asking).
  CHECKED AND CLEAN: backend production dependencies 0 advisories; root
  critical 0, high 3 (image-size twice, build tooling only; decode-uri-component,
  in the bundle, worst case a crafted link freezes the app until reopened, needs
  the SDK upgrade); both input regexes anchored and linear (the email one sees
  at most 254 characters); no object built from request keys; the one server
  fetch with a variable in its URL is RevenueCat's, server-generated id,
  encoded; no header from request input. One candidate REJECTED: `totals[key]`
  in subscriptions.cancelled, where `__proto__` would pollute every object, but
  a row's currency only ever comes from SUPPORTED_CURRENCIES or 'USD'.
  FIXED, one commit with `__tests__/account-deletion-processors.test.js` (6
  assertions, all 6 failing against the code before):
  1. A PAYING SUBSCRIBER WAS NEVER TOLD that deleting the account does not
     cancel the Google Play subscription, so they would keep being charged with
     no account. The delete dialog now says so for a paid plan (red, with a link
     to Play's subscription page) and /delete-account says so in both languages.
  2. RevenueCat kept the customer after account deletion, against the privacy
     policy's promise. `deleteRevenueCatSubscriber` deletes it after the row,
     never awaited, 404 read as nothing to erase, failures logged and reported.
  Measured by booting the changed server on PostgreSQL 16: both pages carry the
  sentence, a real deletion answers 200 and its token is refused after. The
  dialog rendered for a paying account in both languages.
  NOT SECURITY BY THE SKILL'S BAR, still open: one refresh token per user (self
  impact, but a refused session drops offline entries); the privacy policy text
  pass. Both stay recommended.
- PART 5 ON INSTAGRAM, 2026-11-23 13:12Z, at the owner's word ("post Part 5 on
  Instagram now"): https://www.instagram.com/reel/DgFdY-NAWhh/, media id
  `18241852591319961`, account `29062187126774065`, `isAiGenerated: true`, via
  `vidiq_instagram_publish_reel`. Parts 1 to 5 are now on both platforms.
- THE CUSTOMER'S PROBLEM IS THE SUBJECT, NOT THE APP, the owner's standing rule
  for every post, 2026-11-23: "The content, should be about the costumer
  problems mostly and not the app features. Remember." So a reel's premise is a
  moment people recognise (a forgotten trial, an ex's Netflix, a price that
  crept up, a cancel flow built to keep you) and the app is the last beat, a few
  seconds of the real screen. The account's own numbers already pointed this
  way: Part 2 (the gym, a story) has the best Instagram skip rate (45.6%)
  against a 57 to 87% baseline for the earlier feature led posts, and the
  outlier search found breakouts where "the product never the subject". Small
  samples, so this is the owner's call backed by a trend, not a proof.
  WHAT IS QUEUED, read against it the same day: Parts 6 to 8 and "The
  announcement" are all problem first with the app at the end, so they pass.
  The German Amazon Prime reel and its caption lead with Amazon's offers on
  the way out (the problem), then one line on the guides; it was already
  approved and timed for 13:32Z, and is left as approved. "Mostly" leaves room for that
  one line; a caption that is mostly feature claims does not pass.
  Written into `trimio-social` (the first rule under what a post may say, and
  step 1 of a reel) so it is checked per post rather than remembered.
- THE GERMAN AMAZON PRIME REEL IS ON INSTAGRAM, 2026-11-23 13:33Z, fired by
  `trig_01Mmpqc5cXXyUmtsxZm6tkmp` as the owner timed it:
  https://www.instagram.com/reel/DgFfz_fAGKo/, media id `17876198364601819`,
  container `18134427337814741`, account `29062187126774065`, regular Reel,
  `isAiGenerated: true`, the caption in `scratchpad/de/cap.txt` verbatim. Before
  publishing: no German "Amazon Prime kündigen" reel was live (only the English
  `DfushsQjuGn`), and the hosted file downloaded back at 3,700,652 bytes, sha256
  `f34a6f0d...`, the approved one. The trigger then read `enabled: false`,
  `ended_reason: run_once_fired`, so no scheduled task is live. YouTube
  (`0o1UXbSXcg4`) is still private until the owner sets "Uso de IA" and makes it
  public.
- YOUTUBE FIRST MEANS PUBLIC ON YOUTUBE FIRST, the owner, 2026-11-23: "Always
  first YouTube and then Instagram !" Said after the German Amazon Prime reel
  went public on Instagram (13:33Z) while its YouTube upload (`0o1UXbSXcg4`)
  was still private, so Instagram was in fact first. That post had been timed at
  the owner's word for both platforms at once, and the order was not checked.
  A PRIVATE UPLOAD DOES NOT COUNT AS FIRST: before any Instagram post, read the
  YouTube video's status, and post only if it is public. This holds for every
  post, standalone ones included, not only a series. Written into
  `trimio-social`, step 2 of the gate.
- PART 7, PART 8 AND "THE ANNOUNCEMENT" ARE DRAFTED FOR YOUTUBE, NOT POSTED,
  2026-11-23, after the owner's "Always first YouTube and then Instagram !".
  That names the order, not a go for these three, so each is a ready vidIQ draft
  (private, @gettrimio, Howto & Style) waiting for a yes. Files are the review
  page's, uploaded and downloaded back, hashes matching:
  Part 7 upload `08e0bbd0-b460-419a-b1a4-15fd2e986b26` (4,557,766 bytes,
  `1da345bb...`), draft `06099140-fb0a-4b72-be00-f0a2f67aeba5` rev `d012649b`,
  "Forgotten subscriptions: he's still paying for Tinder".
  Part 8 upload `d83eccb0-eae8-46af-a38a-40d7fb3847d0` (4,552,616, `cb767a3b...`),
  draft `4257a387-ec2f-4347-bbe4-cffd8e3db9c8` rev `1c1a5ac0`, "Still paying for
  your ex's Netflix subscription?".
  The announcement upload `8f1a226e-5696-4f83-bb15-8ba2b26f15b4` (6,149,612,
  `9426d5ec...`), draft `71d885a6-930d-49fa-b82c-a5c01c622824` rev `bea43ebc`,
  "Cancel subscriptions you don't use: some hard news from us".
  Descriptions are the captions with "link in bio" made "link on the channel
  page"; check_copy clean. Part 7 should not go public before Part 6 does.
- PART 7 IS ON YOUTUBE, PRIVATE, 2026-11-23, at the owner's "Yes please" to the
  three drafts: https://www.youtube.com/watch?v=sM0eh-rPY9k (draft
  `06099140-...`, status completed). PART 8 AND "THE ANNOUNCEMENT" WERE REFUSED
  BY vidIQ, NOTHING PUBLISHED: the free plan allows 3 YouTube uploads a day
  (Part 6, the German reel and Part 7 used them); the count resets at
  2026-11-24T08:00Z. Both drafts stay ready (`4257a387-...` rev `1c1a5ac0`,
  `71d885a6-...` rev `bea43ebc`). Not scheduled: that needs the owner's yes.
- "THE FRIEND" REEL IS MADE, 2026-11-23, at the owner's word ("create the one
  with the new character!"), the first of the parked ensemble, and on the review
  page (version 23) waiting for a yes. The friend who has no subscriptions,
  quizzed by the couple (Netflix, Spotify, the gym: yes; Audible: "That's a
  book."), then his real dashboard, "€825.96 a year for 4 active
  subscriptions", with the callback "No subscriptions.". 14.0 s plus the end
  card, sharpened free (287 frames), sha256 `0570265872a90c87`. 36.5 credits
  plus one voice change; balance read 129.09 before. Recipe and the voice
  finding in `tools/reels/README.md`, item 43: the model gave the new man the
  bearded man's voice (0.79), fixed by revoicing his spans only (opening line
  0.59 after). Caption on "subscription audit"; YouTube title "Subscription
  audit: the friend who has no subscriptions".
- "THE FRIEND" IS DRAFTED FOR YOUTUBE, 2026-11-23, at the owner's "Yes please, do
  it already as private, I will post it myself tomorrow": upload
  `28b9ecf0-4a26-4171-bc4d-866ec7708d01` (7,069,179 bytes, sha256
  `0570265872a90c87`, downloaded back and matching), draft
  `735f52ef-6d98-440f-a07e-154800e37791` rev `aabae4d0`, private, @gettrimio,
  Howto & Style. A retry of Part 8 the same evening was refused again by the
  3 a day limit, so all three (Part 8, the announcement, the friend) wait for
  2026-11-24T08:00Z. The owner makes them public themselves.
- NO TIKTOK, the owner, 2026-11-23: "Forget about Tik tok, I need to do it
  outside tik tok." Said when TikTok was recommended as the first channel beyond
  YouTube and Instagram, for reusing the reels. Do not recommend it, plan posts
  for it or build for it unless the owner raises it again. The TikTok links in
  `marketing-links.md` stay as written but are unused.
- PART 8, "THE ANNOUNCEMENT" AND "THE FRIEND" ARE ON YOUTUBE, PRIVATE,
  2026-11-24 ~15:47Z, after the vidIQ limit reset, on the owner's approval of
  2026-11-23 ("Yes please, do it already as private") and their go the next day
  ("You can post the video!!"). @gettrimio, Howto & Style, status completed:
  Part 8 https://www.youtube.com/watch?v=KVCpOx62eBE, the announcement
  https://www.youtube.com/watch?v=lgSW8rKscgk, the friend
  https://www.youtube.com/watch?v=abof1xwBNXA. The owner sets "Uso de IA" and
  makes each public; Instagram only after that.
- PART 6 ON INSTAGRAM, 2026-11-24 ~16:00Z, on the owner's "Instagram done as
  well?": https://www.instagram.com/reel/DgIdGcRGTUt/, media id
  `17931779382426989`, container `18134655028814741`, account
  `29062187126774065`, `isAiGenerated: true`, the review page's caption
  verbatim. YouTube first held: read through vidIQ before posting, Part 6
  (`VUmb_Vr2GbM`) was the only one of the six recent uploads public (since
  2026-11-23T16:36Z); Part 7, Part 8, the announcement, the friend and the
  German reel were not returned, so still private, and none went to Instagram.
  File checked: 6,292,768 bytes, sha256 `f474cc3d...`. No Part 6 reel was live.
- PART 8 IS PUBLIC ON YOUTUBE, 2026-11-24T19:25:55Z (read through vidIQ), made
  public by the owner, who also scheduled two others ("programmed the others
  two", which two not said). Part 7 was NOT public at the same read. PART 8 IS
  HELD BACK FROM INSTAGRAM ON PURPOSE: its caption says "Parts 1 to 7 are on our
  profile" and Part 7 is not on Instagram, so it waits for Part 7 to be public on
  YouTube and posted to Instagram first.
- NO AUDIENCE AGE CAN BE SET ON AN ORGANIC VIDEO, asked 2026-11-24 ("the age
  for what is made for should be 23 -48"). YouTube offers only "made for kids"
  (must be No on every Trimio video) and an 18+ age restriction (leave off, it
  cuts reach); Instagram reels have no age setting. An age range exists only on
  paid promotion (Instagram boost, YouTube promote / Google Ads), and Play's
  target audience is buckets ("18 and over"). vidIQ's update tool cannot read or
  change the audience fields, so the owner checks "made for kids" in Studio.
- PART 8 ON INSTAGRAM, 2026-11-24 ~19:50Z, at the owner's "You can post the
  video on Instagram !", after Part 8 went public on YouTube (19:25Z) and while
  Part 7, the announcement, the friend and the German reel still read as not
  public. https://www.instagram.com/reel/DgIvCkKmX11/, media id
  `17917172805489126`, container `18134677813814741`, `isAiGenerated: true`.
  ONE LINE OF THE CAPTION WAS CORRECTED: "Parts 1 to 7 are on our profile"
  became "Parts 1 to 6", since Part 7 is not on Instagram yet; the rest is the
  review page's caption. So Part 8 is on Instagram before Part 7, the owner's
  call. File checked: 4,552,616 bytes, sha256 `cb767a3b...`.
- ONE REFRESH TOKEN PER SESSION, 2026-11-24, from the owner's "make a deep audit
  on the app". The last open item of the 2026-11-17 audit that can lose data: the
  refresh token lived in users.refresh_token_hash, one slot per account, so any
  login anywhere (the website's form, a second phone) overwrote the phone's token,
  the phone was refused on its next refresh within the hour and signed out, and
  that sign out discarded entries waiting offline.
  NOW: table `refresh_tokens`, one row per login, FK to users ON DELETE CASCADE,
  index on user_id. A refresh consumes its own row and writes the replacement in
  ONE transaction (a failed write keeps the old token, so a 5xx never signs the
  app out). At most 10 sessions per user, expired rows pruned on each login.
  Logout with `{ refreshToken }` ends that session only; an installed app that
  sends no body still ends every session, as before. A new password, a reset and
  the Google takeover of an unverified account delete every row. The two users
  columns stay: a token from before the deploy refreshes once and moves into the
  table, so the deploy signs nobody out. ROLLBACK HAZARD: reverting the backend
  would refuse every token issued after the deploy, one sign out per person.
  MEASURED on PostgreSQL 16, old server then new on one database: legacy token
  works once then 401; two logins both refresh; rotation refuses the used token;
  logging out B leaves A; two refreshes racing on one token give 200 and 401;
  a password change ends the other device and keeps its own; no body logout ends
  all; the 12th login keeps the newest 10; account deletion leaves 0 rows; a
  second boot of initDB runs. `__tests__/refresh-sessions.test.js`, 10 tests, 9
  failing against the code before (the expired legacy case holds either way).
  Suite 1,592 passing, typecheck and lint clean. App half (logout names its own
  session, `lib/auth-store.ts`) rides the owed eas update; OTA IS ENOUGH.
- THE "10 WAYS YOUR VIBE CODED APP GETS YOU A HUGE BILL" CHECKLIST, read against
  Trimio 2026-11-24 from a reel the owner sent. Already covered: no AI, no SMS,
  no uploads (1, 2, 5, 6, 9 have nothing to abuse); login codes are capped per
  address (takeCodeEmail, 5 an hour) and per IP (emailLimiter 5 an hour,
  codeLimiter on guesses); new accounts 20 a day per IP (signupLimiter); request
  bodies at Express's 100 KB default; names capped at 80 to 120 characters; 500
  rows per account; reminder emails only to verified Premium (paid or bonus) accounts, one digest
  each; the largest file served about 0.1 MB with cache headers; the reverse
  trial costs revenue, not a bill.
  THE ONE GAP, FIXED: no ceiling on verification emails for the whole service,
  so enough IP addresses could make Brevo send thousands of bouncing codes,
  spending the quota and risking a suspension that would stop every Trimio
  email. `takeVerificationEmailBudget`: 150 in 24 hours across signup and
  resend (not resets), reported once to Sentry when reached; resend answers 429
  "Too many requests. Please try again later.", German in ERROR_TEXT_DE.
  `__tests__/email-ceiling.test.js`, 5 tests, all 5 failing on the old code. A
  real signup and resend on the local server each still sent their email.
- BREVO IS ON THE FREE PLAN, the owner, 2026-11-24 ("For now is free the brevo
  plan"): about 300 emails a day for everything Trimio sends (codes, resets,
  reminders, win-back, referral and deletion emails). So the 150 a day ceiling
  on verification emails also keeps half the quota for people who already have
  an account. WHEN TO REVISIT: if Sentry reports "Verification email ceiling
  reached" on a day of real signups (a reel that took off, not an attack), the
  free plan is the limit, not the ceiling: upgrade Brevo, then raise
  VERIFICATION_EMAILS_PER_DAY below the new daily allowance.
- "THE FRIEND" ON INSTAGRAM, 2026-11-25, at the owner's "You can upload the next
  video !" (no platform named, but every reel is already on YouTube, so
  Instagram was the only step left). https://www.instagram.com/reel/DgLPHB9hVoT/,
  media id `17875204146647369`, container `18134906473814741`,
  `isAiGenerated: true`, the review page caption verbatim; file checked
  (7,069,179 bytes, `0570265872a90c87`). Read through vidIQ first: on YouTube
  the friend went public 2026-11-25T10:00Z and the announcement 14:00Z (the
  owner's two scheduled), Part 7 still private. The announcement is held for a
  later post the same day, not back to back.
- PLAY AGE SIGNALS, read 2026-11-26 from a Google Play email the owner forwarded
  (California AB 1043, Alabama HB 161, Brazil ECA Digital). TRIMIO DOES NOT USE
  THE API (no `age-signals` anywhere). Google does not require it; the laws
  might. California's Digital Age Assurance Act is operative 2027-01-01 and,
  read from secondary sources, asks a developer with California users to
  request the signal when the app is downloaded and launched; one bill text
  excerpt says before 2027-07-01, so the date wants checking against the
  chaptered text. Brazil's ECA Digital has been in force since 2026-03-17 for
  services likely to be accessed by minors. Trimio's own terms already set 16 as
  the minimum age (section 3, younger only with parental consent; section 14).
  RECOMMENDED, not done: add `com.google.android.play:age-signals` in the native
  build already owed (versionCode 42, runtimeVersion bump), ask at launch, and
  apply the terms: under 13 no account, 13 to 15 the parental consent path,
  never used for analytics (Play's own rule). CHECK FIRST: the library's Kotlin
  metadata against the 2.0.21 pin in fix-gradle.sh. Not legal advice.
- BUILD 42 PREPARATION AND THE LAUNCH MOTION, 2026-11-26, at the owner's word
  ("go ahead and prepare build 42, but before that, see if anything else needs
  to be fixed", and "the splash image, could you make it with motion?").
  NATIVE ITEMS CHECKED: only the launch screen colour waits on a native build
  beside Age Signals. targetSdk 36 is set by fix-gradle.sh Fix 1 and Play took
  build 41; `useLegacyPackaging` stays unless the corrupted install crash comes
  back; Play Integrity stays off. The SDK upgrade, Credential Manager and EAS
  code signing stay together for the build after.
  AGE SIGNALS 0.0.4 ASKS THE USER FIRST: per the source and README of the npm
  wrapper `react-native-age-signals` 0.5.1 (read from npm; Google's own pages
  and Maven were not reachable), `checkAgeSignals` reports no age at all until
  `requestAgeSignalsAccess` has shown Play's consent prompt and the user shared.
  So "ask at launch" means a Google prompt in front of every new user. That
  wrapper needs Nitro modules (C++), so it is not the way in; a local module is.
  DL.GOOGLE.COM: added to the Default environment's hosts with the owner's
  approval, but this session's safety check refused the fetch as unauthorised,
  and WebFetch could not resolve it. The library's dependencies (its
  kotlin-stdlib against the 2.0.21 pin) and its exact Java API are UNREAD.
  RUNTIMEVERSION, REVISED ADVICE: keep 1.0.1 for build 42. A call into a module
  the build may lack is guarded (a missing module is skipped, never called), and
  the launch colour can be chosen by native build number, so nothing in 42 can
  crash an older build; a bump would cut build 40 and 41 phones off every later
  update. The SDK upgrade bumps it, because there the JS itself changes.
  THE LAUNCH MOTION: `tools/make-splash.py` now cuts the picture into 12 layers
  (`assets/splash-layers/`, 116 KB, flat output byte identical) and
  a reworked `AnimatedSplash` grows Android's small launch mark (logo 200 dp,
  the top level `splash` default in @expo/prebuild-config; mark 31% of it) into the picture in 0.88 s, inside the unchanged 1.1 s hold. That
  component waits on branch `claude/calendar-dot-4riizs` for the owner's yes on
  the look, then rides an eas update (JS and assets only). Prototype page:
  https://claude.ai/artifact/7yZzURzgdRRLHTDhS9JZkh. Seen in the web build; not
  yet seen on a phone, where the start may sit a status bar's half height off.
- BUILD 42 IS READY TO BUILD, 2026-11-26, the owner's word ("You may download
  the Age Signals library from dl.google.com. everything should be inside of a
  new build, correct? (the 42)"). Version 1.0.5, versionCode 42, runtimeVersion
  1.0.1, launch screen on the light ground, the launch motion, Play Age Signals.
  THE LIBRARY, READ FROM GOOGLE'S MAVEN: latest is 0.0.6 (2026-11-19), AAR sha1
  checked against Google's own .sha1. Pure Java: no Kotlin metadata in any
  class, and no Kotlin in its tree (play-services-basement 18.9.0,
  play-services-tasks 18.2.0, play core-common 2.0.4). minSdk 24, the app's.
  Its manifest adds one unexported AgeSharingConsentWrapperActivity. 0.0.6 adds
  getApplicableAgeFeatures, whose one feature is MANDATORY_SHARING (1); by its
  name, Play saying age sharing is required for this person. Read from the
  bytecode: ONLY requestAgeSignalsAccess carries an Activity, and the only path
  to the consent screen runs through it, so the feature check and the age read
  show nothing. The feature check carries a higher constant (85410000 against
  85222500), most likely a minimum Play Store version, so an older Play Store
  answers it with an error the app reads as "unavailable".
  `modules/trimio-age-signals`, a local Expo module (Kotlin, linked by
  expo-modules-autolinking from ./modules, confirmed with its resolver):
  applicableFeatures, requestAccess, check. `lib/age-signals.ts` loads it with
  requireOptionalNativeModule. A MODULE OLDER BUILDS LACK IS LOADED OPTIONALLY:
  runtimeVersion stayed 1.0.1, so every later update reaches builds 40 and 41,
  which do not have it; requireNativeModule would throw there at import.
  NOTHING ASKS ANYONE ANYTHING YET. The only caller is a Build Info line, "Age
  signals: not required here / required here / unavailable / not in this
  build", the quiet check, so a build 42 phone proves the module answers. The
  policy (when Play's prompt appears, what an under 16 sees) waits for the
  owner and ships over the air before 2027-01-01; with the feature check, the
  prompt can be limited to people for whom Play says sharing is mandatory.
  THE GROUND FOLLOWS THE BUILD: app.json's OS splash is #F3F5F6 from build 42,
  and AnimatedSplash draws #F3F5F6 when nativeBuild() reads 42 or more and
  #F7F6F1 below, since 40 and 41 take the same updates and still draw cream.
  Deep mint on the new ground 4.78:1, navy 13.37:1.
  A GAP IT WOULD HAVE OPENED, fixed first in `fb6a34de`: needs_native_build.py
  had no `modules/` in its native paths, so a later Kotlin change there would
  have read "OTA is enough". A test case fails on the old script.
  CHECKED HERE: autolinking resolves the module; typecheck clean; 142 suites,
  1608 tests; the new age-signals and splash tests each fail on six planted
  mistakes. NOT CHECKABLE HERE: compiling the Kotlin (no Android SDK or Kotlin
  compiler in the sandbox). Codemagic is the first compile; a failure at
  `compileReleaseKotlin` naming trimio-age-signals is this module.
- GIT NEVER SAW THE MODULE'S KOTLIN, 2026-11-26, caught by CI on `6b7286af`:
  `.gitignore` carried a bare `android/`, meant for the root project prebuild
  regenerates, and it also hid `modules/trimio-age-signals/android`. The commit
  held only the module's config; `age-signals.test.js` failed in CI with ENOENT
  while passing here, because the files were on disk. Codemagic would have
  linked a module with no code. THE IGNORES ARE ANCHORED TO THE ROOT now,
  `/android/` and `/ios/` (`0b92fd6c`). The habit: after adding files under a
  new folder, read `git ls-files` for it; a local test run proves the disk, not
  the commit.
- BUILD 42 UPLOADED TO PLAY, 2026-11-26 (owner's report: "I just upload the 42
  to google play", awaiting Google's acceptance). So Codemagic built it, which
  means `compileReleaseKotlin` passed with the Age Signals module in it, the one
  thing a sandbox could not check. versionCode 42 is SPENT; the next is 43.
  Release notes for 1.0.5, English and German, are in
  `store-assets/release-notes/1.0.5.txt` in Play's language tag format: 427 and
  475 characters of the 500 limit, `check_copy.py` clean. Every line is a change
  since 1.0.4 that phones already have or that 42 brings; the price rise line
  says "compares your prices with our checked price list", since nothing
  watches a provider. NEXT, on the phone: Build Info should read 1.0.5, Native
  build 42, Runtime version 1.0.1 and "Age signals: not required here" (or
  "unavailable" with an older Play Store), and the launch should be grey and
  animated. Not yet read.
- THE OWED EAS UPDATE IS PUBLISHED, 2026-11-26 (owner's report, "The rad
  update is published", not yet read off a phone; build 42 still waits on
  Google's review). It should carry master at `2e5b89d6` or `1d99fc95` (same app
  code, the second adds only records); the owner's `git rev-parse` output was
  not reported. It is the first update to reach builds 40 and 41 with code for
  a module they lack, so a build 41 phone running it is the live test of
  requireOptionalNativeModule. EXPECTED on a build 41 phone after a force close
  and reopen: App version 1.0.4, Native build 41, Runtime version 1.0.1,
  Embedded launch false, an Update ID that is NOT 01a1db0a-2ba0-730d-98c4-
  b7a7bf07f500, Update published 2026-11-26, "Age signals: not in this build",
  and the launch motion on the cream ground.
- WEB PREVIEW TRAP, A FOURTH: WHOLE PIXEL ROUNDING CROPPED THE TAGLINE,
  2026-11-26, off the owner's phone screenshot of the update published that day
  (so the update DID land on their phone): the launch tagline read "<NOW BEFORE
  YOU PAY", no K stem, no full stop. The layer was cut tight to its ink and
  drawn with RN's default resizeMode `cover`; Android rounds a ~25 px strip's
  height to a whole pixel, cover then enlarges it and crops both ends.
  Chromium lays out in fractions, so the web build looked right. Reproduced in
  Chromium by forcing the rounded height. FIXED: `resizeMode="stretch"` on
  every layer and an 8 px transparent margin on every crop (`PAD` in
  make-splash.py), each pinned by a test. Needs an eas update; build 42 under
  review embeds the cropped copy and picks the fix up as an update.
- THE JANUARY SERIES IS SCRIPTED, NOT GENERATED, 2026-11-26, at the owner's
  word ("Yes, make the January posts"), after advice that the fresh start
  effect was the one honest principle worth using now, as posts, not in the app.
  Three couple reels: "The Christmas trial" (YouTube 30 Dec), "The January
  check" (4 Jan), "The yearly ones" (7 Jan); scripts, titles, captions and
  dates in `tools/reels/README.md`. HIGGSFIELD HAD 0.59 CREDITS: the Plus grant
  of 1,000 landed 2026-11-14, and the last spend before the balance ran out was
  an "AI Influencer Restyle" of 89.5 on 2026-11-25 that this session did not
  make. About 110 credits make all three after the next grant (expected around
  2026-12-14). The Prime yearly price needs two sources on the day.
- THE SIGN IN FLOW, PREMIUM, 2026-11-26, at the owner's request with a screenshot
  of the login screen ("nice, but could be better, improve it. This should look
  premium as well!"). Login, register and forgot password share `AuthHeader`: the
  mark beside the name as a lockup, a `type.hero` headline, a quiet line; labels
  above fields, an ink edge on focus, 56dp fields and buttons, the forgot link
  under the password, the sign up switch pinned to the foot, keyboard safe. The
  in-app marks come from `tools/make-app-marks.py` (light and dark), never drawn.
  The same screenshot showed a CREAM STATUS BAR over the grey screen: nothing set
  the status bar, so Android drew the build's own colour, in dark mode too. The
  root layout now sets it from the theme and the route (`2a35ef7b`), all builds.
  Both ride the next eas update, with the tagline fix.
- BUILD 42 IS LIVE ON PLAY, 2026-11-26 (owner's report: "the google play went
  through correctly and was accepted. is already live!", not a Play Console
  screenshot). Play now has 1.0.5 / versionCode 42; the next is 43. The same
  message: the owner was publishing the owed eas update (master at `90d59bf3`:
  the tagline crop fix, the status bar, the premium sign in flow); not yet
  confirmed on a phone. Videos wait for the Higgsfield credits, the owner's word.
  STILL UNREAD: Build Info on a build 42 phone. Expected: App version 1.0.5,
  Native build 42, Runtime version 1.0.1, "Age signals: not required here" (or
  "unavailable" with an older Play Store), a new Update ID, and a grey,
  animated launch with the full tagline.
- BUILD 42 AND THE 2026-11-26 UPDATE, READ OFF A PHONE, the owner's Build Info
  screenshot the same day: `App version: 1.0.5`, `Native build: 42`, `Channel:
  production`, `Runtime version: 1.0.1`, `Embedded launch (no OTA applied):
  false`, `Update ID: 01a2189b-f96b-7d01-a8b0-53a15b0ab3a1`, `Update published:
  2026-11-26T16:06:44.843Z`, `Age signals: not required here`, `Notifications
  allowed: yes`, `Reminder channel: on (importance 6)`, `Reminders queued: 10`,
  `You are on the latest version.` THE AGE SIGNALS MODULE WORKS ON A PHONE: the
  Kotlin compiled, the optional loader found it, and Play answered the quiet
  check (no MANDATORY_SHARING, and no error, so that Play Store is new enough).
  WHICH COMMIT IT CARRIES IS NOT KNOWN: master reached `90d59bf3` (status bar,
  premium sign in) a few minutes before 16:06Z, and before that held
  `2bd1f919` (the tagline fix, not the redesign); the owner's `git rev-parse`
  was not reported. The tell: the status bar over a tab screen is white
  (the card) with the redesign, cream without it.
- THE SIGN IN FLOW, SECOND PASS, 2026-11-26, from a generated mock the owner sent
  ("Something like this, maybe, something more premium!"). Taken: the tagline as
  the sign up headline (onboarding sends new people to sign up, so that is where
  it is read), a bolder `type.hero` (Bold 34/40), Google first with "or sign in
  with email", radius 16, and the launch screen's waves at the foot. LEFT OUT ON
  PURPOSE: the eyebrow in spaced capitals and the button arrow (gated tells),
  green text (mint is for good news only), icons inside labelled fields, a row
  of three feature icons, "Your data stays private", and the colour Google G
  (Google's asset is not reachable from a sandbox; the owner can download it
  from Google's sign in branding page if wanted).
- TWO PLUGINS FROM A VIDEO, 2026-11-26, at the owner's request ("Use those skill
  there in order to improve trimio"): "Claude Code Setup" and "Task Observer".
  CLAUDE CODE SETUP is Anthropic's (`anthropics/claude-plugins-official`,
  `plugins/claude-code-setup`, read at `0fbfda5`): one read only skill,
  `claude-automation-recommender`, that analyses a codebase and recommends
  hooks, skills, connectors and helper agents. NOT INSTALLED: it was read and
  its method applied by hand. Its findings for Trimio: six project skills, CI
  and tests already; NO HOOKS, no helper agents, no connected data. Done from
  it: THE ASK-FIRST LIST IS A HOOK NOW, `.claude/hooks/ask-first.js` answering
  "ask" before eas update / build / submit, a force push, a remote branch
  delete and every scheduling tool, text that only mentions a command ignored
  (24 cases, negative tested); `.gitignore` had to let `.claude/settings.json`
  and `.claude/hooks/` through, or the hook would have been silently left out,
  the same trap as the age module. Release notes went into `trimio-release`.
  Recommended to the owner, theirs to connect: the official Sentry and PostHog
  connectors, so crash reports and the funnel are read directly instead of
  relayed by screenshot. TASK OBSERVER (a community plugin, no public
  source listed) writes corrections into CLAUDE.md automatically. NOT
  INSTALLED: Trimio already does that by hand into `docs/history.md` with one
  line in CLAUDE.md, and appending every correction to CLAUDE.md itself is how
  it reached 505 KB.
- THE COLOUR GOOGLE G, 2026-11-26, at the owner's request, sent with a picture
  of Google's 2025 gradient icons ("Can you have it from there?"). NOT FROM THAT
  PICTURE: a compressed JPEG of a third party's collage, about 100 px per icon,
  and the gradient G is Google's app icon, not the sign in mark. Google's rules
  for a sign in button are its own G, unmodified. Its branding page
  (developers.google.com) is refused by the sandbox proxy, but Google's Maven
  is not: `googleg_standard_color_18.png` from play-services-base 18.11.1 (the
  latest release; AAR sha1 29b1e088 matched Google's published .sha1) is the
  image Android's own SignInButton draws, still the flat four colour G. Copied
  byte for byte into `assets/google/` at mdpi, hdpi, xhdpi and xxhdpi (1x to
  3x); the button shows it at 18dp, untinted, on both themes, replacing the
  monochrome icon font glyph, and `iconColor` is gone from its props.
  `__tests__/google-g.test.js` pins each file's pixels to its suffix and fails
  on a tint (negative tested). Measured, not fixed: Google's yellow is 1.71:1 on
  the white card, which is Google's own mark on Google's own white button.
  The web preview loads the 1x file whatever the density; a phone takes 3x.
  OTA: assets and JavaScript only.
- THE SIGN IN FLOW, THIRD PASS, 2026-11-26. The owner, reading the second pass
  on a phone: "Must be premium feeling! This look really bad and generic!" The
  cause was the second pass itself: it kept the mock's structure and left out
  its colour (the deep teal corner shapes, the deep waves) as "AI tells", so
  what reached the phone was grey, white boxes and navy, with pale waves that
  fell below the fold. TASTE IS THE OWNER'S: from a mock, keep everything a
  measured rule does not forbid. Now taken from the mock: deep corner art
  (a ringed navy to teal disc with a mint lens, from `tools/make-app-marks.py`,
  ending above the headline so no text ever sits on it), deep waves fully
  visible at 393 x 780 (the owner's phone, measured), a larger lockup (new
  `type.brand`), the "Subscription tracker" / "Abo Tracker" label with an ink
  rule, the tagline on sign in too, icon fields, a raised Google button, an
  arrow on the main button, "New to Trimio? Create account", and a feature row.
  STILL LEFT OUT, each for a rule rather than taste: green text and green icons
  (mint only for good news, approved 2026-11-12, test enforced; mint lives in
  the art, as on the launch screen), and "Your data stays private" (not true
  of a list kept on a server; the row says "No bank login", which is, and
  `__tests__/auth-art.test.js` keeps a privacy promise out of it). Two web
  preview traps met: an Image with width 100% and aspectRatio drew at the
  file's own height (240 dp), so the waves now get an explicit height; and a
  text input would not shrink below its natural width, so the fields carry
  `minWidth: 0`. JavaScript, locales and assets only: OTA.
- THE SIGN IN FLOW, FOURTH PASS: THE BRAND PANEL, 2026-11-26. The owner read
  the third pass on a phone as too full ("Can we do it better to not
  oversaturate the people before they even enter?") and asked for ten
  directions; ten were drawn as HTML mockups with the real fonts and art, and
  the owner left the pick to Claude ("Choose the one that you know is the best
  option"): number 3, Brand panel. Sign in and sign up now open on a navy
  stage (`AuthStage` in components/AuthHeader.tsx, the art from
  `tools/make-app-marks.py`: `stage.png`, rings, and `stage-lens.png`, the mint
  lens, kept apart so it can stand a measured distance above the headline; drawn
  into the stage it sat at a fixed height and the German headline ran into it at
  360 x 640) with two buttons under it and one link. "Continue with email" folds
  the stage and shows the form in place, with a back arrow and Android's back
  button to unfold it. ONE SCREEN WITH TWO STATES, NOT A NEW ROUTE, on purpose:
  five suites pin behaviour in app/login.tsx and app/register.tsx (current vs new
  password, the "already" check, the length message), and the root layout's
  auth group would have bounced a new route back to login. The status bar takes
  `STAGE.top` on those two screens (lib/theme.ts `STAGE`, which
  `auth-art.test.js` ties to the generator's colours). Gone: the corner art, the
  label, the feature row, the "or" divider. JavaScript, locales and assets
  only: OTA.
- THE BRAND PANEL IS ON A PHONE, 2026-11-26, read off the owner's screenshots:
  Build Info `Update ID: 01a21907-7a5c-7331-975c-005e73f06f46`, `Update
  published: 2026-11-26T18:04:10.204Z`, `Embedded launch: false`, build 42,
  runtime 1.0.1; a new id and a later time than `01a2189b` (16:06:44Z). The
  sign in screen on the phone matches the preview: navy status bar running into
  the stage with no seam, the lens clear of the headline, two buttons and the
  link. Baseline `a3ae08c6` (the panel exists only from there, and master held
  nothing later). The email step was not in the screenshots.
- THE PASSWORD EYE WAS BACKWARDS FOR ANDROID, 2026-11-26, the owner on the
  email step: "the eye works in reverse". The icon showed the action (open eye
  while hidden); Android's own fields show the state (crossed while hidden,
  open while visible), and that is what people read. Flipped on sign in, sign
  up and forgot password; the accessibility labels keep naming the action.
  `__tests__/password-eye.test.js` pins it (negative tested on the old order).
  The email step itself read fine on the phone.
- THE PLAY SCREENSHOTS, SECOND SET, 2026-11-26, at the owner's request ("Can
  you create and send me a better screenshots for Google play?"). Re-shot from
  the real app on current master (local PostgreSQL, the real backend, the web
  preview), composed in the Brand panel look: the navy stage and rings behind
  each frame, the mint lens behind the phone, 92 px Montserrat Bold captions, an
  880 px phone, the light ground kept for the last frame so the set has rhythm.
  THE FIRST FRAME CARRIES THE REAL REMINDER, in the app's own words
  (`renewTitle`, `renewBody`, `toLocaleDateString`): "Netflix Standard renews in
  3 days, $19.99 will be charged on 11/29/2026." For that to be true of the
  picture, the demo data now renews Netflix in exactly three days (the default
  lead), so the dashboard under the notification says the same. Captions mostly
  kept (each claim was checked in the first set); changed: the first frame's
  line ("A reminder before every renewal and before every free trial ends") and
  the paste frame ("Paste the email, skip the typing" / "Mail einfügen, nicht
  abtippen"). Copy checker clean; captions 5.85:1 or better. UPLOAD AFTER THE
  2026-12-08 READ of the listing text pasted 2026-11-10: screenshots changed
  inside that 28 day window would make it unreadable, at a traffic where it is
  only a direction anyway.
- THE WHOLE PHONE IN THE PLAY SCREENSHOTS, 2026-11-27. The owner, viewing the
  second set on a phone: "doesn't look full size, they are cut", then "should
  be the whole phone without leaving anything out". Two causes. The overview
  sent first joined all twelve frames into one wide image, which a phone viewer
  shrinks and crops, so the frames were then sent one by one. And each frame ran
  the phone off the bottom edge on purpose, to show the screen larger; that read
  as cut. Now the phone stands whole in every frame (620 x 1380 px, gesture bar
  included) with the app's complete screen inside, tab bar included, and the
  reminder notification sits inside the phone over the status bar and the app
  bar only, as Android shows it, leaving the greeting and the total visible.
  `compose.js` refuses a raw screen that is not 1170 x 2532 (it would crop or
  stretch) and steps a headline down from 92 px until it fits above the phone.
  The cost, said to the owner: the app's own text is smaller in the store.
- THE UPDATE POPUP WAS ALREADY BUILT AND SWITCHED OFF, found 2026-11-27 when the
  owner asked for one ("There should be an announcement to the clients in order
  to know that there is an update"). `components/UpdateAvailableModal.tsx` has
  asked the server (`appVersion.check`) on every launch since before build 40,
  and opens Google Play; the server answers `MIN_ANDROID_VERSION_CODE` from
  Railway, which was never set, so 0 and never shown. Made fit to switch on:
  "Later" only closed it, so an older phone would have been asked at EVERY
  launch; now "Later" and Android's back button hold three days per build
  number (`lib/update-prompt.ts`, `__tests__/update-prompt.test.js`, negative
  tested), an unknown build is never asked, and the copy reads "Update Trimio:
  A new version is on Google Play with the latest improvements and fixes."
  instead of a warning that the app might stop running smoothly. SWITCHING IT ON
  is the owner's: Railway variable `MIN_ANDROID_VERSION_CODE=42`, after this
  reaches phones by `eas update`. Recommended now, for one concrete reason: the
  age signals module is only in build 42, and the age rules start 2027-01-01.
  NOT BUILT, said to the owner: an "update ready, reopen the app" notice for
  over the air updates (they apply on the next cold start by themselves, and a
  "Restart now" button needs `Updates.reloadAsync`, banned since the SIGBUS),
  and a "what's new" card (possible, needs the owner's words for each one).
- WHAT'S NEW, 2026-11-27, at the owner's word ("Yes, make the what's new popup
  too"). `lib/whats-new.ts` holds one announcement (id, date, lines whose words
  live in both locale files under `whatsNew`); `UpdateAvailableModal` shows it
  once, as a card with an icon per line and "Got it". THE RULES THAT KEEP IT
  FROM BEING A NAG: only signed in, on the main screens, after the launch screen
  has gone; never in a launch where the Play prompt asked; never twice (the
  seen id is stored, and a phone that cannot store it is not shown it at all);
  never to a phone INSTALLED on or after the announcement date, read from
  Android itself (`expo-application` `getInstallationTimeAsync`, in build 40),
  since the server does not send a sign up date; not after 45 days. Both
  notices now also wait for the launch screen (`ready`), where the Play prompt
  used to open over it. THE FIRST ANNOUNCEMENT, every line checked against the
  app's own strings: a fresh look from the launch screen to sign in; mark a
  subscription as cancelled and see what you keep each year; no connection, the
  list still opens and new subscriptions are added once back online. Seen in the
  web preview in English, German and dark mode, and gone after "Got it" and a
  reload; the preview copy had to pretend an old install date, since a browser
  has none. `__tests__/whats-new.test.js` (negative tested on the old popup).
  TO ANNOUNCE THE NEXT THING: new id and date in `lib/whats-new.ts`, its lines in
  both locale files. JavaScript and locales only: OTA.
- THE CALENDAR PUT EVERY DATE UNDER THE WRONG WEEKDAY, 2026-11-27, the owner's
  phone screenshot ("doesn't look correct, and Saturday doesn't show anything").
  `MonthCalendarGrid` laid the month out as ONE wrapping row of cells
  `${100 / 7}%` wide. Android rounds each cell to whole pixels, seven of them
  came out a pixel wider than the row, the seventh wrapped, and every row held
  six days: the Saturday column stood empty and 27 November, a Friday, sat under
  Tuesday. The web preview does not round that way, which is why every
  screenshot from it looked right, the Play screenshots included. Now each week
  is its own row of seven `flex: 1` cells, which cannot wrap on any screen.
  `calendar-grid-geometry.test.js` pins the rows and checks 24 months split into
  whole weeks for both week starts (negative tested on the old grid). OTA.
- WHAT'S NEW SHOWED WITH NO INSTALL DATE, 2026-11-27, my own fix of my own code,
  caught by the web preview: `getInstallationTimeAsync` came back empty there,
  and `new Date(null)` is 1970, so the card counted an unknown install as an old
  one. A phone does report the date, but unknown now stays unknown (null, the
  epoch or a failure); four cases in `whats-new.test.js`, negative tested.

- THE NAVY STAGE ON THE MAIN SCREENS, 2026-11-28, phase 1 of the owner's "make
  it premium, in flow, for each part of the app" (approved: "Yes, do it").
  `components/ScreenStage.tsx` is the sign in flow's stage made general: the
  white Tabs title bar is gone (`headerShown: false`), and Dashboard, Calendar,
  Stats, the subscription list and Settings each open on the navy panel with
  their name and one figure in STAGE ink. The status bar takes STAGE.top on
  `(tabs)` too. No new money math: each stage shows a figure its screen already
  computed (the list reads the dashboard's cached summary). Coloured states
  (budget over, warnings) stay below the stage, on the ground their colours were
  measured on. Calendar's label became "Total for November" rather than "Due
  in", since on the 28th most of the month is already charged. The what's new
  card moved to id 2026-11-28 with the look line covering both. Six structural
  tests moved to the new layout; `auth-art` now requires a stage on every tab
  (negative tested). Previewed EN/DE, light/dark, first run, budget, Month.
  Known and left: the budget bar turns amber at 70% while its text says "On
  track" until 80% (two thresholds in index.tsx), cosmetic.

- THE NAVY STAGE REACHED PHONES, 2026-11-28. Build Info off the owner's build 42
  phone: `Update ID: 01a22103-510d-7de8-8151-c88973ffed00`, published
  `2026-11-28T07:16:35.213Z`, embedded launch false, runtime 1.0.1, "You are on
  the latest version". Master had `c99c4cf9` from 06:59:14Z (the Checks run on
  the master push), nothing after it, so that is the baseline, and with it the
  calendar weekday fix (`d2e218d0`) is finally on phones. The 2026-11-27 what's
  new card was never published on its own, so no phone sees its lines twice.

- THE NAVY STAGE ON THE INNER SCREENS, 2026-11-28, phase 2 (owner: "Go with
  phase 2"). One change reaches all fifteen: the stack's white title bar is now
  `StageHeader` (components/ScreenStage.tsx), the stage compact with the back
  arrow and the screen's name, set once as `header` in app/_layout.tsx, so a new
  screen gets it for free. The arrow shows only when there is somewhere to go
  back to, as the native bar did. Subscription details hides the bar and opens
  on its own stage (name, cycle, price in the row's currency, the logo beside
  it) in every state, so it never jumps from bar to stage. The status bar is
  now STAGE.top everywhere except onboarding and forgot password.
  `auth-art` fails if a stack screen loses its bar without bringing a stage
  (negative tested by dropping upgrade's). Previewed all fifteen, EN light and
  DE dark, reached by tapping through as on a phone.

- PHASE 2 REACHED PHONES, 2026-11-28. Build Info off the owner's phone: `Update
  ID: 01a2213b-52cb-7411-b939-490674154594`, published `2026-11-28T08:17:45.675Z`,
  embedded launch false. Master had `0906ee0d` from 08:04:33Z, nothing after, so
  that is the baseline. The owner noticed no what's new card this time: correct
  by design, since the card is shown once per id and phase 2 reused 2026-11-28
  (said in the report before the publish). An announcement shows again only
  with a new id in `lib/whats-new.ts`.

- EVERY UPDATE IS ANNOUNCED, the owner, 2026-11-28, after phase 2 reached their
  phone with no card: "once an update is there, should be visible for the people
  in order to be up to date always". `lib/whats-new.ts` now holds a list,
  `ANNOUNCEMENTS`, newest first, and `whatsNewFor` shows ONE card with every
  entry the phone has not seen (only those it had the old version for, none
  older than 45 days, five lines at most, each line once), then remembers the
  newest id. Phones that already saw the 2026-11-28 card see only what came
  after. The first new entry is phase 2 ("Now every screen has the new look").
  `needs_native_build.py` prints NO WHAT'S NEW ENTRY when a publish ships app,
  component, lib, locale or asset files without touching `lib/whats-new.ts`;
  checked on c99c4cf9..0906ee0d (warns) and a docs only gap (silent). Tests
  negative tested by showing seen entries again.

- A DEEP AUDIT, 2026-11-28, at the owner's request ("see if something needs to
  be fixed, implemented or improved"). Scope: every code change since the
  2026-11-17 audit (`1f6b2198..a915a622`, 32 files, the per session tokens,
  RevenueCat erasure, Age Signals, both redesign phases, the update prompt and
  what's new), read by the code-review skill at high effort, every finding
  re-checked against the code first; plus the repo's own checks.
  FIXED, one commit each: `48bd00eb` THE ASK-FIRST HOOK LET COMMON FORMS
  THROUGH (eas after `VAR=1`, indentation, `pnpm exec`, inside `bash -c` or a
  heredoc fed to a shell; `git push -fu`; update_trigger turning a task back
  on; /loop), all measured silent before, asking after, mentions still silent.
  `df2efffe` the email form had no link to the other screen (a dead end when
  Google is unavailable), and the keyboard's Go key could send twice.
  `e673c85b` a logout after an hour idle left the session its own refresh
  rotated in live for 90 days. `99bb77c2` four small defects in today's
  screens (what's new dated to the minute, a cut short decision retried, the
  list's pull refreshing the stage total, no navy strip over +not-found).
  `d978fc31` the budget bar's colour now changes where its words do (80%,
  100%). Each negative tested against the code before it.
  CHECKED CLEAN: backend production dependencies 0 advisories; no secret shape
  in the range; the payment findings deferred in September (F01, the restore
  error) were fixed in October; the refresh controls that set `colors` set
  `progressBackgroundColor`; no screen depends on the header's height.
  LEFT, WITH REASONS: the shared daily ceiling on verification emails can be
  spent by bogus signups, but it was a deliberate trade to protect the Brevo
  account, and an unverified account uses the whole app (verification only
  gates the referral reward). The app's 8 production advisories are 7 in
  build tools that never reach a phone and decode-uri-component under
  react-navigation's query-string, whose fix is an ESM major query-string 7
  cannot load: it goes with the SDK upgrade.
  STILL OPEN FROM 2026-11-17, now the most important: THE PRIVACY POLICY TEXT.
  Measured today: it puts Sentry in the United States while the app's DSN is
  `ingest.de`; Expo (EAS Update, which sees every phone's IP) and
  api.frankfurter.app (exchange rates, lib/currency-store.ts) are unlisted; it
  is dated 4 September. Legal copy that deploys on push, so it waits for the
  owner's yes on a draft.

- THE AUDIT FIXES REACHED PHONES, 2026-11-28. Build Info off the owner's phone:
  `Update ID: 01a22189-acd0-7f01-a641-3a8b9277e6f6`, published
  `2026-11-28T09:43:20.528Z`, embedded launch false, runtime 1.0.1. Master had
  `0b27b320` from 09:36:16Z (the master push's Checks run), nothing after, so
  that is the baseline. The owner also said "Done" to setting
  `MIN_ANDROID_VERSION_CODE=42` in Railway; a sandbox cannot read Railway, so
  that rests on their word until `/api/trpc/appVersion.check` is read.

- THE PRIVACY POLICY, RE-CHECKED, 2026-11-28, after the owner asked whether it
  really needed the pass the 2026-11-17 audit (and this morning's) urged. Read
  line by line against the code: TWO OF THE FIVE WERE NOT ISSUES. "Sentry,
  United States" while the app's DSN is ingest.de: Sentry is a US company and
  stating a transfer with SCCs that may not happen is over-disclosure, which
  harms nobody. "Export to every tier": section 11 states the Art. 20 right,
  which is exercised by email and cannot be paywalled; the in-app CSV being
  Premium does not contradict it. STILL OWED, small, none urgent: the win-back
  email is not mentioned at all, and Art. 21(4) wants the right to object to
  direct marketing stated explicitly and separately (latent: it only reaches
  is_paid users who cancelled, with an unsubscribe in every mail); Expo (every
  update check) and api.frankfurter.app (lib/currency-store.ts, straight from
  the phone) receive IP addresses and are not among the listed recipients;
  section 2 omits the name, the Google account id and the language. Three
  sentences a language, plus the date. This morning's report called it the
  most important open item; it was not, and was corrected the same day.

- THE PRIVACY POLICY ADDITIONS, 2026-11-28, at the owner's "do it if it actually
  needs to be done", after the re-check above. `76d4ed93`, additions only, the
  app's English copy, the served English and `backend/legal-de.json` alike:
  section 2 names the account name, app language, Google identifier (with the
  name and email Google shares) and referral codes, and says servers process
  IP addresses without storing them (true: only the in memory rate limiters
  read `req.ip`); section 3 and 4 the one win-back email, its basis (Art.
  6(1)(f), direct marketing to customers); section 11 the right to object to
  it, stated as its own sentence (Art. 21(4)); section 5 Expo (app updates,
  US) and that the phone asks api.frankfurter.app directly; section 6 Expo
  among the US transfers. Dated 28 November in all three places.
  CHECKED: all 18 sections identical word for word between app and server
  (compared by evaluating both arrays, since `check-legal-sync.py` compared
  only the first 60 characters, now whole sections in `27e56d68`, negative
  tested); both pages rendered by the real server with the new text; a single
  quote in the new section 5 broke server.js and `node --check` caught it
  before anything ran. The review-fixes guard that keeps rate fetching off the
  server banned the word "frankfurter" and now bans a request to it instead
  (negative tested with a fetch). A What's new line ("names every service")
  keeps section 17's promise to say so in the app.
  OWNER TO CONFIRM: that Expo's terms include a data processing agreement, as
  section 5 says of every provider listed there.

- EXPO TWO FACTOR IS ON, 2026-11-28, the owner's report ("the 2FA on Expo is
  done"). It mattered most of the open account items: Play's upload key lives
  in Expo's keystore. Left: Codemagic, Claude, ChatGPT, RevenueCat,
  cron-job.org. The same message reported the privacy policy publish
  (`a4352b5c`) done; it waits for a Build Info screenshot before being
  recorded as on phones.

- THE PRIVACY POLICY PUBLISH, READ, 2026-11-28. Build Info off the owner's
  phone: `Update ID: 01a221e3-6bde-74ab-a3fa-b80c3b62817c`, published
  `2026-11-28T11:21:22.142Z`, embedded launch false, runtime 1.0.1. Master had
  `a4352b5c` from 11:00:30Z (the master push's Checks run), nothing after, so
  that is the baseline: the app's copy of the policy and its what's new line
  are on phones.

- TWO FACTOR, WHERE IT EXISTS, 2026-11-28. The owner could not find it in
  Codemagic and did not know where it lives in Claude, ChatGPT or cron-job.org.
  Looked up rather than remembered: NEITHER HAS A TWO FACTOR SWITCH of its own
  in Codemagic (its docs say enable MFA at the OAuth provider, GitHub or
  Google; email sign in already sends a one time code) or, as far as Anthropic's
  help pages show, in Claude (sign in by emailed code or Google). Both are only
  as safe as the Google or email account behind them, so that account's
  two step verification is the highest value step left. ChatGPT: Settings,
  Security, Multi-factor authentication. cron-job.org: Console, Settings, add
  an MFA device (it fires the reminder emails). RevenueCat: the owner thinks
  it is on, to confirm in the account settings.

- TWO FACTOR ON EVERY ACCOUNT, 2026-11-29, the owner's report ("Done all of
  them"): ChatGPT, cron-job.org, RevenueCat confirmed, and two step
  verification on the Google or email account that is the only protection for
  Codemagic and Claude. With Expo's the day before, the 2FA item on the owner's
  dashboard list is closed. Not read from here: a sandbox cannot see any of
  these accounts.

- SCREENSHOTS READ AS TEXT, 2026-11-29, the owner's request: read screenshots
  "using the less amount of tokens, or even no token at all". The honest part
  first: an image the owner attaches costs about width x height / 750 tokens
  (a phone screenshot, about 1,500) THE MOMENT IT ARRIVES, so nothing run
  afterwards makes it cheaper. What can be cheaper is what the owner sends and
  what a session looks at of its own making.
  `tools/read-image.py` does three things. `IMAGE`: Tesseract OCR, English and
  German, two passes (dark on light and inverted, because every screen opens
  on the navy stage) merged by position. `--build-info IMAGE|-`: the Build Info
  fields from a screenshot or from shared text on stdin, then NEW, SAME, OLDER,
  EMBEDDED or UNREAD against the update the Current state records, and with
  `--baseline` the last master push before the publish time. `--look IMAGE
  --crop L,T,R,B`: a smaller crop and what looking at it costs.
  MEASURED on the owner's four Build Info screenshots of 2026-11-28: all four
  ids read exactly, the verdicts right (one SAME, three OLDER), and the
  baseline for bac906ff came out `c99c4cf9`, the answer worked out by hand.
  The first pass read a final `f` as `T` on one; guessing letters back was
  rejected because a wrong guess turns a SAME into a false NEW, so the id line
  is read again with only hex characters, six ways, and kept only when four
  agree. An id it cannot read says UNREAD, never a made up id. A preview
  screenshot read as text cost about 69 tokens against about 1,498 as a picture;
  a `--look` crop at 360 wide, about 168. It CANNOT read the smallest grey
  labels on the navy stage ("Monthly"), and colour and layout are not text.
  Tesseract is not kept between sessions: `apt-get install -y tesseract-ocr
  tesseract-ocr-deu`.
  THE CHEAPEST READ IS NO IMAGE AT ALL, so Help & Support got a SHARE BUILD
  INFO button: Android's own share sheet (React Native's `Share`, no native
  module, so it rides an update) with every line the panel shows, in order.
  About 150 tokens instead of 1,500, and it is the app's own values rather than
  a retelling, so the rule that a publish is confirmed by a screenshot now
  reads "a screenshot or its shared text". `__tests__/read-image.test.js` pins
  the verdicts, the noisy OCR cases, and that the shared lines equal the
  panel's labels (negative tested: dropping "Reminder channel" fails it). The
  button reaches phones with the next publish, announced in What's new.

- PART 7 ON INSTAGRAM, 2026-12-01, at the owner's "Post the part 7 on
  Instagram please" (an earlier try the same day, on "if more, post just one",
  was refused by the session's safety check until the owner named the reel).
  https://www.instagram.com/reel/Dga-GlXvmPz/, media id `18031354949698933`,
  container `18136039423814741`, `isAiGenerated: true`, the review page
  caption verbatim; file from upload `08e0bbd0-...` downloaded back, 4,557,766
  bytes, `1da345bb`, matching. Read through vidIQ first: Part 7 public on
  YouTube since 2026-11-26T06:58Z, the German Amazon reel since 2026-11-28.
  The announcement (`lgSW8rKscgk`, public) is the only reel not on Instagram.
  A reel this file had no record of, "Eleven quiet months, then one charge"
  (`DgVUp-iBHAo`, 2026-11-29 17:05Z), was posted by the owner through Tryholo.
- THE REELS SEND NOBODY TO THE STORE, 2026-12-01. The owner: "just 1 download
  after all of this so far". Instagram's own account numbers for the last 30
  days, read through vidIQ: 2,571 views, 1,845 accounts reached, 9 profile
  visits, 0 website link taps, 8 followers. So the leak is the first step,
  watching to visiting (0.5%), and nothing reaches the link at all. The 13 Dec
  bar's first half is met (Part 2 at 750 YouTube views; two Instagram shares,
  two saves) and that is the lesson: views, shares and saves were the wrong
  bar, the link tap half is at zero. Where the one install came from is not
  known: Play Console's acquisition report by source answers it.
- BACKUP RESTORE TEST WRITTEN UP, 2026-12-01, the owner will run it and wants
  help: `docs/backup-restore-test.md`, pg_dump of the live database into a new
  scratch Postgres service, counts compared, both deleted after. Rehearsed on a
  local PostgreSQL 16. Railway's documentation does not resolve from a cloud
  session, so whether the Backups tab's Restore replaces live data in place is
  UNREAD, and the page says not to press it.

- YOUTUBE, MEASURED 2026-12-03, @gettrimio from 2026-11-14 (YouTube Analytics
  through vidIQ). About 1,617 views, 1 subscriber gained, 0 shares. By source:
  Shorts feed 1,037 views, 59% watched on average; YOUTUBE SEARCH 537, 81%
  watched. The named search terms are almost all "how to cancel X": "how to
  cancel youtube premium free trial" 31, "how to cancel youtube premium
  subscription" 19, "cancel youtube premium" 9, "amazon prime kündigen" 6.
  By video: Part 2 (gym) 750, YouTube Premium trial 396 (86% watched), Amazon
  EN 112, then the story parts falling away (Part 5 70, Part 7 46, Part 8 32,
  Part 1 20, Part 6 9, the friend 3). READING, medium confidence on so small a
  sample: search brings the people who have the problem and they watch to the
  end, the series loses viewers part by part. The format that matches search
  is one service per Short, titled the way it is searched, the real guide on
  screen, no generation credits. A Short carries no tappable link, so even
  this path ends in "search Trimio on Google Play".

- HOW-TO VIDEOS, 2026-12-03, at the owner's "Go, do the shorts and the long
  video but I'll let you know when. This needs to be great", and "are you able
  to ... create a new video using the ones that we have in order to cut
  significantly the amount of token used?". Four made, none posted: Disney+
  (EN Short, 25.4 s), Spotify Premium (EN Short, 24.6 s), Netflix (DE Short,
  32.3 s) and YouTube Premium (EN, 16:9, 62.5 s, a tappable tagged Play link in
  the description). All the real app, no generation credits, every step the
  guide's own text read from `lib/cancellation-guides.ts`.
  THE TOKEN ANSWER: `tools/reels/howto/` makes a Short and a long video from one
  recording, so the next service is two commands, and the checks are text: one
  frame a second through `tools/read-image.py` grepped for apple, iphone, app
  store (145 frames, zero hits; negative tested on the guide still, which it
  catches). Contact sheets at 180 px a frame for layout.
  `make-cut.py` gained `side` (16:9, screen left, step right) and highlighted
  stills for `reframe`; `test-make-cut.py` covers both (7 refusals, 5
  acceptances). FOUR FIRST RENDER MISTAKES, all fixed in code before the owner
  saw anything: the tap flow showed the guide's Apple note (now cut on the
  press), the tap happened below the fold, German Netflix pushed its caption
  under the platform's buttons (make-cut refused it), and a 34 s Short.
  vidIQ RAN OUT OF CREDITS mid keyword check: Disney+ measured (about 7,700 a
  month, competition 43), Spotify and German Netflix titles unmeasured. No paid
  vidIQ call until the owner tops up. Review page version 24.

- A VIDEO MADE IN CODE, 2026-12-03, at the owner's "Yes please" to a test of
  three.js instead of Higgsfield: `tools/reels/motion/`, a 3D phone carrying the
  real subscription list while five real rows count the year up to €767.40.
  16.6 s, rendered here in about a minute, no credits, no AI label. On the
  review page (version 25), not posted. The test: beside the how-to Shorts,
  watch percentage and views against the sketches' median (about 40 views,
  about 55% watched) after two weeks.
- ADVICE GIVEN THE SAME DAY, asked "how would you do it if you were me": a
  month of no new building, used to learn whether people with the problem
  install and pay. Week 1 the free reads (Search Console, Play Console visitors
  and conversion, PostHog weekly return, the admin funnel, five conversations);
  weeks 2 to 4 one intent channel (Play search, more guide pages, the how-to
  videos) and a €100 to €150 Google App campaign in Germany, which would
  replace the settled "boost a proven organic clip first" because no clip is
  proven (the owner's call, not made). Day 30 bars: 10+ intent installs a
  week, or the paid test at €2 or less a install with 1 in 15 trials paying;
  under 10 installs in all and over €4 a install means rethink. A
  recommendation only: nothing was decided.
- THE ADVICE ABOVE WAS RETHOUGHT THE SAME DAY at the owner's "Rethink the plan",
  and four parts were wrong. (1) THE PAID BAR: "€2 or less a install" is not a
  reason to keep paying. At about 3% of installs paying about €21 a year after
  Play's cut, an install is worth roughly €0.60 to €0.80, so ads only pay back
  under about €0.70 a install; the paid test measures conversion, it is not a
  channel. (2) THE PAYWALL: the free tier already carries the core job (five
  rows, push reminders, the trial tracker, every cancel guide), so the one hard
  reason to pay is the sixth row. The first number to read is `atFreeLimit` in
  `/api/admin/funnel` (how many accounts hit five). Few at five means the free
  tier caps revenue whatever the marketing does, and that is the owner's call
  to reopen; many at five who do not pay points at the offer (Tilla's $2.99
  lifetime). (3) ORDER: fix the store page and first session BEFORE any blog or
  community outreach, which is usually one shot. (4) Mydealz dropped (freebie
  hunters), English how-to Shorts kept (free now), and no pitch may say where
  the owner is based: unknown here.

- THE CODE MADE VIDEO ON YOUTUBE, PRIVATE, 2026-12-05, at the owner's "Yes
  YouTube!" (after "you can post the video done with code" named no platform,
  so the draft was shown and the platform asked for first).
  https://www.youtube.com/watch?v=1YMYYqw2TTE, @gettrimio, Howto & Style,
  title "What do 5 subscriptions cost you in a year?", the review page's
  description. Upload `a6e84a2c-3009-4848-8a53-4156f74bb63d` (1,646,015 bytes,
  `ce5cea57`, downloaded back and matching), post `1a917971-...`. No AI label:
  nothing in it is generated. The owner makes it public; Instagram after that.
  The owner's own read the same day: "Look more as an ad than a normal video".
- THE NORMAL POST CUT, same day, at the owner's "Yes, make the normal-post
  version": `total.html?v=native`, 16 s, the question alone on the first frame
  (read back as text from frame 0), the phone only as the payoff, no end card.
  On the review page (version 26) beside the ad cut. Not uploaded: it needs the
  owner's yes naming the platform. Plan: the normal cut goes public and is
  measured; the ad cut stays private for the paid test.
- THE NORMAL POST CUT ON YOUTUBE, PRIVATE, 2026-12-05, at the owner's "Yes
  YouTube!": https://www.youtube.com/watch?v=kJrlzJqo7zw, @gettrimio, Howto &
  Style, the same title and description as the ad cut. Upload
  `1def4933-d201-46b1-9625-42afcee4b6a5` (956,645 bytes, `e89cc092`,
  downloaded back and matching), post `7aeb8359-...`. No AI label. The normal
  cut is the one to make public and measure; the ad cut (`1YMYYqw2TTE`) stays
  private for the paid test.
- THE NORMAL POST CUT IS PUBLIC AND ON INSTAGRAM, 2026-12-05. The owner: "I
  just put this one (the one like a post) public!". Read before posting rather
  than taken on report, and without paid vidIQ credits: YouTube's oEmbed
  answers 200 for `kJrlzJqo7zw` (viewable) and 403 for the private ad cut
  `1YMYYqw2TTE`. Instagram was the only step left and the plan said so in the
  message before, the same reading as "the friend" on 2026-11-25.
  https://www.instagram.com/reel/DgkUWJxoCtA/, media id `17995965624063716`,
  container `18136623298814741`, account `29062187126774065`,
  `isAiGenerated: false` (nothing generated), the review page caption verbatim,
  file upload `1def4933-...` (`e89cc092`). The measure, in two weeks: the share
  who keep watching against the sketches.

- EPISODE 2 AND THE SESSION HANDOFF, 2026-12-05. The owner rejected the how-to
  videos ("nothing to post like this ... it needs to be something different")
  and asked for the next video as a director would: "Your free trial ends in 3
  days" (`tools/reels/motion/trial.html`, 16.8 s), the first video's recipe with
  tension instead of surprise. On the review page (version 27), not uploaded.
  The same message asked for a `handoff.md` like one in an Instagram reel
  ("do this in case we don't have it already"): we had the parts (Current
  state, this file) but no single "where the work stands" for the next session.
  `docs/handoff.md`, six sections, pointed at from CLAUDE.md and pinned by
  `__tests__/handoff.test.js` (negative tested: a renamed section fails it).
- EPISODE 2 ON YOUTUBE, PRIVATE, 2026-12-05, at the owner's "Yes YouTube! I
  like it, but still looking like an AD, but is ok":
  https://www.youtube.com/watch?v=UF-vAfdNFFA, @gettrimio, Howto & Style,
  title "YouTube Premium free trial ends in 3 days? Don't pay €179.88 a year",
  the review page's description. Upload `f012aae1-908e-4ede-adb9-71c069de9032`
  (1,003,521 bytes, `7af06879`, downloaded back and matching), post
  `41667e63-...`. The third vidIQ upload that day (the free plan's limit). No AI label.
  THE SAME MESSAGE: "i need to be able to download the videos as well when you
  send it to me to review it". The review page's older reels had a Download
  button (the `downloads` capability); the seven added since 2026-12-03 did
  not. All seven have one now (version 28), and the rule in CLAUDE.md and
  trimio-social says every review video gets one.

- THE SOCIAL PLAN AND THE FIRST CAROUSEL, 2026-12-05. Asked as a social media
  manager what to post: the voiced money-moment series (the owner records,
  English for now), "comment a word and get the link in a DM" on every post
  (Instagram links are tappable only in DMs: the fix for 0 link taps), one
  saveable carousel a week and one founder post a week; stop sketches, static
  explainers, ad polish and "link in bio" alone. Targets in 4 weeks: profile
  visits 9 to 50+, DM links 10+, shares plus saves 20+, 3+ Instagram installs.
  Then "can you actually create content for instagram, that doesn't look bad,
  AI Slop": `tools/reels/carousel/`, "Before you cancel subscriptions, check
  these 6 things", every tip from the app's own guides with its source named,
  the real YouTube step as proof on slide 7. Tip 4 was rewritten before the
  owner saw it ("cancel near the end" is risky advice). On the review page
  (version 29) with a Download button per slide; not posted. READ AS A
  JUDGEMENT, NOT AN OWNER RULE: "YouTube first" is about videos, so a carousel
  goes to Instagram alone.
- THE CAROUSEL, REVIEWED AND FIXED BEFORE POSTING, 2026-12-05, at the owner's
  "Yes, Instagram! but before, look the carrousels again". Four changes: a navy
  cover with the hook and a swipe cue (the light cover blended into the feed,
  and the 1 to 6 squares read as buttons); bigger type, vertically centred (the
  slides were top heavy); the end box rewritten as an instruction, not a fake
  button; the handle in every footer. The first re-render cut off the last
  slide's headline, so `render.js` now fails when text leaves its space
  (negative tested on that exact version: exit 1, slide 8 named). The posted
  files and caption are kept in `store-assets/social/2026-12-06-cancel-checklist/`,
  also because vidIQ's image upload host is blocked from a sandbox: the slides
  go to vidIQ by their public raw GitHub address instead (the repository is
  public on purpose).
- THE CAROUSEL IS ON INSTAGRAM, 2026-12-05: https://www.instagram.com/p/DgkbROnFj6A/,
  media id `18121752118807813`, account `29062187126774065`, post `5fe975e8-...`,
  8 JPEGs (quality 95) in slide order, the caption in the folder verbatim. The
  images reached vidIQ as raw GitHub addresses of commit `17f7be33` (vidIQ's
  own upload host answered 403 to the sandbox's proxy). No AI label: nothing
  generated. The test: comments saying CANCEL, and the DMs they lead to.
- THE FUNNEL READING AND THE FIRST RUN WALKTHROUGH, 2026-12-05. The owner's
  funnel paste (generatedAt 13:58Z): 41 signups all time (21 Google, 20 email),
  8 email verified, 12 added a subscription (29%), 3 at the free limit, paid 6
  (`is_paid`, which test purchases also set: Play Console Orders is the real
  count), trial started 5, trial paid 0; last 7 days 1 signup. The owner asked
  for a walkthrough of a brand new user. A fresh install in Chromium on the
  local backend, email path: 3 slides, a guess, Get started, Continue with
  email, Create account (7 taps); the empty dashboard shows six service tiles
  above the fold; a tile opens the form with name and price filled (Netflix
  Standard 19.99 USD); saving made it 9 taps from first launch. THE SCREENS ARE
  NOT THE LEAK ON THE EMAIL PATH. The Google path cannot be driven from here.
- GOOGLE'S PRE-LAUNCH ROBOTS WERE COUNTED AS SIGNUPS. Play's pre-launch report
  runs robot devices on every uploaded build, and Google's help (answer 9842757)
  says the crawler signs in by itself when an app offers Sign in with Google;
  developers report those accounts on `@cloudtestlabaccounts.com`. The funnel
  counted every row in `users`, so robots inflated signups and pulled the 29%
  down by an unknown amount. Fixed in `4561239c`: every count leaves them out
  and each window reports `excludedTestLab`. Measured on local PostgreSQL 16
  (one robot with a subscription, three people: 3, 3, excluded 1). Readings from
  before this deploy are NOT comparable with readings after it. If
  `excludedTestLab` comes back near zero, the hypothesis is dead and the leak is
  real: next suspects are the Google path and people expecting automatic
  detection ("No bank account and no inbox access. Only what you add.").
- FOUND IN THE WALKTHROUGH, NOT CHANGED, the owner's call (each ships over the
  air): the guess banner fires on the FIRST add, so "4-7" reads back as "You
  guessed 5. You actually have 1 subscription."; the renewal date sits behind
  "More options", so a first row gets one cycle from today without the user
  ever being asked, and the reminder, the product's one promise, can land after
  the real charge; the three bordered feature rows on the empty dashboard look
  like menu items and do nothing when tapped.
- THE DATES 2026-12-06 IN THIS FILE, CLAUDE.md AND THE HANDOFF WERE WRONG, written
  by this session for work committed on 2026-12-05 (commit times read). Corrected
  everywhere except the folder `store-assets/social/2026-12-06-cancel-checklist/`,
  which keeps its name because the posted raw links point at it.
- THE OWNER SAID "I WILL DO IMPLEMENT TRIMIO IN APPLE", 2026-12-05. Advice given,
  the decision theirs: the build after this one must be the Expo SDK upgrade
  either way (React Native 0.79 is past support, and App Store uploads need a
  current Xcode SDK), so do that first; read YouTube Studio's viewer operating
  system split before paying for anything; iOS needs the Apple Developer Program,
  Sign in with Apple beside Google (guideline 4.8), App Store products in
  RevenueCat, push credentials, an iOS Google client id (`googleIosClientId` is
  empty in app.json) and its own store listing. Only `ios.bundleIdentifier`
  exists today.
- THE OWNER DECIDED TO BUILD FOR IPHONE, 2026-12-05: "the iOS market is where
  most of the people that are asking for it ... it will be the key point to
  bring Trimio to the next level". New evidence against the earlier deferral
  (which knew of demand from the owner's circle, not where it sat): the people
  asking cannot install today. Advice moved from "not now" to "yes, in this
  order": the Expo SDK upgrade (a native build, ask first, with the
  runtimeVersion bump) and Apple Developer enrollment in parallel; the iOS code;
  TestFlight to the people who asked, as the test; then the App Store. Posts
  stay Android only until it is live.
  WHAT THE CODE NEEDS, read 2026-12-05: `lib/iap.ts` hardcodes RevenueCat's
  Google key (`goog_`) and Play product ids with the `:base-plan` suffix, so an
  iPhone build as it stands cannot sell. It needs the Apple key and App Store ids
  per platform, and those ids must contain monthly, annual or yearly, or
  lifetime, because `getPlanTierFromProductId` matches by substring. Sign in with
  Apple (guideline 4.8) needs a native module and a backend endpoint, and
  deleting an account must revoke the Apple token. `googleIosClientId` is empty;
  the new id also goes into Railway's `GOOGLE_CLIENT_IDS`. Notifications and the
  share sheet already branch on platform; the age module loads optionally, so it
  is absent on iOS, not broken. A sandbox has no iOS simulator: device testing is
  the owner's or the TestFlight testers'.
- THE SECOND CAROUSEL IS ON INSTAGRAM, 2026-12-06, at the owner's "create
  something like this again ... and post it on Instagram" (no CANCEL comment
  yet on the first, under a day old) and then "Yes, Post it!" on the exact
  draft: https://www.instagram.com/p/DgnniGSFOEW/, media id
  `18654443917004771`, account `29062187126774065`, post `8348f3ab-...`.
  "Found all your subscriptions? Check these 6 places": nine slides, the same
  look, `tools/reels/carousel/find-subscriptions.html`; the Google Play, PayPal
  and Amazon paths read that day from each service's help page; the proof is
  the real dashboard total of the demo account (five rows at checked DACH
  prices, €767.40 a year), cropped below the greeting so the demo name never
  shows. Images by raw GitHub address of `61cd20c1`; no AI label. The ask is
  Comment LIST, the second sample for the DM test beside CANCEL.
- WHAT IS NOT PUBLIC IS NOT PUBLIC ON PURPOSE, the owner, 2026-12-06: "The one
  that should be public, are public now, if there are no public, then is because
  I chose to do it so." Read the same hour through YouTube oEmbed: episode 1
  (`kJrlzJqo7zw`) and the announcement (`lgSW8rKscgk`) public, episode 2
  (`UF-vAfdNFFA`) and the ad cut (`1YMYYqw2TTE`) private. So a private upload is
  the owner's decision, not a step waiting on them: stop prompting for it.
- THE IPHONE ANSWERS, the owner, 2026-12-06: an INDIVIDUAL Apple Developer
  account (the owner's legal name shows as the seller on the App Store), the
  owner HAS AN IPHONE to test on, and MORE THAN 50 PEOPLE asked, people the owner
  knows. So the TestFlight gate measures use, not installs, because friends
  install out of politeness: at least 25 of them install, at least 15 add a
  subscription on day 1, at least 10 still open it in week 2 with 3 or more rows.
  Under that, pause before spending on the App Store launch. Enrollment is the
  owner's step (the Apple Developer app or developer.apple.com, the fee, then the
  approval email); the Expo SDK upgrade is the first code step, a native build,
  so its publish is asked first.
- FIRST RUN FIXES, 2026-12-06, at the owner's "Do it if, after rethink it, you
  still saying the same": the next billing date moved out of "More options" into
  the main form with a hint (left empty, the server takes one billing cycle from
  today), and the guess banner now names the range tapped and reads as progress
  ("You guessed 4 to 7. You've added 1 so far."). What's new entry
  `2026-12-06-renewal-date`; pinned by `__tests__/first-run-fixes.test.js` (its
  five assertions fail against the previous code). They reach phones with the
  next `eas update`, which is asked first.
  THE FIRST PUSH FAILED CI'S TYPE CHECK (`0c7fb66c`): two `setShowAdvanced(false)`
  resets were left behind, because the search for the removed state was
  case sensitive and "showAdvanced" does not match "setShowAdvanced". The new
  test had the same blind spot. A REMOVED IDENTIFIER IS SEARCHED CASE
  INSENSITIVELY. Fixed, the test now matches /showadvanced/i (it fails on
  `0c7fb66c`), and `tools/typecheck.py` ran clean in the scratch copy with every
  TypeScript file compared equal to the repo's.
- EPISODE 3 IS MADE, 2026-12-06, at the owner's "go ahead" (no recording came,
  so no voice): "Netflix went up $2 this year", `tools/reels/motion/price.html`,
  18.0 s. The rise was read that day from two sources: US Netflix Standard,
  $17.99 to $19.99 on 2026-03-26 (Tom's Guide, CBS News), and $19.99 is the
  catalogue's checked price (verified 2026-09-16). The payoff is the REAL
  Insights card of a USD demo account still tracking $17.99 ("Netflix Standard
  may have gone up in price"), so the claim is only what that card does: it
  compares the tracked price with the checked list; nothing watches Netflix.
  The first render put the price edge to edge on the tag; 168px fixed it. On
  the review page (version 31) with a Download button; title on "netflix
  subscription", Instagram caption READY, ask Comment PRICE. NOT POSTED: YouTube
  first, private, at the owner's yes naming the platform.
- EPISODE 3 IS SCHEDULED, 2026-12-07, at the owner's "Yes, schedule it!" on the
  exact draft (vidIQ post `cfd0c40c-...`, upload `03062dc0-...`, the file
  downloaded back: 1,122,584 bytes, `327dea8ea450c9dc`, equal to the render).
  YOUTUBE: uploaded to @gettrimio as https://www.youtube.com/watch?v=O9zObegHVw0,
  PRIVATE with a publish time of 13:30Z (14:30 Vienna), oEmbed 403 at upload.
  INSTAGRAM: a reel scheduled in vidIQ for 14:00Z (15:00 Vienna), no AI label.
  The owner chose YouTube going public by its own schedule rather than by hand,
  so the YouTube-first rule holds by half an hour. Scheduled is not live: read
  both after 15:00 Vienna before calling it posted.
- THE STORY LOOP IS THE RULE FOR EVERY VIDEO, the owner, 2026-12-07, from a reel
  about storytelling: "I need the videos to have and be like this. ( Not the
  style but what it says)". Four beats then the payoff: STAKES, QUESTION, FAKE
  (the expected answer turns out wrong), REHOOK, PAYOFF (the only beat that may
  name Trimio). `.claude/skills/trimio-social/references/story-loop.md` and
  `scripts/story_loop.py`; step 2 of "A reel, in order" in the skill. Negative
  tested: episode 3 as scheduled FAILS (no head fake, no re-hook, stakes of 19
  words), the rewrite passes, and five scripts broken one rule each all fail.
  The reel's "scientifically impossible to skip" is marketing: the measure stays
  the share who keep watching, and the comment keyword DMs for installs.
- EPISODE 3 SWAPPED FOR THE STORY LOOP VERSION, 2026-12-07, at the owner's "Ok,
  swap it ! We can see how it goes." v2 (`tools/reels/motion/price-loop.html`,
  22.0 s, upload `e9b2aec5-...`, 1,017,322 bytes, `564ad60814093671`, equal to
  the render): YOUTUBE https://www.youtube.com/watch?v=yBEeZ5W1iGU, private,
  public at 13:30Z by its own schedule; INSTAGRAM reel scheduled 14:00Z (vidIQ
  post `cfd0c40c-...`, publication `7c14d4f3-...`; the v1 slot `dacd364b-...`
  reads cancelled). Same title, captions and tags as v1.
  THE FIRST SWAP ATTEMPT LEFT V1 SCHEDULED: vidIQ answered "YouTube kept its
  video's publish time, so nothing was saved for it", while it HAD already
  cancelled the Instagram slot, so for a moment nothing was scheduled on
  Instagram and v1 (`O9zObegHVw0`) was still due public at 13:30Z. The retry
  went through with no issue, which by vidIQ's own description makes v1 private
  without its publish time. NOT READ FROM YOUTUBE: the lookup costs 5 vidIQ
  credits and there are none, and oEmbed answers 403 for private and scheduled
  alike. The owner checks `O9zObegHVw0` in YouTube Studio: Private with no
  schedule, or it goes public beside v2.
  V1 SET PRIVATE EXPLICITLY, 2026-12-07, once the owner had topped vidIQ up to 20
  credits ("Now you can"): `vidiq_update_video` on `O9zObegHVw0`, privacyStatus
  private, 5 credits. YouTube answered privacyStatus private, duration PT18S
  (v1; v2 runs 22 s), 0 views. The answer carries no publish time, and a
  scheduled video also reads private, so the schedule's removal is still
  inferred, not read. Free proof after 13:30Z: oEmbed 200 for `yBEeZ5W1iGU` and
  403 for `O9zObegHVw0`.
- EPISODE 3 V2 IS LIVE, read 2026-12-07 after 15:00 Vienna: YouTube
  `yBEeZ5W1iGU` oEmbed 200 (public), v1 `O9zObegHVw0` oEmbed 403 after its old
  13:30Z time, so its schedule really was removed; Instagram reel
  https://www.instagram.com/reel/DgpmRfWP95q/ (media id `18502755637110739`,
  publication `7c14d4f3-...` completed), no AI label.
- THE 2026-12-07 SECURITY AUDIT, against the 20 risks in a video transcript the
  owner uploaded, then rethought at the owner's ask: 5 not applicable, 12
  defended, 3 open and all low. No exploitable instance of any of the 20. At the
  owner's "Do all of the fix that needs to be done", in order:
  `40f6c801` pnpm overrides inside the major: cross-spawn 7.1.2, ws 6.2.7 /
  7.5.14 / 8.23.1, terser 5.51.4, node-forge 1.4.4. All build tooling, none in
  the Hermes bundle; `expo export --platform android` from the frozen lockfile
  built (9.74 MB); `needs_native_build.py HEAD~1`: OTA IS ENOUGH, 0 files ship.
  `pnpm audit --prod` after: critical 0. What remains crosses a major (tar,
  glob, image-size, fast-xml-parser, uuid, minimatch, decode-uri-component) and
  waits for the Expo SDK upgrade; decode-uri-component 0.2 to 0.5 may be ESM
  only, a launch crash, so no override.
  `61c937bd` backend: minimatch 11.0.11 (low, via @sentry/bundler-plugins, not
  called at runtime), `npm audit --omit=dev` 0; the `FROM_EMAIL` fallback moved
  from `noreply@trimio.app` (not our domain) to `noreply@subtrimio.com` (Brevo
  authenticated; Railway sets `SMTP_FROM`, so it never runs today); cancelled
  totals on `Object.create(null)`, defence only, since `resolveCurrency`
  whitelists codes (a `__proto__` row was stored as USD).
  THE AUDIT REPORTED A GAP THAT WAS ALREADY CLOSED: "PATCH /auth/profile has no
  name cap". `f2e5452c` added it on 2026-10-24, at the TOP of the handler; the
  audit read the UPDATE line further down and stopped. Read the whole handler,
  from its signature, before calling anything missing.
- WHAT req.ip HOLDS BEHIND RAILWAY is unknown, and every rate limit keys on it.
  `trust proxy` 1 takes the last X-Forwarded-For entry: right only if Railway's
  edge appends the client with no hop behind it. Railway documents neither and
  its staff have said both. `2f318b54` adds `GET /api/admin/proxy-probe`, behind
  the funnel's `x-cron-secret`, answering booleans and counts only, never an
  address. The owner runs, in PowerShell:
  `Invoke-RestMethod -Uri "https://subscription-trimmer-mobile-production.up.railway.app/api/admin/proxy-probe" -Headers @{ "x-cron-secret" = "<CRON_SECRET>"; "X-Forwarded-For" = "203.0.113.7"; "X-Real-IP" = "203.0.113.7" } | ConvertTo-Json`
  `reqIpIsMarker` true: the spoof became req.ip, every limit is bypassable, key on
  X-Real-IP if `realIpIsMarker` is false. `reqIpPrivate` true: req.ip is
  Railway's own hop, everybody shares one bucket. Both false: correct, change
  nothing. Do not change `trust proxy` from a forum answer, only from this
  reading. NOT YET READ.
- THE PROBE'S FIRST READING, 2026-12-07 evening, from the owner's PowerShell:
  `xffEntries` 2, `markerIndexInXff` -1, `xffPrivate` [false, false],
  `realIpPresent` true, `realIpIsMarker` false, `realIpPrivate` false,
  `reqIpIsMarker` false, `reqIpPrivate` false, `reqIpIsLastXff` true,
  `reqIpEqualsRealIp` false. Railway STRIPS a caller's X-Forwarded-For and
  OVERWRITES X-Real-IP, so neither can be spoofed. But it writes TWO public
  hops, and req.ip (the last) is not X-Real-IP: most likely a Railway edge
  address, so every limiter counted everybody behind that edge as ONE caller.
  RATE LIMITS NOW KEY ON X-REAL-IP, falling back to req.ip when it is absent or
  not an address. Measured on the real server, which locally sees every caller
  as one address the way the edge did: ten failed logins from client A, then
  one from client B. Old: B answered 429, locked out by a stranger. New: A 429
  at the eleventh, B 401. `trust proxy` stays 1. The probe gained
  `realIpIndexInXff` (0 confirms X-Real-IP is the first address Railway wrote,
  the client) and `keyFollowsRealIp`; one more owner run reads both.
  GETTING THE SECRET INTO POWERSHELL TOOK THREE ROUNDS, so here is what works.
  `Read-Host` captured the clipboard's last copy: the probe command itself
  (224 characters, the exact length of that line), then nothing (0). What
  worked: copy the value from cron-job.org (Edit > Advanced > Headers), then
  TYPE, not paste, `$s = (Get-Clipboard -Raw).Trim()`; `$s.Length` read 64.
  Pasting a command from the chat replaces the clipboard, which is the trap.
- THE X-REAL-IP KEY IS CONFIRMED, 2026-12-08, the owner's second probe run
  after the deploy of `b3654511` (the owner's report "it does say that", the
  JSON itself not pasted): `realIpIndexInXff` 0 and `keyFollowsRealIp` true. So
  X-Real-IP is the first address Railway writes into X-Forwarded-For, the
  client, and the limiters key on it. Question closed; the probe stays for when
  Railway changes its edge.
- WHY THE CODE MADE VIDEOS CHANGED SHAPE, 2026-12-08, read through vidIQ (5
  credits, 10 left) as lifetime Instagram numbers: Part 7, a story reel with the
  generated couple, 232 views / 207 reached; since then episode 1 15 / 13, the
  cancel carousel 14 / 4, the find carousel 5 / 1, an image post the owner
  made (`DgpRsXBEcIB`, "The charges that come once a year", 2026-12-07) 2 / 2,
  episode 3 v2 11 / 11. Zero comments on any of them, so the comment keyword
  DMs have sent nobody. The 3D phone videos sit under the account's median of
  22. The owner declined posting "The announcement" today and asked for a code
  made post "that doesn't look like an Ad". EPISODE 4, "Your 2026 in
  subscriptions" (`tools/reels/motion/year.html`), a year in review card deck
  with no phone and no app screen, synthesised music, story loop READY, hook
  77.8; on the review page (version 34), waiting for a yes. Its bar after 7 days
  on Instagram: over 22 views, one comment with a number, half watched. Under
  that, the next test is a person on screen, not another deck.
- EPISODE 4 IS LIVE, 2026-12-08, at the owner's "Yes, YouTube and Instagram,
  post it today together today !". Upload `905689ad-3fb1-48ec-9429-4bf446be80ba`
  (1,568,378 bytes, sha256 `b9246c4fb4d8fdf0`, downloaded back and matching the
  review page file). YOUTUBE public on @gettrimio, Howto & Style, vidIQ post
  `8930c363-...`: https://www.youtube.com/watch?v=t4Jlq5IiLAI, oEmbed 200, author
  Trimio, read BEFORE Instagram. INSTAGRAM after it, the approved caption
  verbatim, no AI label (nothing generated): https://www.instagram.com/reel/DgsBFtuIyd_/,
  media id `17904299064677704`, container `18137123647814741`. vidIQ free plan:
  2 YouTube uploads left today.
- EPISODE 5 IS MADE, 2026-12-08, at the owner's "Great, make another one for
  tomorrow": "I'll cancel it next month" (`tools/reels/motion/later.html`),
  sticky notes, six renewals of Netflix Standard at the checked DACH price,
  €95.94; story loop READY, hook 77.8 against 62.6 and 37.8; caption READY on
  "cancel subscriptions". First render put the price after the first frame and
  ran the payoff past the right edge; both fixed and re-checked. On the review
  page (version 36), waiting for the owner's yes and time. Read with episode 4
  on 2026-12-15 against the same bar.
- EPISODE 5 IS LIVE, 2026-12-09, at the owner's "Hey, morning, Post it !",
  the second option offered the day before ("you tell me tomorrow "post it",
  and I post both right away"), so both platforms, nothing scheduled. Upload
  `f78bb732-5957-49f1-b996-a248a8e51728` (1,824,980 bytes, sha256
  `05f20ef7df5d5946`, downloaded back and matching the review page file).
  YOUTUBE public on @gettrimio, Howto & Style, vidIQ post `a99d13ed-...`:
  https://www.youtube.com/watch?v=4r6qptKGULM, oEmbed 200 read BEFORE
  Instagram. INSTAGRAM after it, caption verbatim, no AI label:
  https://www.instagram.com/reel/Dguf1i2hUv0/, media id `18121300883173690`,
  container `18137306971814741` (about a minute of IN_PROGRESS first).
- EVERY VIDEO AND POST HAS MUSIC OR AUDIO, the owner, 2026-12-09: "for the
  future, the new videos and posts, must have music or audio. Increase the
  view or, better, the is catchy that way." Every post since 2026-12-05 was
  silent (episode 1, both carousels, episode 3 v2) and reached 1 to 13
  accounts; episodes 4 and 5 are the first code made ones with music, not yet
  measured, so the reach effect is a belief to read on 2026-12-15, not a
  result. Gate item 8 in `trimio-social` and step 4 of its reel order;
  `scripts/has_audio.py` fails a file with no audio stream, a near silent
  track (mean under -45 dB) or a track under 90% of the picture. Negative
  tested: the silent render, a silent track and an 8 s track on a 19 s video
  all FAIL; episodes 4 and 5 PASS at about -18 dB mean. Limits: an image post
  or carousel cannot carry sound through the API (make it a reel, or the owner
  adds a sound in the app), and Instagram's trending songs exist only in the
  app. The parked how-to videos are silent and need a track before posting.
- THE MUSIC MUST BE FREE TO USE, the owner, 2026-12-09: "The music must free
  licensed in order for me to be able to use it." Episodes 4 and 5 already
  meet it: `year-audio.py` and `later-audio.py` build the bed from sine waves
  and noise, no samples, so the music is original and Trimio's. From now on a
  track is either made that way or carries a licence allowing commercial use
  on every platform it goes to, read and written down here first; never a
  radio or streaming song; AI music from a paid tool only after reading its
  licence for the owner's plan. OPEN: the Amazon Prime pilot (posted
  2026-11-14) carries an instrumental from Higgsfield's ElevenLabs model, and
  Higgsfield's commercial terms for that plan were never read.
- THE HIGGSFIELD MUSIC LICENCE, checked 2026-12-09 at the owner's "Yes please",
  for the 14 Nov Amazon Prime pilot's instrumental (Higgsfield's ElevenLabs
  model). The owner is on Higgsfield PLUS (balance 0.59 credits). higgsfield.ai
  does not resolve from a sandbox (ENOTFOUND), so the pages were NOT read
  directly. A web search's summary of Higgsfield's own help page ("Who owns my
  generations and can I use them commercially") says Higgsfield claims no
  ownership of outputs, audio included, that commercial use is not restricted
  and needs no separate licence, and that indemnity against third party claims
  is Enterprise only. Nothing found addresses ElevenLabs' own terms on top.
  Medium confidence the pilot is fine; the owner can confirm on that page. For
  new Higgsfield reels the music under the voices is ours, made in code, so the
  question never comes up again.
- THE JANUARY SERIES RETHOUGHT, AND "KEEP OR CANCEL", 2026-12-09, at the
  owner's "prepare the January series, before doing it, rethink it ... and
  also the new serie, how should it be?! Remember the rules". The three
  January ideas stand (the fresh start week, a trial that charges on New
  Year's Eve, the yearly charge, the January count); the 26 Nov scripts did
  not: written before the story loop rule, two FAILED `story_loop.py` and none
  had music. All five scripts are now READY (saved in `tools/reels/scripts/`),
  hooks scored and picked by judgement ("You didn't order anything. Amazon took
  €89.90." 80.8; "We pay for Disney+. Nobody watches it." 77.2), captions READY
  and clean. The new series, "Keep or cancel": the couple argue about one
  service people search how to cancel, at its checked price, the real guide as
  the payoff, a one word comment ask, the search phrase as the YouTube title.
  Disney+ and Spotify scripted; Amazon Prime monthly, YouTube Premium and Xbox
  Game Pass next. All in `tools/reels/README.md`, "The January series,
  rethought". `caption.py` read "Tell us in the comments" as no ask (it knew
  only "tell me"); it takes "tell us" now, noted in `scripts/UPSTREAM.md`,
  and a caption with no ask still warns. About 200 to 230 credits for all
  five; Keep or cancel first, the January three on 30 Dec, 4 Jan, 7 Jan.
- FOUR SKILL REPOS, READ AND NOT INSTALLED, 2026-12-09/10, at the owner's
  "Install those repos and improve trimio with them" (from a reel listing
  garrytan/gstack, cursor/plugins pstack, mattpocock/skills and Karpathy).
  All MIT. Read at gstack `beea6d4`, cursor/plugins `86f7cde`,
  mattpocock/skills `1fffdf0`: 178 skills, most of them repeating what Trimio
  has (review, security, TDD, debugging, handoff, founder reviews) or built for
  other setups (iOS devices, a signed in browser, Slack triage, agent crews).
  Karpathy's rules were already in `trimio-lean` since its first version.
  TAKEN: pstack's blast radius, as a section of `trimio-verify` with Trimio's
  own places where grep stops (installed builds reading the API, tests that
  pin source text, `trpc()`, locale tokens, initDB order, native versus OTA);
  pstack's no-prose, applied to "Do not undo": 101 rules, three with no test
  anywhere (`fallbackToCacheTimeout` 0, no Google Fonts on the site, Fix 9)
  are now `__tests__/do-not-undo-guards.test.js`, each watched failing on a
  broken copy, and their prose left CLAUDE.md. A heuristic first counted 70
  untested; most are judgement or owner decisions a test cannot hold, and at
  least one (tokenLimiter) was tested under another name.
  NOT YET, worth a later look: gstack `write-skill` and Matt Pocock's
  `writing-for-agents`, to slim `trimio-design` (4,533 words) and CLAUDE.md
  (8,568), both read into sessions whole.
- MOVED FROM CLAUDE.md, WORD FOR WORD, 2026-12-10, at the owner's "do it now"
  (slimming CLAUDE.md with gstack write-skill's "rule, not story" and Matt
  Pocock's levels). CLAUDE.md keeps the rules as lines with grep phrases into
  the text below. The three sections follow, unchanged.

## Native build notes

- `fix-gradle.sh` deliberately pins Kotlin to `2.0.21` in
  `android/build.gradle` (needed for the Compose plugin, kept low
  intentionally). Any dependency whose prebuilt AAR needs a newer Kotlin
  compiler will crash `compileReleaseKotlin` with "Module was compiled with
  an incompatible version of Kotlin", check this first if a Codemagic/native
  build fails there.
- Native Android CI is Codemagic. It is not the EAS build service, and as of
  2026-09-21 it is the ONLY native build path: the GitHub Actions
  `build-android.yml` workflow that used to sit beside it is deleted, see below.
  `codemagic.yaml` runs `expo prebuild`, then `fix-gradle.sh`, then Gradle.
- THE OWNER'S ACTUAL RULE, stated 2026-09-20: OTA FIRST, CODEMAGIC ONLY WHEN
  OTA CANNOT DO IT. "I do codemagic as well but just if the build cannot be
  done with an Eas update." So a native build is an exception that
  `needs_native_build.py` has to justify, not a routine step, and that script
  is the thing that decides.
- `build-android.yml` IS DELETED, 2026-09-21, with the owner's explicit
  authorisation and on the condition that it could not take the app down. It
  could not, and that was verified rather than asserted: a GitHub Actions
  workflow runs on GitHub's servers when you push, so it is not in the APK, not
  in the JS bundle and not on any phone. `app.json` and `eas.json` referenced it
  ZERO times and nothing under app/, lib/ or components/ mentioned it at all.
  WHY IT WENT. It was never the path Trimio ships on (Codemagic is), and it
  failed on EVERY push: run 509 on `dc500210` died in 10 seconds at
  `Setup Android SDK` with `sdkmanager` exiting 1 under
  `android-actions/setup-android@v3`, and all eleven build steps after it
  SKIPPED, so nothing ever compiled. Because it triggered on `push` to master,
  every commit put a red X on the repo for a path nobody uses. That is the
  CI-was-decorative entry below happening a second time: a check that is always
  red trains everybody to stop reading red checks, and that habit is what let a
  two line eslint bug hide the entire test suite for months.
  IT WAS NOT A ONE LINE DELETE, which is the part worth remembering.
  `__tests__/ci-secrets.test.js` READ the file and asserted three things about
  it, so removing the workflow alone would have made that suite throw ENOENT and
  turned `Checks` red: the exact problem the deletion was meant to solve, moved
  one file over. Both halves went together, the file and the three references.
  WHAT THOSE ASSERTIONS GUARDED, and why dropping them cost nothing: that the
  workflow exited 1 on a missing `KEYSTORE_BASE64`, that it contained no
  `keytool -genkey` (the fallback that once printed a private signing key into a
  build log), and a Node version floor shared with the other CI files. All three
  guarded a file that no longer exists. `codemagic.yaml` keeps its own copies,
  measured at the time of deletion: 17 `CM_KEYSTORE` references and ZERO
  `keytool -genkey`. The real build path is unchanged.
  THE SUITE WENT 255 TO 254 PASSING, which is the one deleted test and nothing
  else: the 35 shim-limited failures were identical before and after with no
  per-file delta. `.github/workflows/checks.yml` is now the only GitHub
  workflow, and it is the one that matters.
- BUILD 41 IS PREPARED, 2026-10-31 in `d49bef03`, for the eMudhra CA
  compromise (a PostHog email, "You should update OkHttp for your Android
  build"). The private keys of eight eMudhra intermediate CAs were recoverable,
  so a network attacker holding one could impersonate the Railway host to a
  phone that still trusts them. React Native's networking runs on OkHttp.
  THE FIX IS OKHTTP 4.12.1, VERIFIED FROM OKHTTP'S OWN `changelog_4x.md`
  ("Version 4.12.1, 2026-10-22: Block 8 compromised eMudhra intermediate
  certificates"), not 5.x: same 4.x line React Native uses, same dependencies
  as 4.12.0 (okio 3.6.0, kotlin-stdlib 1.8.21, read off the pom), so the Kotlin
  2.0.21 pin is undisturbed. `fix-gradle.sh` Fix 10 forces okhttp,
  okhttp-urlconnection and logging-interceptor to 4.12.1; run twice on a
  scratch build.gradle it adds once and skips once.
  versionCode 41, version 1.0.4. RUNTIMEVERSION STAYS 1.0.1, which
  `needs_native_build.py` objects to and which is deliberate: the rule exists
  so JS cannot reach a build missing native code it calls, and nothing in the
  bundle calls OkHttp or any module build 40 lacks. Bumping it would cut every
  build 40 phone off OTA updates until it updates from Play. The owner was told
  and the call is theirs; if they want the bump, it is one line in app.json.
  Play Services phones were already covered by Google's own block, so this
  protects phones without Google Play, and is not urgent.
  CODEMAGIC BUILD 41 STARTED 2026-10-31 by the owner, from master at
  `b88bef07`, runtimeVersion left at 1.0.1 as recommended. IT FINISHED THE
  SAME DAY, so dependency resolution and `compileReleaseKotlin` both passed
  with the pin in place. 1.0.4 / VERSIONCODE 41 IS LIVE ON PLAY, 2026-11-01
  (owner's report, not a screenshot of Play Console). versionCode 41 is spent.
  STILL NOT READ: the Fix 10 line below in the Codemagic log.
  BUILD INFO ON A BUILD 41 PHONE WAS READ, 2026-11-04, off the owner's
  screenshot: `App version: 1.0.4`, `Native build: 41`, `Channel: production`,
  `Runtime version: 1.0.1`, `Embedded launch (no OTA applied): false`,
  `Update ID: 01a19b10-41eb-7241-ad6f-ac7d4d1f070a`, `Update published:
  2026-11-02T07:01:36.363Z`, `You are on the latest version.` So a 41 phone
  takes updates on runtime 1.0.1 exactly like a build 40 one. THIS ENTRY HAD
  PREDICTED `Embedded launch: true` and it was not tested by what happened: a
  newer OTA was published (the 2026-11-02 one) before the panel was read, so
  the phone ran that rather than its embedded copy. The prediction about the
  2026-10-31 bundle is still unread and no longer matters.
  Release notes drafted for 1.0.4 claim the OkHttp fix and the offline mode;
  offline OPENING is now seen working on a phone, see the offline entry.
  The proof the pin applied is the "Apply Gradle compatibility fixes"
  step printing `[10/10] ... OK — OkHttp pinned to 4.12.1`; a failure there or
  at dependency resolution names OkHttp, a failure at `compileReleaseKotlin`
  points at the Kotlin 2.0.21 pin instead. Once uploaded, versionCode 41 is
  spent whatever happens next.

## NEVER CREATE A SCHEDULED ANYTHING WITHOUT ASKING FIRST (the story part)

THE ONE THAT WAS SWITCHED OFF, kept on record so it is not rebuilt by accident:
`trig_01GqW4M3kJfG4wmeF36zx7m5`, "Trimio: store listing conversion check",
Mondays 07:00 UTC, fresh session per fire, created 2026-09-22 by a Claude
session via `meta_mcp` and DISABLED 2026-09-28 at the owner's instruction.
It is `enabled: false` rather than deleted, which the owner chose so it stays
recoverable. It will not fire again unless somebody turns it back on.
THIS PARAGRAPH FIRST SAID DELETED WHILE IT WAS STILL LIVE AND FIRING, which is
the mistake this file exists to prevent. It was written in the same edit that
ATTEMPTED the delete, before knowing the attempt failed: a server-side check was
erroring on every write tool for about an hour, so the delete, the disable, git
and the commit were all refused, and the record was drafted from the intention
rather than the result. Never write down an outcome in the same breath as the
action that is meant to produce it. Do the thing, read what came back, then
write what came back.

THE REASONING BEHIND IT WAS SOUND AND THE THING STILL DID NOT WORK, which is
the part worth keeping. A `/loop` lives inside one session and the positioning
test runs 28 days, so a loop would have died with the session that created it.
A Routine outlives it. All true, and it earned switching off on its own merits
before consent was even discussed:
  - IT FIRED WITH NO REPOSITORY ATTACHED. A fresh session per fire gets an
    empty working directory, so it could not read
    `store-listing-positioning-test.md`, which is step one of its own prompt.
    That was structural from the moment it was created, and its FIRST fire,
    2026-09-28, is when anyone found out.
  - THE RUN WAS LOGGED `SUCCEEDED` ANYWAY, because the turn completed. A green
    run status here means the session finished, never that it did anything.
    Same green-while-broken shape this file keeps recording.
  - IT STORED NO MCP CONNECTORS, so a fired session had no GitHub tools, could
    not read a CI run, and could not honestly complete its own merge step.
  - IT COULD NOT READ PLAY CONSOLE, which is egress-blocked like everything
    else (see "Network limits"), so its entire remaining job was asking the
    owner for two numbers once a week. That is a phone reminder wearing a
    container.
`update_trigger` TAKES NO SOURCE PARAMETER, so the repository binding cannot be
repaired in place: fixing it means delete and recreate, which is guessing at
whether the recreation binds any better. That is why the answer was to switch
it off rather than repair it.

WHAT REPLACES IT: nothing automated. The positioning test's decision date is
around 2026-10-20 and the owner is holding the ads budget until then anyway, so
a single reminder near the date beats a weekly nag that cannot do its own step
one. Ask before setting even that.

## An external review, 2026-09-29, and the six findings taken from it

Codex reviewed master at `9931511b` and produced twelve findings. SEVEN were
checked against the real code before anything was changed and ALL SEVEN were
real: zero false positives, which is a better hit rate than any review pass
recorded in this file. Fixed in `99dcd71c` and `631e7fa5`.

THE REVIEW'S PRIORITY ORDER WAS WRONG FOR THIS PRODUCT, and that is the part
worth keeping rather than the list. It put payment reliability first. With zero
paying customers those findings affect nobody today, while the paused-rows and
preferences bugs were live for every actual user. THE RIGHT AXIS IS NOT USER
COUNT, it is whether a bug sits on the path you are about to spend money driving
people down. At zero users an acquisition-path bug is MORE urgent, not less,
because at a thousand you would already know about it.

WHAT WAS FIXED, and each was measured rather than argued:
  - THE ALERTS SCREEN MAPPED TYPES THE SERVER HAS NEVER SENT. It switched on
    `"expensive"` and `"renewal"` while `alerts.list` emits `renewal_alert`,
    `trial_alert` and `expensive_alert`, so EVERY alert fell through to the
    generic `information` icon and colour was the only thing telling them
    apart. The severity badge beside it was a bare English JSX node, the FOURTH
    time that class has appeared here.
  - THE DASHBOARD SCHEDULED REMINDERS FROM INVENTED PREFERENCES, passing
    `notifPrefs ?? {}`. `lib/language-store.ts` ALREADY carried this exact fix
    and a long comment saying `?? {}` is the insufficient version; it was never
    applied to the other caller. A cold start where the preferences query lost
    the race re-enabled reminders somebody had turned off.
  - PAUSED ROWS GENERATED PLANNED ACTIVITY ON THE PHONE. The server filters
    `is_active = TRUE` in four places and `subscriptions.list` deliberately does
    not, because the management screen needs paused rows. So every client
    consumer has to filter and NONE did: the scheduler, the calendar, the weekly
    chart, the dashboard and buildTips all read the raw list. A paused row was
    paused on the server and live on the device.
    `livePlanned` in `lib/recurrence.ts` is the rule, beside `isPhantomOccurrence`
    for the same reason. `buildTips` filters INSIDE itself so a third caller
    cannot forget, and its signature is untouched: adding a parameter there is
    what shipped `TypeError: 50 is not a function`.
  - A BILLING DATE THE CALENDAR DOES NOT HAVE WAS ACCEPTED. `isNaN` is not a
    validity check, because JavaScript ROLLS OVER: `new Date("2026-02-31")` is a
    valid Date holding 3 MARCH. The ISO branch of `normaliseDateInput` accepted
    31 February, 31 April and 29 February in a non-leap year, while the SLASH
    branch directly beneath it compared the month back and correctly refused
    them. One helper right, its neighbour wrong, the same shape as `fmtIcsDate`
    beside `nextDay`. Both client and server now compare all three components,
    and `parseCalendarDateStrict` in server.js does it via `Date.UTC` so the
    answer does not depend on the server's timezone. Measured across four.
  - TOTALS ADDED RAW NUMBERS ACROSS CURRENCIES. `analytics.summary` summed a
    10 EUR row and a 10 USD row into 20, and the dashboard then passed that to
    `fmtC`, which by convention treats an unlabelled aggregate as ALREADY base
    currency and converts it a second time. The server now also reports
    `monthlyByCurrency` and introduces NO exchange rate (rates belong to the
    client, which already fetches and validates them); `sumMixedInBase`
    converts each part once, into BASE, which is what `fmtC` and `budgetGoal`
    already assume, so one value drops into the old total's place and every
    consumer becomes correct untouched. Existing fields are unchanged for
    installed builds.
    ONLY THE DASHBOARD SLICE WAS DONE. Exports, threshold comparisons, weekly
    buckets and market price selection are deferred and still add raw.

THE EMPTY STATE WAS SEEDING THAT MIXED TOTAL, and this one the review missed.
`handleLoadExamples` inserted three hardcoded USD rows, so for any non-USD user
the FIRST SCREEN AFTER ONBOARDING mixed two currencies and every total on it was
a sum of two. Its comment claimed "these three prices are the US figures".
THAT WAS FALSE: 15.99 is the DACH Netflix price, the US price is 19.99, and the
catalogue puts Spotify Premium at 12.99 rather than 9.99, so two of the three
were stale as well as mislabelled. They come from the catalogue now through
`findTemplateByExactName(name, baseCurrencyCode)`, so a German user gets three
EUR rows at verified DACH prices and a US user three USD rows.
A TEST EXISTED ASSERTING THE MISLABELLING WAS CORRECT BY DESIGN, named "tags the
sample subscriptions USD, since those are the US figures". It was REPLACED
rather than patched, the same way the CANCELLATION test was, because a test
whose NAME asserts a false premise tells the next reader the question is closed.

I FIXED AN ASSERTION CLASS IN THE SUITE I COULD RUN AND NOT IN THE ONE I COULD
NOT, and CI caught it. `calendar-next-up` and `calendar-phantom` both pinned a
LITERAL dependency array for `app/(tabs)/calendar.tsx`. Filtering paused rows
renamed that dependency, I fixed the first because it runs in a sandbox, and
`calendar-phantom` imports a `.ts` module so it does not run here and failed in
CI: one assertion of 683. That is this file's own parseApiDate lesson, committed
by me, in the same session as writing about it.
THE HABIT THAT WOULD HAVE CAUGHT IT: after changing a shared file, grep the
WHOLE `__tests__` directory for what was changed, not just the suites that run.
`grep -rn "\[subscriptions" __tests__/` found all three in one command.
BOTH NOW NAME THE IDENTIFIER the memo really iterates rather than one spelling,
so they still catch a genuinely missing dependency and stop objecting to a
rename.

`isMixedCurrency` EXISTS BECAUSE `fmtC`'s TILDE RULE IS NOT ENOUGH here. It
marks an estimate when the BASE differs from the display currency, which misses
the case this change created: a US reader with one euro row has base and display
both USD, so an exact-looking figure was printed for a number that had moved
through a rate. The dashboard total, and the over-budget and remaining amounts
derived from it, are marked whenever any PART was priced in something else.

WHAT WAS DEFERRED AND WHY, so nobody re-litigates it from the review document:
the payment findings (the client discards the server's premium verdict, and a
restore error is reported as "no purchase found") are real and cheap and should
be done BEFORE the first customer rather than after, since the failure mode is
somebody paying and not getting it. The session-race finding the review itself
marks as NOT REPRODUCED is the most expensive to do properly and the least
evidenced. The savings-suggestion finding is product judgement rather than a
bug. E02, scheduling later billing cycles, expands scheduled behaviour and is
covered by the standing rule above: ask first.

- CLAUDE.md AND THE DESIGN SKILL CUT TO THEIR RULES, 2026-12-10, the owner's
  "do it now". Method: gstack write-skill (the rule stays in the file, the story
  goes to a reference; measure bytes before and after) and Matt Pocock's
  writing-for-agents (load only what the task needs). CLAUDE.md went 53,364 to
  38,230 bytes: the 2026-09-29 review, the native build stories and the
  switched off Routine story moved word for word into the entry above, each
  leaving a line with a grep phrase. `trimio-design` SKILL.md went 27,887 to
  11,356 bytes: every old section sits word for word in one of
  `references/screens.md`, `colour.md`, `copy.md` and `site.md`, checked by a
  script comparing each section with its whitespace collapsed, and SKILL.md
  keeps each rule, its command and the test that gates it.
  A MOVED LINE IS RE-READ FOR WHETHER IT IS STILL TRUE. The first pass left
  "Before the first customer: the payment items the 2026-09-29 review left
  open" in Do not undo. Both items were done later (the premium verdict, and a
  restore error reading as "No purchase found", F02), pinned by
  `premium-verdict.test.js`. So the review's WHAT WAS DEFERRED paragraph above
  is history, not a to do. Copying text forward copies its staleness with it.
  A GREP PHRASE MUST SIT ON ONE LINE of the history: `claude-md-size.test.js`
  matches with a plain includes, and the first phrase picked wrapped at a line
  break and matched nothing. Negative tested: a broken phrase fails the suite.

- THE CUT AUDITED BEFORE A SESSION COULD TRIP ON IT, 2026-12-10, the owner's
  "check yourself and find it" (rather than waiting for a later session to break
  a moved rule). Every imperative in the moved text was read against the short
  files. PUT BACK in CLAUDE.md: paused rows read `livePlanned` (its test pins
  four named files, so a new screen would pass); an `isNaN` date check accepts
  31 February; a scheduled task fires with no repository or connectors and logs
  SUCCEEDED regardless; the known currency gap in exports, thresholds and weekly
  buckets. PUT BACK in `trimio-design`: no cream ground, a clean targets report
  is not proof of 48dp, contrast floors skip a mint rule but the good news rule
  does not, the declined skill repos, `font-display: optional` left out on
  purpose. TWO MORE STALE LINES, the same class as the payment one: Current
  state still said the how-to videos waited for "the owner says when" though
  the owner rejected them on 2026-12-05, and listed the Search Console and
  store conversion reads as ahead when both were overdue and never read.
  THE CHECK THAT FOUND THEM: compare Current state with the handoff and the
  latest history entries, line by line, whenever either is edited.

- THE CURRENCY GAP WAS ALREADY CLOSED, found 2026-12-10 when the owner said "fix
  it". The 2026-09-29 review entry ("ONLY THE DASHBOARD SLICE WAS DONE ...
  still add raw") and the 2026-09-22 one ("Every aggregate still adds RAW") were
  both superseded by later work, and the audit an hour earlier copied the stale
  claim back into CLAUDE.md without reading the code. A scan of every sum and
  threshold, app and server, found each one converting a row once into the base
  currency, each pinned by its own test:
    dashboard and subscriptions total  `useMixedTotalInBase`, review-fixes
    Stats total and categories        `categoryByCurrency`, codex-review-2026-10-18
    weekly chart                       `buckets[weekIndex] += sumMixedInBase(`, same
    calendar day, month, highest       `inBase(sub)`, calendar-currency
    tips, thresholds, market price     `toBase` in `buildTips` (2026-11-07), currency-convert
  The export and the Cancelled screen deliberately do NOT convert: they print
  one total per currency, which never adds euros to dollars (reminder-currency,
  export-report). The server's raw `monthlyTotal` stays as the fallback field
  and no email carries a total. A missing rate leaves the amount unconverted,
  the decided behaviour, and cannot fire with the nine fallback rates.
  NO CODE WAS CHANGED: the owner's condition was that nothing may damage the
  app, and rewriting tested money code to fix a defect that is not there is the
  one way this task could have. THE LESSON is the stale line lesson again,
  sharper: a known gap is re-measured in the code before it is written down,
  not carried forward from an older entry.

- CLAUDE.md AUDITED CLAIM BY CLAIM, 2026-12-10, the owner's "check the rest of
  CLAUDE.md for other stale lines". About sixty facts were checked against
  their source, not reread: every path and identifier the file names (all
  present), versions from app.json and package.json, counts by listing, live
  trigger state (`list_triggers`, `get_trigger`), the vidIQ balance and the
  proxy. STALE AND FIXED: "Nothing is owed" to phones (three app commits since
  the 2026-11-28 publish, each already in What's new); `version` 1.0.3 (it is
  1.0.5); the stray root `package-lock.json` (deleted 2026-10-18, while
  `backend/package-lock.json` is real and "ignore it" could have been read as
  that one); 562 locale keys (771, so the number went and the parity check
  stays); 224 history entries (the number went); "vidIQ is out of credits" (30
  left, 150 back on 2026-12-13); "See the entry below" pointing at a section
  that moved; "both PRIVATE" for a video that is public; "the clone is shallow"
  (this one is not, so the line now says how to check).
  CONFIRMED STILL TRUE: no scheduled task enabled and the September Routine
  disabled; Railway refused from a sandbox (proxy 403); react-query 4.32, so
  the `onSuccess` rule stands; no `reloadAsync`; trial default 14; free limit
  5; 36 guides by listing (a regex count said 38 and was wrong); the guide
  pages fail after 2027-04-12 (oldest check 2026-10-11 plus 183 days) and the
  first checked price goes quiet 2027-03-05 (2026-09-05 plus six months).
  THE PATTERN: every stale line was a NUMBER or a STATE written as fact with no
  date. A count that changes goes out of the file or carries its date and the
  command that re-reads it.

- THE TWO PENDING WHAT'S NEW ENTRIES WERE DATED WHEN WRITTEN, caught 2026-12-10
  before the owner's publish ("send the update"). `whatsNewFor` skips a phone
  installed at or after an entry's date, so with 2026-11-29 and 2026-12-06 on
  them a phone installed 2026-12-08 got NO card and one installed 2026-12-01
  missed the share line, measured by running the real function on both
  versions. Both now carry 2026-12-10T18:20Z, before any publish of the commit
  can happen. THE RULE the file already stated, now followed: date an entry at
  the publish, not at the writing. `needs_native_build.py a4352b5c`: OTA IS
  ENOUGH (the only dependency moves are the 2026-12-07 build tool pins).

- THE 2026-12-10 PUBLISH LANDED, read off the owner's build 42 screenshot by
  `tools/read-image.py --build-info --baseline`, not by eye: `Update ID:
  01a26167-5543-7299-9c49-aa67eb03312b`, `Update published:
  2026-12-10T19:21:31.715Z`, embedded false, 1.0.5, runtime 1.0.1, NEW against
  the previous `01a221e3-6bde-74ab-a3fa-b80c3b62817c` (2026-11-28T11:21:22Z),
  carrying master `3fb607c4`. On phones now: the renewal date in the main form,
  the guess as a range, the Build Info share button, and one What's new card for
  them (dated at the publish, see the entry above).
  THE READER MISSED THE TIME FIRST, and said UNREAD rather than guess: the whole
  page pass dropped the line under "Update published:". `reread_stamp` now
  crops that line and reads it six times (1x and 2x, psm 7, 8, 13), keeping a
  time only when four agree, the id's own rule; `stamp()` repairs the one thing
  a fixed shape allows, a dropped T, and never a digit. Tested with Tesseract's
  real misreads of this screenshot: the dropped T now reads right (failed on the
  old reader), the line that lost digits still reads UNREAD.

- EPISODE 6, "FREE FOR 7 DAYS. CARD REQUIRED.", made in code 2026-12-12 at the
  owner's "Yes please" to scripting a free trial trap episode, and built on the
  six design fixes from the carousel the owner sent (gg.designhub: hierarchy,
  simplify, typography, remove what does not belong, alignment and contrast,
  one brand system). `tools/reels/motion/trap.html` and `trap-audio.py`, script
  `tools/reels/scripts/2026-12-12-trap.txt` (story loop READY, hook 62.6). The
  angle, distinct from episode 2 (a countdown) and the January trial reel: the
  trap is a hierarchy trick, FREE biggest and the charge smallest. The payoff is
  the app's own trial reminder, word for word. On the review page (version 38),
  NOT POSTED: waiting for the owner's yes naming the platform.
  WHAT THE LOOK CAUGHT THAT THE MEASUREMENTS DID NOT: a decorative mint circle on
  the payoff (removed: decoration is the template look), and a ghost of FREE
  behind the charge on the re-hook (the page now fades out entirely). The
  measurements caught two lines past the right edge, where Instagram's buttons
  sit. EPISODES 4 AND 5 USE THE OLD CREAM `#F7F6F1`, the ground the app left on
  2026-11-12 for reading as AI made; new episodes use the app's `#F3F5F6`.
  TOKENS, the owner's ask the same day: frames were checked as text and boxes
  first and looked at once as a small contact sheet (about 700 tokens rather than
  about 16,000 for six full frames). An image the owner attaches is paid for on
  arrival; shared text or one screenshot is the cheap way in.

- THE SIX DESIGN FIXES AGAINST THE APP AND THE POSTS, 2026-12-12, the owner's
  "use it for posting and the app itself in case it needs to be improved", with
  their gg.designhub carousel (hierarchy, simplify, typography, remove what does
  not belong, alignment and contrast, one brand system). MEASURED, not eyeballed:
  `check_screens.py` found 1 target, 2 type sizes and 7 hard coded colours, and
  every one is a recorded decision (the 11 px tab label that fits a 360 phone,
  the 8 px calendar overflow, the full screen sheet backdrop, the per build
  launch ground and the fallback screen). THE REAL FINDING WAS FIX 06, ONE BRAND
  SYSTEM: the cream the app left on 2026-11-12 survived on the website's STICKY
  NAV (a literal rgba the palette pass never reached, so the bar over every
  scroll stayed cream for a month while this file said "grey throughout"), and
  in every code made video and carousel template. `tools/build-landing.py` now
  swaps the source's cream itself, `__tests__/landing-palette.test.js` keeps the
  generated pages free of it (fails four ways on the old pages), and
  `check_landing.js` passes on both. The eight templates now use `#F3F5F6`;
  posted videos keep their cream, only reuses change. Sampled first, not
  assumed: the page ground mid screen was already grey; sampling at the top of
  the screen is what showed the nav.

- EPISODE 6 IS LIVE, 2026-12-12, at the owner's "Yes, do it. On both, public!".
  Upload `2cb2708a-ddee-41f0-8bb9-040184a91893` (1,653,359 bytes, sha256
  `50af150ca1423017`, downloaded back and matching the review page file).
  YOUTUBE public on @gettrimio, Howto & Style, vidIQ post `009918cc-...`:
  https://www.youtube.com/watch?v=huqBntrzYmk, oEmbed 200, author Trimio, read
  BEFORE Instagram. INSTAGRAM after it, the approved caption verbatim, no AI
  label (nothing generated): https://www.instagram.com/reel/Dg1skFvvh52/, media
  id `18137635510894224`, container `18137824594814741`. vidIQ free plan: 2
  YouTube uploads left that day. Read with episodes 4 and 5.

- CLAUDE RUNS INSTAGRAM UNTIL 31 DECEMBER, the owner's "Yes" 2026-12-12 to the
  plan in `tools/reels/README.md` ("December plan"): weekly batches, the owner's
  "yes, schedule week N" as consent per listed post, vidIQ scheduling, YouTube
  first. Asked in the same message to find skills: the owner's claude.ai skills
  had none; of the plugin catalog, only Anthropic's Marketing plugin was offered
  (an install card); the 106 skill community pack was declined (unreviewed, and
  that many skills compete for context) and the Windsor, Posty, Supermetrics and
  Hyper plugins were declined (each needs its own access to the Instagram
  account, which vidIQ already covers). Research by vidIQ outliers is in the
  plan. Higgsfield had 0.59 credits, so its reels wait for the Plus credits.
  First batch item, made 2026-12-13: "5 things before a free trial takes your
  card", a carousel posted as a reel of its slides with code made music
  (`tools/reels/carousel/free-trial-checklist.html`, `to-reel.py`); story loop
  READY after shortening the stakes; two orphaned words fixed after the look.

- WEEK 1 SCHEDULED, NOT YET POSTED, 2026-12-12, at the owner's "Yes please !"
  to "schedule week 1": the free trial checklist reel (upload
  `9cf9f572-b26d-48bd-9bf2-3b3764886f95`, 1,315,023 bytes, sha256
  `3eff6d0b0507f889`, downloaded back and matching), vidIQ post `fe95dc25-...`.
  YOUTUBE uploaded to @gettrimio as `P1wKTSMVVDc`, private until its publish time
  2026-12-14T18:00:00+01:00 (oEmbed 403 on 2026-12-12, as it should be).
  INSTAGRAM scheduled 2026-12-15T17:00:00Z, caption verbatim, no AI label.
  NOT VERIFIED: whether YouTube went public before Instagram's slot; a scheduled
  Instagram post cannot check that. Check both at the next contact (oEmbed 200
  for the Short, a permalink for the reel) before writing either down as live.

- THE YOUTUBE FIRST ORDER IS LIFTED, the owner, 2026-12-12: "If from tomorrow
  aren't both the way they are now (first YouTube and then Instagram) doesn't
  matter and post it anyway the order it comes. Always having a max." Every
  video still goes to BOTH platforms; the order, and the check that YouTube is
  public before Instagram, no longer apply. It replaces the 2026-11-23 rule
  ("Always first YouTube and then Instagram !", A PRIVATE UPLOAD DOES NOT COUNT
  AS FIRST). "Always having a max" read as "always give it our maximum".
  In the same message: "think as a director content creator and sales director
  that cares about the product and the people", so the December plan gained a
  section on how it reaches people (`tools/reels/README.md`, "How it reaches
  people"): three named series, each post built to be saved, shared or
  commented on, a German version of the week's best, the DM keyword as the
  sales moment, and weekly numbers that count people, not views.

- FIVE SKILLS FROM THE LEADERBOARD, 2026-12-12, at the owner's word ("install
  and use the ones that are perfect match for trimio"). Each read as text from
  a no-checkout clone, nothing of theirs run.
  INSTALLED: `grilling` and its alias `grill-me` (mattpocock/skills `1fffdf0`,
  MIT), with one change: facts looked up directly, not by a sub-agent
  (`.claude/skills/grilling/UPSTREAM.md`). Fit: owner decisions stall, and it
  asks every ready question at once with a recommended answer "yes" accepts.
  TAKEN, NOT INSTALLED: HyperFrames (heygen-com/hyperframes `8c6e27f`, Apache
  2.0). The framework duplicates `tools/reels/motion/render.js`, wants Node
  22.19 and its own CLI, defaults to 1920x1080, and its skill sends a usage
  note to HeyGen on start. Its Reels and Shorts safe areas (ad guides, dated
  2026-10-13) became `.claude/skills/trimio-social/scripts/safe_zone.py`, which
  OCRs a video every 0.5 s and fails any line of text outside 288 to 1248 down,
  65 to 888 across. `__tests__/safe-zone.test.js`, negative tested: the old
  "bottom 20%, right 15%" rule fails 5 of 7. FIRST READINGS: the week 1 reel
  (`P1wKTSMVVDc`, scheduled) PASSES; Episode 6 (live) has 8 lines outside, 5 in
  the top band at y 193 to 290, 2 at the bottom near y 1464, 2 on the right by
  9 px. Live posts stay as they are; the next video is checked before review.
  The AD CUT `1YMYYqw2TTE` is an ad, where this zone is exactly right: run it
  on that file before any paid test.
  DECLINED: Find Skills (vercel-labs/skills `d6a9216`): installs with
  `npx skills add -g -y`, unpinned and unconfirmed, judging by install count.
  Agent Browser (vercel-labs/agent-browser `8e9f220`): a second browser driver
  beside the preinstalled Playwright, global npm install, and its real
  instructions come from the CLI at run time, unpinned. Frontend Design
  (anthropics/skills): already read 2026-11-01, its rules are in trimio-design.
  CALIFORNIA AB 1043 DATES, read 2026-12-12 from secondary sources (Hunton,
  Digital Policy Alert): operative 2027-01-01; apps downloaded before then must
  request the signal by 2027-07-01; a developer treats the user as inside the
  signalled range unless it has clear and convincing evidence otherwise. This
  settles the "2027-07-01" excerpt in the PLAY AGE SIGNALS entry: it is the
  deadline for existing installs, not new ones. Not legal advice.
- THE AGE POLICY, ROUND 1 ANSWERED, 2026-12-12: the owner answered "Yes" to all
  four (the first grilling round). Q1 Play's prompt only where
  `ageSharingRequirement()` says "required here". Q2 new users right after sign
  up, existing users once on their first launch after the update. Q3 declined
  or verification required: let them in, ask again only on the next sign in.
  Q4 under 13 (upper bound 12): a new sign up stops with a plain message, EN
  and DE. Nothing built yet: grilling builds only once every branch is settled.
  FACTS FOR ROUND 2, read 2026-12-12 from developer.android.com "Understand
  age signals responses": ageRangeSource TIER_A self declared to Google, TIER_B
  managed by a parent or guardian, TIER_C and TIER_D assessed (regulated
  regions only); the page gives NO integers for them, so the app must not
  branch on a tier. Default brackets 0-12, 13-15, 16-17, 18+ (custom minimums
  settable in Play Console). significantChangeStatus exists only for
  supervised accounts. The signal describes the Google account on the phone,
  not necessarily the Trimio account signed in there.
- THE AGE POLICY, RETHOUGHT AT THE OWNER'S ASK, 2026-12-12 ("Rethink all of
  that and see if you still saying the same"). THREE CORRECTIONS:
  1. ROUND 1 CONTRADICTED ITSELF. Q2 put Play's prompt "right after sign up",
     Q4 said an under 13 "sign up stops": after sign up the account already
     exists. Corrected proposal: the prompt comes BEFORE an account is
     created, so nothing is collected from an under 13. Put back to the owner.
  2. THE DEADLINE IS NOT 2027-01-01. That is California only. Google's
     developer support page (answer 16569691) says Texas's law is in effect
     (the injunction stayed) with signals for Texas accounts created after
     2026-05-28, and the API returns signals in Brazil since 2026-03-17. The
     public Play listing for `com.trimio.app` loads with an Install button for
     gl=US, DE and BR (weak evidence: Play Console's countries list is the
     proof). So the policy is due now, not by New Year.
  3. EPISODE 6 WAS OVERSTATED as covered. `safe_zone.py` uses the AD guides;
     what the organic overlay covers is unmeasured. One phone screenshot of the
     live reel at its first second would measure it.
  UNCHANGED: the five skill verdicts; Q1, Q3 (now better supported: the store
  laws put parental consent before a minor's download or purchase on the
  store), Q4; round 2 Q5 to Q9.
- THE AGE POLICY IS BUILT, 2026-12-12, after the owner's "Yes and yes" (the
  corrected Q2 and round 2 Q5 to Q9) and their word that the US and Brazil are
  on Trimio's Play countries list. App only, over the air (the module has been
  in build 42 since 2026-11-26; builds 40 and 41 never see the gate).
  `lib/age-gate.ts` holds the decisions, `lib/age-signals.ts` the Play calls,
  storage (`age_answer` in SecureStore) and the gate store, `app/age-check.tsx`
  the screen, `app/_layout.tsx` routes a gated launch there before any sign in
  route, and `lib/auth-store.ts` logout clears a declined answer and decides the
  gate in the same tick as the sign out. LAUNCH WAITS ON PLAY AT MOST 3 s
  (`GATE_WAIT_MS`), then lets the person in: a hung Play Store must never hold
  the app on its splash. `__tests__/age-gate.test.js` runs the decisions and the
  launch gate against a fake Play module; negative tested (no timeout: fails;
  no sign out reset: fails). SEEN IN CHROMIUM through the real layout with a
  faked Play answer, scratch copy only: 13 to 15 reaches the parent question,
  No reaches the stop screen, under 13 signed in is signed out with the delete
  link, EN and DE; 16 and over, a parent's yes (also after a reload), not
  required, and declined all reach /login. Privacy policy section 14 gains the
  age line in the app, on the website and in German, dated 12 December; the
  website copy deploys with the push. What's new `2026-12-12-age-check`, to be
  RE-DATED TO THE PUBLISH TIME before `eas update`. Two guards changed on
  purpose: `auth-art.test.js` lists the age screen among those on the page
  ground, and the delete link is a literal for `no-open-redirect.test.js`.
  ONE MISMATCH PUT TO THE OWNER, not decided here: section 14 promises
  "verifiable parental consent" for under 16s, and the Q5 screen is the teen's
  own answer. Either soften that sentence or block 13 to 15 as well.
- THE RENEWAL COMMITTEE, PILOT MADE, 2026-12-14, from the owner's creative
  playbook ("Act as Trimio's senior creative director... Start by producing the
  first complete pilot episode", and "just do as it says as long you think is
  worth it. You can also improve it"). Episode 1, "Seven Days", 20.0 s,
  1080x1920 30 fps, H.264 + AAC, on the review page, NOT POSTED OR SCHEDULED.
  HOW IT IS MADE: `tools/reels/committee/` holds a three.js miniature world
  (`world.js`), the cast (`cast.js`), the episode (`e001-seven-days.html` and
  its `.json`, one timing source for picture and sound) and `sound.py`
  (numpy only: instrument voices, foley, score, room tone, nothing sampled).
  Rendered by `tools/reels/motion/render.js`, which gained FPS=12 (stop motion,
  written at 30 fps), AT= single stills, and serving a scene's own folder.
  Seven material plates from Higgsfield GPT Image 2.6 for 8 credits (prompts and
  job ids in `assets/PROMPTS.md`), so the AI label goes on. EB Garamond under the
  SIL OFL, copied with its licence.
  CHANGED FROM THE PLAYBOOK, said to the owner: the title (The Renewal
  Committee, not Subscription Mafia: the playbook's own brand risk), instrument
  voices with subtitles instead of text to speech (I cannot hear a voice to cast
  it, and an instrument makes a German cut free), the Streamer's "We all said
  seven days." instead of the Wallet's film line riff, and the folder.
  CHECKS: story loop READY; has_audio PASS (mean -20.7 dB); caption READY; copy
  clean; safe_zone FAILS on ten lines, every one printed on a prop (ledger amounts
  at the page edge, ADMIT ONE, SEASON 2, a cropped TRIAL heading); every overlay
  is inside the clear area by construction. NOT CHECKED: how the instrument
  voices sound to a person. They were measured (levels, timing), not heard.
  THE BAR, the playbook's: share rate of at least 1% and 60% average watched on
  at least 500 accounts reached; under 500 reached is inconclusive.
  DELIVERY: the master encode was 59 MB (grain at CRF 17); the review page's
  copy is a 12 MB encode at 4.8 Mbps, checked sharp at full size. Also made: a
  cover (`?cover`, the label half off over €19.99), a cast sheet (`?cast=name`,
  `cast-sheet.jpg`), the storyboard from the final cut (`e001-storyboard.jpg`)
  and `e001-seven-days.srt`. Review page version 42.

## 2026-12-14: E01, ONE FREE TRIAL THREE WAYS, MADE

- The owner read the Creative OS V2 plan and answered: the characters are great,
  improve them a little and the audio too, and start pilots B and C. Done the
  same day in `tools/reels/committee/`; the experiment's papers (plan, twelve
  scored premises, production report, decision log, an empty metrics.csv with
  V2's header) are in `tools/reels/experiments/E01-free-trial/`.
- THE SHARED UPGRADES: ink brows on every face (light ones on the dark Streamer
  and Gym, where ink vanished), shut eyes drawn as a lid, the attached parts' tilt
  sign fixed (it was backwards, and swallowed the top of the eyes in a bend), and
  a lift for flat parts on a curled card. Sound: each line is now ONE legato
  phrase that glides between syllables (a spectrogram showed the old cut as
  separate blocks, the new one as continuous gliding harmonics), one small wood
  room reverb on voices and music, a `score` key per episode, a `silence` window
  that cuts every bus. ONE SIGNATURE for every pilot: `signature.js` plus
  `signature()` in `sound.py`.
- A BUG THE CAST SHEET CAUGHT: the signature's teal rule showed in cover and
  cast stills, because those modes never call `set()`. The card is now hidden
  until `set()` says otherwise, so a page that forgets cannot show it.
- SCORES ON THE OWNER'S OWN RUBRIC, recorded not lowered: A 81 clears the 80
  gate; B 76 and C 78 do not (share motivation 3 of 5). Built because the owner
  asked for B and C. B's reverse opening scored 80 and is parked.
- WHAT IS HELD CONSTANT: the scenario and €19.99, the signature, the caption
  shape with one ask and "subscription trap", the AI label (all three carry the
  generated plates), and B and C's supers word for word.
- NOT HEARD: the sound was measured, never listened to. The owner's watch with
  sound on a phone is the real check.
- NOTHING POSTED OR SCHEDULED. Each pilot waits for the owner's yes naming the
  platform. Trial Reels eligibility is unknown until the first publish call.
- CHECKED on the final files: ffprobe 1080x1920 30 fps H.264 + AAC for all
  three (A 20.0 s, B and C 18.0 s); has_audio PASS (A -19.4, B -18.6, C -19.6 dB
  mean); story loop, caption (one ask, "subscription trap") and copy all clean;
  safe_zone fails only on prop text in motion (A 10, B 8, C 13 lines), and its
  one real catch, C's newest printed line on the bottom edge, was fixed by
  raising the printer slot 18 px.
- REVIEW PAGE version 43, section "experiment E01". A's new cover and storyboard
  went up as `v/e01-a-*` because the old `v/committee-e001-*` paths read as
  unread after a worker restart; the old files stay, unreferenced.


## 2026-12-14: E01 VOICED: THE CHARACTERS TALK

- The owner: B and C liked; "the A one could be done with voice, I mean they
  should talk! And the other ones actually too!" Done the same day: A's four
  characters speak their lines, B and C share one narrator reading the same
  words from the same recordings, and one recorded "Know before you pay." closes
  all three, so the ending stays identical. Review page version 44.
- MADE WITH generated voices: Seed Audio 1.0 on Higgsfield, preset voices, 0.2
  credits a line, 27 takes, about 5 credits (992 before, 987.3 after). Files in
  `tools/reels/committee/voices/`, provenance and job ids in its `VOICES.md`.
- CAST BY MEASUREMENT, said to the owner: this session cannot hear, and the
  voices' preview host is refused by the sandbox (only the generated output's
  host is allowed). Each role's line in three voices, measured by YIN for pitch
  and by length against its slot; picks Daisy (Trial), Barrett (Gym), Caspian
  (Streamer), Vera (Wallet), Emily (narrator). All fifteen candidates are on the
  review page so the owner swaps by ear.
- RAW TAKES ARE NOT USABLE AS THEY COME: several end on a click in the last
  frames, carry a noise bed between words, or hold a long pause ("Free trial."
  then 1.4 s of nothing); the first "Ta-da" was sung for 1.5 s. `voice_clean.py`
  trims, gates and caps pauses; ffmpeg `atempo` fits a line to its slot, never
  past 1.25x.
- FIRST MIX BURIED THE VOICES: speech no louder than the rest. Fixed by voice
  gain, the music ducking to 30% and the foley to 55% under every voice.
  Measured after: every line at least 10 dB above the music and foley under it.
- THE WALLET GAINED A LINE, "Of course you did.", as its eyes close after "We
  all said seven days."; its kiss lock parts on each syllable. A line's `beats`
  are its syllables read from the recording, so the speakers bob in time.
- CHECKED: has_audio PASS on all three, ffprobe 1080x1920 30 fps H.264 + AAC,
  story loop READY with the Wallet's line, subtitles copy clean. NOT HEARD.

## 2026-12-14: E01 RECAST WITH BRITISH VOICES

- The owner heard the first cast: "why the Hindi voice in English? Please use a
  British voice for the B and C and improve the audio in A. Search for a skill
  or plugin that could help you do that, and do it."
- THE SEARCH: the claude.ai skills (no match) and the plugin directory (voice
  coaching, transcription, CRM: nothing that makes a voice). What helped was a
  tool already connected: vidIQ's voiceover runs on ElevenLabs, and
  `vidiq_voiceover_list_voices` states each voice's accent. Higgsfield's list
  states none, which is how the first cast went wrong: it was chosen by pitch
  and pace, which say nothing about accent. The lesson is now a line in the
  `trimio-social` skill's mistakes table.
- RECAST, provider's labels: George (British) narrates B and C and speaks the
  closing line of all three; in A, Alice (British) is the Trial, Lily (British)
  the Wallet, Daniel (British) the Streamer, Brian (American) the Gym (only four
  voices in the list are British). A's lines were acted as one dialogue with
  directions in brackets, so the characters answer each other; each turn was
  cut at vidIQ's own turn times, minus a blip of the previous speaker.
- BETTER AUDIO IN A, measured: every voice levelled to the same speech loudness
  (the Wallet had sat 5 dB under the others), the reminder bell softer, every
  line at least 10.9 dB (A), 10.2 dB (B), 8.7 dB (C) above what is under it.
- THE NARRATOR NO LONGER SAYS THE TOTAL, in B or C: at George's pace it cannot
  fit B's payoff, and the two keep the same words. The picture carries it.
- COST: 16 vidIQ credits (183 to 167). The replaced Higgsfield cast cost about 5.
- Files and provenance: `tools/reels/committee/voices/VOICES.md`. NOT HEARD by
  this session: the owner's ear is the check.

## 2026-12-14: E01 B AND C SPLIT, B TOLD BACKWARDS

- The owner, on the British recast: "Now is better, but, don't you think B and
  C are almost the same?" They were, by design: the same supers word for word,
  the same narrator from the same recordings, the same ending (DAY 6 circled,
  "Decide before the trial ends."). Controlling the copy turned a test of three
  creative territories into one reel in two looks, which V2 warns against.
- B REBUILT AS B3, the reverse opening (80 on the rubric, the best hook in the
  pool): the finished €19.99 road first, DAY 7; the camera runs back to the free
  ticket while the calendar flips 7 to 1; a music box a little out of tune on
  the head fake; on day 7 a ripple runs down the road and it unfolds past MONTH
  12; the sound drops, a blank panel freezes in mid air, the bell rings beside it
  and a teal ring marks it ("Next renewal.", "Unless you know the date."). Lily
  (British) whispers the five lines, 14 vidIQ credits. New cover angle so the
  title sits in the dark room, the whole road inside the 4:5 grid crop.
- C KEEPS ITS PICTURE and its words; George now says the total, at his natural
  pace, and "Decide before the trial ends." stays on screen unspoken (both lines
  would have needed 1.4x). The committed C scene was checked against the shipped
  picture frame by frame before the remux.
- The ending is still identical in all three: the signature and the same
  recorded "Know before you pay."
- MEASURED: every line at least 10.2 dB (B) and 10.1 dB (C) above what is
  under it; a whisper needed B's rewind and ripple beds pulled down to get
  there. Story loop READY for both scripts after the check caught a 20 word
  stakes line. NOT HEARD by this session: the owner's ear is the check.

## 2026-12-14: THE AGE POLICY, 13 TO 15 BLOCKED

- The owner, on the open Q5 mismatch: "About the age one, do what you think is
  the right move." Decided: 13 to 15, where Google Play reports that range, are
  blocked exactly like under 13 (the stop screen; signed out if signed in, the
  account kept, the delete link shown). The parent question is gone. Why: the
  privacy policy promised "verifiable parental consent" for under 16s, and a
  teen's own tap on "a parent agrees" verifies nothing. Blocking is the only
  version the app can actually keep, and it costs almost nobody: a paid
  subscription tracker is not a 13 to 15 product.
- COPY, in all three homes (app, website, German): Terms section 3 is now one
  sentence, 16 to create an account, the "if you are younger" parental route
  removed; privacy section 14 drops "without verifiable parental consent" and
  "without appropriate consent", and its age line ends "if Google Play reports
  that you are under 16, Trimio cannot be used on that phone." Both dated 14
  December. (A first draft wrote "can't" inside the website's single quoted
  string; `node --check` caught it before anything ran.)
- CODE: `lib/age-gate.ts` has three answers (allowed, declined, under16) and
  three outcomes; `app/age-check.tsx` lost the two parent screens; the locale
  files lost seven strings and gained under16Title/under16Body. Nothing was
  ever stored under the old names: no phone has run the age check yet.
- CHECKED: `age-gate.test.js` 16/16, negative tested (4 fail on the old code,
  one of them the new test that no copy offers a parental consent route); full
  jest 156 suites, 1756 tests; tsc exit 0 with the changed files in its list;
  locale parity and copy clean; `needs_native_build.py 3fb607c4`: OTA IS
  ENOUGH. NOT re-rendered in Chromium: the stop screen's layout is the one
  seen on 2026-12-12, only its words changed. What's new
  `2026-12-12-age-check` dated 2026-12-14T17:29:55Z; re-date it if the publish
  is more than a day later.

## 2026-12-14: E01 POSTING STARTED, A FIRST

- The owner: "please first the mafia, then the C and then B if everything is ok
  with the new video!" Every video goes to both platforms (2026-12-12 rule).
- THE AI LABEL DECIDES THE MECHANICS: vidIQ's scheduler cannot set
  Instagram's AI label, so an AI labelled reel goes out live through
  `vidiq_instagram_publish_reel`, never scheduled; and no vidIQ tool sets
  YouTube's altered content flag, so YouTube uploads private and the owner
  ticks "Uso de IA" and makes it public.
- A, "Seven Days": upload `e2c81759-aaa0-4e9f-ba6f-4b27df7dffa7` (60,595,871
  bytes, sha256 `aba4409697a19a8a`, downloaded back and matching). INSTAGRAM
  regular Reel, AI label on, caption verbatim from `e001-caption.txt`:
  https://www.instagram.com/reel/Dg7_AMLty_R/ (media 18347202091272184),
  PUBLISHED 2026-12-14 about 17:25Z. YOUTUBE @gettrimio `qp_v_CiL8hs`, PRIVATE
  (vidIQ post `3362ed62-021f-4f36-bc3e-aa713beee037`), waiting for the owner's
  Uso de IA tick. Regular, not a Trial Reel: the owner's order is only visible
  on the grid, which a Trial Reel does not reach.
- NEXT: C, then B once the owner has watched the new B and says it is fine.
- WEEK 1 ON YOUTUBE IS LIVE: `P1wKTSMVVDc` read public 2026-12-14 about 17:35Z
  (oEmbed 200, 403 before). Its Instagram half is still scheduled for
  2026-12-15 18:00 Berlin and not read.

## 2026-12-14: E01 B REPLACED BY THE TAP

- The owner on the backwards B: "in some places no sense, no image at the
  end, she whispers, like ok but why the whole video... create a complete new
  one, you can use higgsfield... Save tokens and avoid misusing them."
- B IS NOW "THE TAP" (`tools/reels/committee/e01-b-tap.html`, concept B5, 83 on
  the rubric): a subscription is a tap you forgot to turn off. A dry tap at
  night, DAY 1; the days wash by; day 7, one coin, €19.99, "that's fine"; then
  it pours and floods the sink, MONTH 1 to 12; silence; morning, the same sink
  dry, DAY 6 ringed: "Unless you know when to turn it off." Lily narrates in
  her normal voice (14 vidIQ credits). The shared signature closes it.
- HIGGSFIELD, 22 credits (December so far about 35 of the 120): two GPT Image
  stills of the night sink (1 credit each, one unused) and a morning version
  from it (1), one 8 s MAGI-2 clip opening on the night still (20; Seedance 2.5
  quoted 128 for the same). No people, no text in any generation; every word is
  drawn in code. Provenance: `committee/assets/PROMPTS.md`.
- HOW IT RENDERS: `render.js` serves whole files, so a `<video>` cannot seek;
  `e01-b-tap-frames.sh` unpacks the clip to `tap-frames/` (ignored by git) and
  the page shows it frame by frame. The pour and the coin timings were read off
  the clip's own motion, not guessed.
- CHECKED: story loop READY, has_audio PASS (-19.1 dB), safe_zone PASS (the
  first E01 pilot with no prop text outside), every line at least 11.1 dB above
  the sound under it (the pour first buried line 4 at 0.2 dB), caption READY,
  copy clean. On the review page, version 47. NOT POSTED: B goes out last, after
  the owner has watched it. The paper B's files stay in the repo, retired.

## 2026-12-14: THE CODEX PASS AND EPISODE 2

- The owner showed a cut of A that Codex had improved and asked for the gains
  to be kept, the next one made and the others improved, with as few tokens as
  possible. Codex's cut was not in the repo, only an MP4: measured, it had
  bigger subtitles with the speaker's name and lit key words, a cut to the
  Streamer for his line, subtitled murmurs and a cream end card; but 34 lines
  outside the safe area (its subtitles at y 1250 to 1450, under the caption),
  a Trimio logo from the first frame, and an end card unlike B's and C's.
- KEPT, in the committee code: subtitles 60 px bold with the speaker's name and
  the key words lit (`hi` on a line), the box ending above y 1248; murmurs
  subtitled ("Hmm…", "Ta-da!"); the camera on whoever speaks (`S6a`, the
  Streamer). DROPPED: the corner logo (the app comes last) and the new end card
  (A, B and C must end alike, and A is live with the old one). B's and C's
  supers got the same size and lit words. The live A on Instagram is unchanged.
- EPISODE 2, "Day Six" (`e002-day-six.html`, 20 s): the answer to episode 1. A
  new trial lands and unpacks the same way (episode 1's first two shots,
  unchanged), the Gym admits "That's how I moved in", the Wallet says tomorrow
  costs €19.99, the bell rings on day 6, "Not this time", and it packs and
  leaves: €0.00 charged. One vidIQ dialogue job, 2 credits; "Hmm" and "Ta-da"
  reused. `score_committee` reads its timings from the episode (episode 1's
  values as defaults). Story loop READY, caption READY. NOT POSTED.

## 2026-12-14: HIGGSFIELD AT THE HIGHEST QUALITY

- The owner, after asking about installing Wan 2.2 (the sandbox has no GPU, and
  their PC has an AMD card, so it was dropped): "use Higgsfield then with the
  highest quality for our project but also using the less amount of token as
  possible but always keeping the quality, as high as possible."
- The method is rule 41 in `tools/reels/README.md`: code first, Higgsfield only
  for what code cannot make, one still and one clip per idea, quotes before
  every clip, the premium models (Cinema Studio 3.0, Seedance 2.5) for the one
  shot a video stands on after a cheap preview, MAGI-2 or Wan for the rest,
  inside the monthly allowance. Episode 2 waits for the owner's word on 15 Dec.
- THE ALLOWANCE, the owner the same day: "keep it at 120 for now, but this time
  you can go as high as 145". December's cap is 145; about 36 used so far
  (8 for the committee plates, about 5 for the replaced first voices, 23 for
  The Tap). 120 a month stays the rule after December.

## 2026-12-14: E01 C POSTED

- The owner: "post C now on both platforms". The file was uploaded to vidIQ
  (`3bf40688-6b1a-4a48-8b18-69a39023a75f`, 7,458,234 bytes) and read back by
  sha256 before posting. Instagram: a regular reel, AI label on, live as
  https://www.instagram.com/reel/Dg8dHtDB-NY/ (media 17948338857386151).
  YouTube: @gettrimio, PRIVATE, `lAKDrmRFb60` (vidIQ post
  `4de3b45c-9687-4b4b-b4b3-bcb4a8b9e346`), "€0 to €239.88: the subscription
  trap on one receipt". The owner ticks Uso de IA and makes it public, as for A.
- B, The Tap, still waits for the owner to watch it.

## 2026-12-14: THE JOURNAL PILOT

- The owner sent ChatGPT's "Trimio Journal | Higgsfield Editorial Production
  System V3.0" and asked for it to be executed for future posts, carousels and
  videos, with no publishing and no unauthorised credits. Mid run: "Use nano
  banana 3 if you can, as long as is in discount".
- MADE, stages A and B of the brief: posts S01 and S02 and the six slide
  carousel C01, in `store-assets/social/trimio-journal/`. Every word and number
  comes from `copy/content.json`, set in Montserrat by `templates/build.py` and
  rendered by `tools/reels/carousel/render.js` (which now serves JPEG and skips
  a full bleed `.art` layer in its overflow check). `templates/qa.js` measures
  each text layer against the real pixels behind it: its first run failed
  "01/06" at 4.40:1 over a shaded photo corner, fixed, now 57 of 57 at 4.5:1 or
  better.
- MODELS: calibration ran the same two scenes on GPT Image 2.6 (2 credits at
  2k) and Nano Banana 3 (0.75 at 2k, thinking high). Nano Banana 3 made an
  orderly receipt tower where GPT Image made a crumpled pile; GPT Image's
  mousetrap beat Nano Banana 3's. The closing image used the tower's job id as a
  style reference. 6.25 credits in all, read from the transaction log; December
  is at about 42 of 145.
- DEPARTURES from the brief, each argued in the folder's README: a masthead at
  the top instead of a bottom footer (the photos put a plinth and a table edge
  under the footer row), C01/03 as a local graphic (no model can be trusted to
  draw exactly five columns), equal bars on C01/04 as the brief asks (a first
  draft used a rising total and was changed), and one added caption line so
  each carries "subscription tracker".
- NOT POSTED. Concept score honesty: the closing slide scored 72, under the
  brief's 80; kept for 0.75 credits and named as the first to replace.


## 2026-12-15: MUSIC IS FOR REELS

- The owner, asked whether the Journal carousel should go out as a reel because
  of the music rule: "The reels needs to have music, post and Carrousel
  doesn't!" The 2026-12-09 rule is narrowed: every video and reel has music; a
  still post or a carousel goes out as itself, silent. Written into gate item 8
  of `trimio-social`, the "Do not undo" line and `to-reel.py`'s docstring, which
  had made every carousel a reel since 2026-12-13.
- The owner also asked whether the post rules were used for the Journal. Not
  all of them, measured against `references/formats.md`: the slides lacked the
  @gettrimio handle, sat 88 px from the edge where the carousel rule says 120,
  and use the brief's forest and ivory rather than Trimio's navy and mint (kept:
  the owner sent the brief, and a palette is taste). Handle and margins fixed.
  The story loop check, run on the reel cut, failed for want of a question and a
  turn, and that made the carousel better too: slide 2 now asks "What does €9.99
  a month cost in a year?" and answers "Twelve payments. Not much, it seems.",
  slide 3 turns "But not one subscription. Five." (`copy/C01-loop.txt`, READY).
  The reel cut stays in `reel/C01-reel.mp4` (23 s, music made in code), unposted.

## 2026-12-15: C01 IS ON INSTAGRAM

- At the owner's "yes, post the carousel on Instagram now", after the format
  question settled that a carousel needs no music: the six slides as JPEG
  (quality 95, from commit `bfcfcbb1`, reaching vidIQ as raw GitHub addresses,
  byte sizes matching), vidIQ library ids `7f661ead`, `5336e4de`, `772f6e54`,
  `aa2ffdc5`, `3e1d7957`, `ec099e79`; post `76f3e12b-b3fd-4c75-b31b-19cdd877e009`.
  Live as https://www.instagram.com/p/Dg9OA8bAPPE/, media `18041905376895229`,
  account `29062187126774065`, caption verbatim from `copy/C01-caption.txt`.
- NO AI LABEL: the draft tool has no AI field for Instagram images (only reels
  get one, through `vidiq_instagram_publish_reel`). Meta requires the label for
  photorealistic video and audio, not stills, and the gate asks for it when a
  generated person appears; there is none. Said to the owner.
- THE BAR, read 2026-12-22 with the account's own median beside it: 5 saves and
  2 shares. Under that, code made reels before more Stage C credits.

## 2026-12-15: THE JOURNAL WEARS TRIMIO'S COLOURS

- Asked whether the next Journal posts keep the brief's forest and ivory or take
  Trimio's navy and mint, the owner: "Must be branding so, yes, keep it like
  trimio please." The brief's palette is overridden by `lib/theme.ts`: the grey
  ground `#F3F5F6` (its ivory was near the retired cream, itself an AI tell),
  Ink Navy, slate and `#93A3AD` for quiet text, the theme's danger text for a
  cost. Graphics take ink: mint is good news only and stays in the mark.
  Labels sentence case ("Financial reality 01", not all caps).
- S01 and S02 re-rendered; their photos recoloured by Nano Banana 3 edits with
  the approved photo as the reference (jobs `6606ab75`, `4985c1a9`, 0.75
  credits each, composition kept, checked at full size). Journal spend 7.75;
  December about 44 of 145. Contrast 7 of 7 layers, lowest 9.10:1.
- C01 was live in the old palette and stays as posted: records with `posted`
  in `content.json` are never rendered again, so the files match Instagram.


## 2026-12-15: S02 SCHEDULED, NOT YET POSTED

- The owner: "Not now, in three hours! Improve the post and post it." Improved:
  one practical line on the image, "Note the end date the day you start.", and
  a caption opening on "free trial" and "subscription trap" (~24,900, 47) with
  three steps (caption.py READY, 3 of 3 search terms). JPEG from commit
  `464d448f`, vidIQ image `d603e227`, post `3b56238c-80e9-4d8a-922d-4ac49d0a964a`,
  SCHEDULED for 2026-12-15T09:50:00Z (10:50 Berlin), Instagram
  `29062187126774065`. No AI label (none for images through the API). NOT
  VERIFIED as live: read its permalink before writing it down as posted.

## 2026-12-15: THE AUDIT AS A COMPETITOR

- The owner: "do a complete audit on the app acting as somebody from the IT in
  the competition and search for vulnerabilities and fix them." Every route in
  `backend/server.js` mapped with its guard, then probed as an attacker would.
- FIXED, `backend/server.js`, tests in `__tests__/health-check.test.js` (both
  fail on the old code): `/health` is public and unthrottled on purpose (the
  uptime ping and Railway must never get a 429) but ran a query per request, so
  a flood could hold every connection in pg's default pool of 10 and starve
  real users; it now shares one in flight probe and reuses its answer for 5 s.
  And `app.disable('x-powered-by')`: Express named itself on every response.
- CHECKED AND SOUND, with the evidence in the code: every query parameterised,
  every user row write scoped by `user_id` (no IDOR); HS256 pinned both ways and
  the server refuses a JWT_SECRET under 32 characters; Google sign in drops a
  password a stranger set on an unverified address; refresh tokens hashed,
  rotated in one transaction; password guesses through login, profile and
  account deletion share one per account budget; webhook and cron secrets
  compared in constant time; unsubscribe links HMAC signed; the CSV export
  neutralises formulas; the font route is a fixed list; user text reaches email
  only through `escapeHtml`; the web form discards tokens and writes only
  textContent; the app keeps tokens in SecureStore and opens no URL from a link.
  No secret in the tree or in any commit outside the old `node_modules`.
- ACCEPTED, not fixed now: backend production dependencies audit at 0. The app
  side reports 38 advisories, all in build tooling (tar, image-size, Expo CLI)
  except `decode-uri-component` 0.2.2 under react-navigation, a deep link that
  can freeze the app on the phone that opens it; its fix (0.5.1) is ESM and
  would break `require` in query-string 7, so it waits for the SDK upgrade, as
  do Android `allowBackup` (a native change) and refresh token reuse detection.
  Access tokens live an hour after a password change; refresh tokens die at once.

## 2026-12-15: DIRECTED BEFORE IT IS SHOWN

- The owner, on the scheduled S02: "The picture doesn't look good, doesn't make
  any sense, it's a rat trap but the thing that needs to be impulse, is under a
  metal, so, will not work." Right: the recoloured brass trap had its ticket
  wedged under the hold-down metal. S02 was CANCELLED in vidIQ at 06:56Z, three
  hours before its 09:50Z slot (post `3b56238c`, back to a draft).
- RE-SHOT: a classic wooden snap trap, described SET (bar back, held by the arm,
  the ticket exposed on the pedal), high three quarter angle (Nano Banana 3, job
  `efbcdaae`, 0.75 credits, first attempt). `prompts/S02-reshoot.txt`.
- On the carousel cut as a reel: "I like it, but needs to be improve in order to
  avoid the numbers on the right corner". `build.py --reel C01` re-sets a
  carousel for a reel: no slide counter, today's palette, `reel_art` swaps in on
  brand photos (the tower from S01's recolour, the bell recoloured, job
  `9bd12abc`, 0.75, then its teal cast graded to Ink Navy locally, measured
  (35,54,58) to (20,42,57)). `to-reel.py` now grows each 9:16 frame from the
  slide's own edges, blurred, so a photo runs on instead of sitting in a box.
- STANDING INSTRUCTION, same message: "Every time you create a post or reel act
  as a director content creator and as a art director." Gate item 9 in
  `trimio-social`. Journal spend now 9.25 credits; December about 46 of 145.


## 2026-12-15: S02 RESCHEDULED WITH THE RE-SHOT TRAP

- The owner, after seeing the re-shoot: "yes, schedule it". vidIQ post
  `3b56238c`, image `efcece26` (the set wooden trap, commit `fb6f632e`),
  SCHEDULED for 2026-12-15T09:50:00Z (10:50 Berlin), Instagram
  `29062187126774065`, caption unchanged. NOT VERIFIED as live: read its
  permalink before writing it down as posted.
- Facts read for the SDK question the same day: Expo `latest` is SDK 58
  (58.1.3), `next` 59; React Native latest 0.89. Trimio is on SDK 53, RN 0.79.6,
  Reanimated 3.17, Kotlin pinned 2.0.21 by `fix-gradle.sh`, target SDK 36.

## 2026-12-15: SESSIONS END AT ONCE, AND A COPIED TOKEN ENDS THEM ALL

- The owner said yes to the audit's two backend follow ups. (1) A password change
  or reset now stamps `users.sessions_revoked_at`, and authMiddleware refuses any
  access token issued before it, read through a 30 second per user cache (an
  ordinary session was a pure signature check until now; it now costs one read
  per user per 30 seconds). Stamped from the server's clock, compared in whole
  seconds like `iat`, so the device that changed the password keeps its new
  session. A lookup failure lets an ordinary session through (its route fails on
  the same outage) and still refuses an unverified one. (2) A rotated refresh
  token is remembered in `spent_refresh_tokens` (pruned after 90 days); presented
  again more than 60 seconds later it ends every session of the account. Inside
  the grace window it is only refused, as before: that is a phone whose answer
  was lost. The app already merges simultaneous refreshes into one call.
- MEASURED on a real PostgreSQL 16 with the real server, both flows end to end:
  a stolen access token answered 200 for 30 more seconds after the password
  change, then 401 (it used to live the rest of its hour); the owner's new
  session stayed 200. A refresh token reused after the window: 401, every other
  device's refresh 401, their access tokens 401 within 30 seconds,
  `sessions_revoked_at` set, the owner signed in again normally. A second boot
  on the same database ran clean. The tests that pinned "a verified token costs
  no database read" now pin one cached read; new cases in
  `refresh-sessions.test.js` and `codex-review-2026-10-18.test.js` fail on the
  old code.

## 2026-12-15: THE SDK UPGRADE IS DECIDED

- The owner answered a grilling round "yes to all": publish the pending age
  check OTA before anything else (they run `eas update` at home); go straight to
  Expo SDK 58 (latest stable; 59 is a preview); start the code now on a branch,
  a Codemagic build on Play's internal track in the first week of January, a
  staged production release by mid January, after the December Instagram run;
  the build carries the SDK upgrade and `allowBackup: false` only, Credential
  Manager and EAS update code signing in the build after; two weeks after 100%
  rollout, `MIN_ANDROID_VERSION_CODE` goes to 43; the backend fixes above first;
  Apple Developer enrollment now, in parallel. Success bar: the internal build
  passes sign in (email and Google), adding a subscription, a reminder firing,
  purchase and restore, the age check and an OTA received; then 20% for 3 days
  at 99.5% crash free or better before 100%.

## 2026-12-15: S02 IS ON INSTAGRAM

- The re-shot S02 (the set wooden trap) posted at its scheduled 09:50Z, read
  09:52Z from vidIQ: post `3b56238c`, publication `dc070682`, completed,
  https://www.instagram.com/p/Dg9vumNm6VX/ (media id 17916148905571360). No AI
  label: the API has none for images. Read it with C01 on 2026-12-22.

## 2026-12-15: THE SDK 58 BRANCH, AND WHAT EDGE TO EDGE TOOK AWAY

- The upgrade is coded on `claude/sdk-58-upgrade`, NOT on master, and must not
  reach master before the owner's age check `eas update`: the branch moves
  runtimeVersion to 1.0.6, and a publish from it would never reach builds 40 to
  42. Expo 58.1.3, React Native 0.88.2, React 19.3, Reanimated 4.7 with
  react-native-worklets, Gesture Handler 3.3, TypeScript 5.9 on Expo's base
  tsconfig. Versions 1.0.6 / versionCode 43 / runtimeVersion 1.0.6,
  `allowBackup: false`. Release notes in `store-assets/release-notes/1.0.6.txt`.
- WHAT `expo install --fix` ADDED AND WHAT WAS KEPT: it appended eight config
  plugins to app.json. Build 42's five are kept and the eight left out: with no
  options most do nothing, expo-localization would change the activity's
  configChanges, and the Sentry one adds `sentry.gradle.kts` to the app build,
  which uploads source maps on every release build and fails without a token.
  Source map upload is its own decision, with a token in Codemagic.
- `edgeToEdgeEnabled` IS GONE from app.json: SDK 58 dropped the key and warns.
  `fix-gradle.sh` skips its SDK, AGP and Kotlin pins (Fixes 1 to 3) from React
  Native 0.80 on, and its summary no longer claims them.
- EDGE TO EDGE TOOK THE KEYBOARD RESIZE AWAY, found by reading React Native
  0.88's source, not on a phone. The Expo template sets `edgeToEdgeEnabled=true`
  in gradle.properties, so the app's window AND every Modal's draw edge to edge
  on every Android version, and an edge to edge window is not resized for the
  keyboard on Android 11 and later. No screen used KeyboardAvoidingView: login's
  "Scrolls when the keyboard is up" relied on the resize, as did the add form.
  And modals run under the status and navigation bars, where SystemBarFrame's
  insets cannot reach (a Modal is its own window; the screens see zeroed insets
  on purpose). `components/KeyboardSafe.tsx`: KeyboardSafe pads by the
  keyboard's measured overlap, so 0 wherever the window still resizes, as the
  DIRECT child of the padded frame (one level deeper it under-pads by the
  status bar); ModalFrame gives each of the eight modals its own window's
  insets, then the same padding. `__tests__/keyboard-and-modal-insets.test.js`
  scans every screen and fails on a Modal without it. UNPROVEN until a phone:
  whether keyboard events reach a Modal's window at all; if not, a modal's
  padding stays 0, no worse than before.
- A REAL RELEASE BUILD RAN IN THE SANDBOX for the first time: Android SDK 37,
  NDK 27.1, Java 17 as on Codemagic, `expo prebuild --clean`, `fix-gradle.sh`,
  `./gradlew bundleRelease`. Maven Central answers 429 to the sandbox's shared
  egress, so a local Gradle init script (never committed) put Google's mirror
  of Central first. Its first real failure was ours: the settings.gradle block
  `plugins/withAutolinkingConfigFix.js` writes read the config script with
  `consumeProcessOutput` then `waitFor`, which Groovy does not join, so the
  JSON came back empty ("[autolinking] script failed (exit=0)") while the same
  script printed 10 KB from a shell. Now `waitForProcessOutput`, guarded by
  `__tests__/autolinking-plugin.test.js`. With that, BUILD SUCCESSFUL in 16 min 46 s
  (1,027 tasks): an 80 MB AAB, four ABIs, Hermes. Read off the merged
  manifest: versionCode 43, 1.0.6, `allowBackup="false"`, targetSdk 36, minSdk
  24, compileSdk 37, the native Sentry meta-data; the age signals module and
  Play's age signals classes are in the dex; OkHttp resolves to 4.12.1
  (forced), so Fix 10 holds. Kotlin plugin 2.2.10. NOT PROVEN HERE: that it
  runs. There is no emulator (no KVM), so the phone test on Play's internal
  track is still the proof.
- SYSTEM_ALERT_WINDOW ("draw over other apps") sits in the release manifest
  because Expo's template manifest declares it; nothing in the app uses it.
  Left alone to keep this build to what the owner chose; blocking it is one
  `blockedPermissions` line for the next native build.

## 2026-12-15: SYSTEM_ALERT_WINDOW IS BLOCKED IN BUILD 43

- The owner said yes to blocking "Display over other apps" in build 43, in the
  same native build as the SDK upgrade (`9c04f9ba` on `claude/sdk-58-upgrade`):
  one `blockedPermissions` line, the merged release manifest read afterwards
  carries it 0 times, and `__tests__/blocked-permissions.test.js` pins every
  blocked permission. Why: Trimio never uses it, and it is the permission
  overlay scams ask for, listed on Play for an app that says it never sees
  your data.
- THE OWNER ASKED TO SHIP "EVERYTHING IN ONE EAS UPDATE". IT CANNOT BE ONE.
  `eas update` replaces JavaScript inside builds already installed; a
  permission, the SDK and `allowBackup` live in the native app and reach
  phones only through build 43 on Play. So it stays two steps, in this order:
  the owner's age check `eas update` now, for the build 42 phones in hands
  today, then build 43 through Codemagic and Play in January, carrying
  everything native at once. Folding the age check into build 43 would leave
  every phone that does not update from Play without it for weeks.

## 2026-12-15: BUILDS COME FROM MASTER, ALWAYS

- STANDING INSTRUCTION from the owner, on being told to make build 43 from
  `claude/sdk-58-upgrade`: "one of the rules is that always push to master
  also the builds. I will do it like this, this time, in the future please
  always master!" So a Codemagic build is made from master, never from a
  `claude/` branch. Build 43 from the branch (`9c04f9ba`) is the one exception,
  the owner's choice for this time only.
- WHY THE BRANCH EXISTED, and what to do instead: master had to stay at
  runtimeVersion 1.0.1 until the age check publish reached builds 40 to 42.
  The answer next time is the order, not a branch: the last publish for the
  older builds first, confirmed on the phone, then the runtimeVersion change
  merged to master, then the build from master.
- ONE PHONE (owner, 2026-12-15): once it runs build 43 it can no longer confirm
  a publish to build 42 phones, so the age check publish is confirmed on it
  BEFORE build 43 is installed. That publish is the last update builds 40 to 42
  get: from the merge on, master's publishes carry runtimeVersion 1.0.6 and
  reach build 43 only.
- AFTER THE PUBLISH, the SDK branch reaches master without a force push: rebase
  it locally onto master, push the result to the session's working branch as a
  fast-forward, let Checks go green on that exact head, fast-forward master.

## 2026-12-15: PAYWALL PHASE 1 AND PURCHASES 10.16.2 RIDE BUILD 43

- On `claude/sdk-58-upgrade`, so they reach phones with build 43, never by an
  update to builds 40 to 42. `d81b8775`: react-native-purchases 10.4.4 to
  10.16.2, the last of major 10 and the line RevenueCat moved to React Native
  0.88 and AGP 9; major 11 brings Play Billing 9 and is not taken. A release
  bundle built with it resolves Billing 8.3.0, as before. `4940f4bb`: the
  owner's paywall brief, Phase 1 only. Yearly first with "View all plans", the
  selected plan's exact charge under the button from Play's own offer, a trial
  or intro price worded only when Play attaches one, cancel in Google Play,
  Terms and Privacy. Logic in `lib/paywall.ts`, tested in
  `__tests__/paywall-phase1.test.js`; `PAYWALL_LAYOUT = "all-plans"` is the
  rollback, by OTA. Rendered in Chromium with stand-in prices for the owner.
- OPEN on it: no A/B split (the brief's own maths needs about 4,400 viewers;
  Trimio had 41 signups by 2026-12-05), so every paywall event carries
  `layout` for a before and after read, directional only. Real purchases need
  a Play license tester on the internal track. Whether Play has any trial or
  intro offer configured is unknown from here.
- A COMMAND CHAIN THAT CHANGES DIRECTORY STOPS ON FAILURE, or the rest runs
  somewhere else. `rsync` was missing, `&&` stopped the copy, and the `;` after
  it ran `expo install react-native-web` in the main repo during a release
  build. Expo lists react-native-web as a peer, so pnpm moved Expo's package
  directory mid-build and R8 failed on a vanished jar. Reset, rebuilt clean,
  nothing committed. Use `set -e` and check `pwd` before installing anything.
- TESTING THE REAL APP: no Android here (no KVM). The browser preview covers
  screens and copy. Real devices without the owner's phone: Play's pre-launch
  report, automatic on an internal testing upload; give it a demo login.
- The age check What's new card was re-dated to 2026-12-15T23:00Z
  (`f811583b`) for the owner's publish that evening.

## 2026-12-15: THE AGE CHECK PUBLISH LANDED, AND SDK 58 IS ON MASTER

- Read off the owner's build 42 screenshot (`tools/read-image.py --build-info`
  got the Update ID; it missed the time, read from the image): Update ID
  `01a27a11-264f-7109-ba5e-faee8d035ff2`, published 2026-12-15T14:17:53.999Z,
  embedded false, runtime 1.0.1, native build 42, app 1.0.5. The age check has
  been on master since 2026-12-14, so this publish carries it. Which commit the
  owner's clone held is unread (no `git rev-parse` pasted): the card re-date
  `f811583b` reached master about 14:10Z and is probably in it, not proven.
- IT IS THE LAST UPDATE BUILDS 40 TO 42 GET. Minutes later, at the owner's yes
  ("yes, merge it once I paste the build info"), the SDK 58 work reached master
  by a local rebase, a fast-forward push to the working branch, Checks green on
  that head, then a fast-forward of master. No force push. From here master is
  runtimeVersion 1.0.6 and every publish reaches build 43 only. The remote
  `claude/sdk-58-upgrade` still holds the pre-rebase commits; deleting it waits
  for the owner.
- Railway is unaffected by the SDK: both Dockerfiles copy only `backend/`, so
  the root lockfile never reaches a deploy.
- Build 43 was started on Codemagic from `claude/sdk-58-upgrade` at
  `4940f4bb` (the owner's one exception to building master). Next: Play
  internal testing, the owner's Gmail as tester and license tester, the test
  list, and the pre-launch report with a demo account.

## 2026-12-15: BUILD 43'S SOURCE, AND THE OLD SDK BRANCH

- Build 43 was compiled from `4940f4bb` (the pre-rebase `claude/sdk-58-upgrade`).
  Its app code equals master `d68a46b6` except one value: the age check card
  in `lib/whats-new.ts` there is dated `2026-12-14T17:29:55Z`. So build 43 is
  reproducible from master by putting that date back, whether or not the old
  commit survives.
- The owner said to delete the old branch after a rethink. A sandbox session
  can push branches only: pushing a tag and deleting a remote branch both came
  back 403, and that refusal is not worked around with another tool. Handed to
  the owner: tag `build-43` at the branch, push it, then delete the branch.

## 2026-12-15: THE 13 GITHUB ALERTS AFTER SDK 58, READ AGAINST THE LOCKFILES

- GitHub's banner on the owner's push said 13 (1 high, 11 moderate, 1 low).
  Audited from the lockfiles, not the banner: root 12 advisories, backend 2
  moderate (`minimatch`, which needs attacker controlled glob patterns; the
  server takes none).
- THE HIGH IS THE DEEP LINK FREEZE THE MORNING AUDIT PARKED "UNTIL THE SDK
  UPGRADE", AND THE SDK DID NOT FIX IT. `decode-uri-component` 0.2.2 arrives
  only as a peer: `@sentry/react-native` and `posthog-react-native` pull
  `@react-navigation/native` 7.3.4, whose core uses `query-string` 7.1.3. Expo
  Router 58 routes with its own copy and no `query-string`. The code IS in
  build 43's Hermes bundle (`%FE%FF`, `decodeComponents` found in it), but the
  copy that would run it comes through the two SDKs' navigation hooks, which
  watch screen changes and parse no link: unreachable from a deep link by
  reading, not proven on a phone. No in-major fix exists: the patched releases
  (0.4 and later) are ESM only, and `query-string` 7 `require()`s it, so an
  override would hand it `{ default: fn }` and break every URL parse. It waits
  for React Navigation to leave `query-string` 7. The impact if it were
  reachable is a frozen app on the phone that opened a crafted link: no data
  and no money path.
- THE MODERATES ARE BUILD TOOLING (`minimatch`, `glob`, `fast-xml-parser` via
  Expo's CLI, Jest and Sentry's bundler plugin, never in the app) plus
  `css-what` inside react-native-svg, which parses only the app's own bundled
  SVGs. None meets the bar for a fix today.

## 2026-12-15: BUILD 43 RUNS ON THE OWNER'S PHONE

- Installed from Play's internal testing with the owner's Gmail (Play's tester
  and license tester lists take Google accounts only; the testmail address
  gave "dirección de correo no válida" there, and belongs in App access as the
  robots' login). Build Info read off the owner's screenshot with
  `tools/read-image.py`: app 1.0.6, native build 43, runtime 1.0.6, embedded
  launch true, Update ID `e624d72e-c6b9-40f2-8022-4c973775b7cd`, published
  2026-12-15T14:24:50.887Z (the embedded bundle, stamped at the Codemagic
  build), age signals "not required here", notifications allowed, reminder
  channel on at importance 6, 9 reminders queued. EMBEDDED IS CORRECT HERE:
  nothing has been published for runtime 1.0.6, so the first publish to build
  43 is the next Update ID to look for.
- Not yet read: the rest of the test list (sign in both ways, the keyboard,
  the popups, the paywall and a license tester purchase, restore) and Play's
  pre-launch report.

## 2026-12-15: INTERNAL TESTING DONE, AND THE FIVE MONEY STYLES WERE DECLINED

- The owner's report, not read off a screen: internal testing of build 43 is
  done and the rest was updated. Which items of the test list it covered was
  not itemised; the license tester purchase and restore (purchases 10.16.2 and
  paywall Phase 1 are the money path) are the ones to confirm before production.
- MONEY STYLES: five ways of showing amounts (quiet cents, price tag, ledger,
  period attached, weight contrast) were rendered from the real app against
  the local backend and shown as two image sheets. The owner declined all five:
  "none, once I have a clear vision I will let you know directly". Do not
  re-pitch these five; wait for the owner's vision. Nothing was committed (the
  preview lived in a scratch copy).
- ASKED whether customers can get a new build without tapping the in-app
  Update button. Answered: Google Play's own auto update installs it for most
  phones with no tap, and the two weeks between 100% rollout and raising
  `MIN_ANDROID_VERSION_CODE` exist to let it; Play's policy and Android forbid
  an app installing its own update; Play's In-App Updates API ("flexible": one
  consent tap, download while in use, install when the app is left) needs a
  native module, so a build 44 and a runtimeVersion bump, and helps only from
  then on. Over the air updates already need no tap (next cold start).
  Recommended: build nothing now, read Play Console's installs by app version
  two weeks after 100%. In app reloads stay banned until measured on a phone
  (`__tests__/update-check.test.js`).

## 2026-12-16: BUILD 44 PREPARED, PLAY IN-APP UPDATES; MOTION WAITS FOR THE OWNER'S WATCH

- The owner's yes (2026-12-16) to Play's In-App Updates and a build 44.
  `modules/trimio-in-app-updates` (app-update 2.1.0, the latest, read off
  Google's maven metadata) runs the FLEXIBLE flow only: Play's dialog once,
  the download in the background, the install when the WHOLE APP leaves the
  screen (ProcessLifecycleOwner ON_STOP; an activity pause also happens under
  Play's purchase sheet, so it is never the trigger). When Play is asked
  (`lib/in-app-update.ts`): at once when the build is under the server's
  minimum, otherwise after Play has known about the update for 3 days (its own
  auto update goes first), once per version. Trimio's own prompt still shows
  where Play cannot ask, and a no to Play's dialog counts as Later. Build Info
  gains "Play updates: ...", the proof on a build 44 phone.
- runtimeVersion STAYS 1.0.6, like build 42's age module: loaded with
  requireOptionalNativeModule, so every update also reaches build 43.
  `needs_native_build.py` says "runtimeVersion is still 1.0.6. BUMP IT": that
  is expected here. Versions 1.0.7 / 44 on master (`545bfb44`). Release notes
  `1.0.7.txt` count from build 42, the build on production; if build 43
  reaches production first, keep only their first line.
- CHECKED HERE: a real `bundleRelease` (19 min): versionCode 44, 1.0.7, the
  same nine permissions as build 43 (nothing new, so Play's auto update is
  not held back), the module and Play's library in the dex; Play's install
  state receiver passes RECEIVER_EXPORTED on API 33+ (read from the 2.1.0
  bytecode); 161 suites; eight planted mistakes caught. NOT CHECKABLE HERE:
  Play's dialog and the background install. The first real run is a build 44
  phone offered build 45.
- MOTION ON THE STILL SCREENS, the owner's ask the same day: the stage figure
  counts up, content under the stage rises 8 dp, the budget and Stats bars draw
  in, list rows a step apart; once per screen, off under "Remove animations",
  a screen reader hears the final amount. The preview recording CAUGHT the
  dashboard's count finishing behind the launch screen: motion now waits for
  `lib/launch.ts`, marked when the launch screen starts to fade, and shows the
  final state until then. Video page:
  https://claude.ai/artifact/2ym1Sc5eByPuGLEEMN39eh. JS only, so over the air
  to builds 43 and 44 or embedded in 44 if built after the yes. Commit
  `motion-pending` on the session branch, NOT on master until the owner has
  watched it (taste is the owner's).

## 2026-12-16: BUILD 44 READY WITH MOTION, AFTER A SECOND LOOK

- The owner: yes to the motion in build 44, "but before that rethink and
  rewatch what you did". The second look found three things and fixed them
  (`16f2c9fa`, `9bf2717b`), then master took the lot, CI green on the head:
  1. THE COUNT RAN UNDER THE LAUNCH SCREEN. The fade is 320 ms and the count
     started with it, so 84% of it ran under the fading launch screen; what
     was seen was a slow settle from about $65. `lib/launch.ts` now records
     when the screen underneath is mostly visible (three quarters into the
     fade): a waiting screen resets while still covered and moves from then.
     The second recording shows $0.00 at the end of the fade, then $19.99,
     $47.44, $77.64, $104.51, $113.54. Count 0.8 s.
  2. A SINGLE PRICE COUNTED ON EVERY VISIT to a subscription's page. Totals
     count; the details screen's price stays still (`countUp={false}`).
  3. A BACKGROUND INSTALL COULD WIPE A HALF FILLED FORM (left to copy a price
     from an email, say). The module skips the install while a text field
     holds the focus, re-checks the app is still in the background when Play
     answers, and installs as soon as a download finishes if Trimio is closed.
  Plus: anything that rises in is set to its end shortly after it should have
  arrived, so content is never left invisible.
- CHECKED: a second real `bundleRelease` (16 min 40 s), 1.0.7 / 44, nine
  permissions, the compiled module holding the focus check, the background
  check and the listener; 162 suites; eight more planted mistakes caught.
  The "Cannot log after tests are done" line in jest comes from Expo's own
  jest setup and appears without these changes too.
- The motion commit lived briefly as a branch called `motion-pending`; that
  name no longer exists. Video page (second cut):
  https://claude.ai/artifact/2ym1Sc5eByPuGLEEMN39eh.

## 2026-12-16: BUILD 44 REPLACES 43 FOR PRODUCTION (owner)

- The owner's yes (2026-12-16) to the recommendation: build 44, not 43, goes
  to production after its internal test, since 44 carries Play's update flow
  for every build after it. 43 stays on internal testing only. The owner is
  building 44 on Codemagic from master and uploading it. Release notes:
  `store-assets/release-notes/1.0.7.txt` as written (they count from build 42).
  Rollout as planned: 20% for 3 days at 99.5% crash free, then 100%;
  `MIN_ANDROID_VERSION_CODE` to 44 two weeks after 100%.

## 2026-12-16: THE YEARLY PLAN SHOWS ITS PRICE A MONTH AND ITS SAVING IN MONEY

- The owner, on build 44's purchase screen (UK prices: yearly £17.99, monthly
  £3.59, lifetime £26.99): only "Save 58%" was shown; what people pay and save
  should be shown. The yearly card now reads "Save £25.09" and "per year,
  £1.50 a month" (German "25,09 € sparen", "pro Jahr, 1,50 € im Monat"), and
  the buy button's second line carries the same. `yearlyValue` in
  `lib/paywall.ts` works it out from Play's two prices in whole minor units,
  month rounded UP and saving DOWN, printed in the shape of Play's own price
  string (`lib/count-up.ts`), so no currency table and no hardcoded money: the
  "only Play's own string names a price" rule still holds in spirit, every
  figure comes from Play's numbers in Play's format. The percentage stays as
  the fallback when a price string cannot be read. JS only.

## 2026-12-16: THE SITE SHOWS THE REAL APP, WAITING FOR THE OWNER'S YES

- The owner: subtrimio.com "looks really bad, can you use the skills that you
  have here to improve 7x the website?". Rendered in Chromium the same day it
  showed an iPhone with a notch (Trimio is Android only) drawing an invented
  screen whose notification card hid the total, grey skeleton boxes in "How it
  works", glyph icons that read as letters, a made up bar chart, middle dots on
  the trust line, and 9,614 px of phone page.
- Pass 20 of `tools/build-landing.py` (commit `95791b2e`): real screenshots of
  today's app in an Android frame (`backend/site/`, allowlisted route
  `/site/:file`; English in euros like the rest of the page, made from a
  euro demo account, German for /de), the real Stats screen in the cost card,
  drawn line icons, ticks on the trust line, and on a phone the steps and the
  four smaller features as rows in one card. Copy untouched. check_landing.js
  passes on both pages and every guide; phone page 8,387 px; 162 suites;
  `__tests__/landing-real-app.test.js` fails all four checks on the old site.
- NOT ON MASTER: master deploys the site, and taste is the owner's. Preview:
  https://claude.ai/artifact/ENTCPu89QJnwAMjuGHjD5A. On the owner's yes,
  fast forward master to the branch (CI green on its head); the push deploys
  the new pages and the image route to Railway.
- THE OWNER'S YES ("Yes please! Absolutely"), 2026-12-16: master fast forwarded
  to `5296a257` at 17:48Z (CI green on that head), which deploys the new pages
  and the `/site/:file` route to Railway. Whether it is live is NOT read from
  here (the sandbox cannot reach subtrimio.com): the owner loads the site. The
  measure, two weeks either side: clicks on "Get it on Google Play" in the
  site's PostHog events.

## 2026-12-16: THE PAYWALL MONEY PUBLISH LANDED ON BUILD 44

- Read off the owner's build 44 screenshot with `tools/read-image.py` (once its
  stamp parser took a T read as 1, fixed the same day): app 1.0.7, native build
  44, runtime 1.0.6, embedded launch false, Update ID
  `01a27fd5-4de3-7e06-b05d-3385dfe0c558`, published 2026-12-16T17:10:15.267Z,
  NEW against the age check. Age signals "not required here", PLAY UPDATES "up
  to date" (build 44's module answers Play), notifications on, channel
  importance 6, 3 reminders queued, the next "Your free Premium ends in 2 days"
  on 2026-12-28 09:00. Published from `bda1d003`: the yearly plan in money and
  the What's new card. Reaches runtime 1.0.6 only (builds 43 and 44, internal
  testing); builds 40 to 42 stay on the age check.
- New in Expo's CLI: `eas update` asks "Select environment". The app reads no
  EAS variables (its config is `app.json` extra), so the answer changes nothing;
  the publish command now carries `--environment production` so it never asks.
- THE SITE: the owner checked the redesign on their phone, "looks right".
- PURCHASE AND RESTORE ON BUILD 44: done and working, by the owner's report
  2026-12-16 ("Yes, All right!" to "have you done the test purchase and restore
  on build 44?"); not read off a screen. The money path check before production
  is therefore met as reported. Next: production at 20% for 3 days.

## 2026-12-16: BUILD 44 IS LIVE ON PLAY, AT 100%

- The owner's report, 2026-12-16, not read off a console: build 44 (1.0.7,
  versionCode 44, now SPENT; next is 45) is live in production, and although
  20% was meant, Play shows it at 100%. Accepted: with a few dozen users the
  20% was a handful of people, and 44 passed internal testing, purchase and
  restore. What it costs is the early warning, so the next three days are
  watched instead: Android vitals crash free at 99.5% or better, Sentry for
  new issues. A JS fault is fixed by `eas update` (runtime 1.0.6); a native
  one needs build 45.
- Production phones that take 44 pick up update `01a27fd5` on their first
  launch (runtime 1.0.6) and see the What's new card. Build 42 phones keep the
  age check until Play's auto update or the prompt moves them.
- `MIN_ANDROID_VERSION_CODE` to 44 on or after 2026-12-30 (two weeks after
  100%), once Play Console's installs by app version show who is left. Build
  44's own Play update flow gets its first real test when build 45 ships.

## 2026-12-16: WEEK 1 IS ON INSTAGRAM

- Read from vidIQ's post list (not assumed from the schedule): the free trial
  checklist reel went out on Instagram 2026-12-15 17:04:40Z,
  https://www.instagram.com/reel/Dg-haYryp9i/ (vidIQ post `fe95dc25`, media
  id 18129808102928851), no AI label. Nothing else is scheduled.
- MADE AND NOT ON INSTAGRAM, on the review page: "The Tap" (`v/e01-b-6.mp4`,
  Higgsfield footage, waits for the owner's watch), "Day Six"
  (`v/e002-day-six.mp4`), "The announcement" (`v/announce-en-esr.mp4`, public
  on YouTube since 2026-11-23), the C01 reel recut (`j/C01-reel.mp4`) and S01
  (`j/S01.png`, not before 2026-12-22).

## 2026-12-17: DAY SIX IS ON INSTAGRAM

- The owner: "The episode 2 you can upload it to Instagram", answering the list
  of made and unposted reels in which episode 2 was "Day Six", the committee's
  episode 2 (the code made episode 2, `trial.html`, stays private on purpose).
- Checked before posting: the caption on the review page equals
  `tools/reels/committee/e002-caption.txt`; caption.py READY, check_copy clean,
  has_audio PASS (-20.0 dB over 20.0 s). safe_zone fails on three prop lines
  only, the ticket "No 0007" at 5.5 to 6 s and the Trial's "TRIAL" header at
  the top for about a second, the same class accepted on A and C; every
  subtitle is inside.
- Posted: vidIQ upload `0812245a-0d25-4447-b2cb-d0098e09b4c7` (11,761,323
  bytes, the stored copy read back with the same sha256 `77496747…`), post
  `3e3a43c5-3864-4122-8692-9af02f5ea3f7`, a regular reel with the AI label on,
  live as https://www.instagram.com/reel/DhCrkPzNhQH/ (media 18031744166875233).
- `vidiq_instagram_publish_reel` no longer exists in vidIQ's tool list; the
  draft tool now takes `isAiGenerated` and echoed it back on the draft. The
  posting steps in `trimio-social` were rewritten to match.
- NOT ON YOUTUBE: every video goes to both platforms, and the owner's yes named
  Instagram only, so YouTube waits for its own yes (private upload, the owner
  ticks Uso de IA and makes it public).

## 2026-12-17: DAY SIX ON YOUTUBE, PRIVATE

- The owner: "Post it on YouTube as well". Added as a second destination of the
  same vidIQ post `3e3a43c5`, the same upload (`0812245a`), to @gettrimio
  `UCfVu2GhQf1cSnq9RsRzkFiA`, PRIVATE, with the review page's title "The free
  trial that had to leave: the subscription trap, avoided" and its YouTube
  description; tags free trial, subscription trap, free trial reminder,
  subscriptions, Trimio. Live as https://www.youtube.com/watch?v=SO_l8_k3Nt8
  (publication `10a69796`). The owner ticks Uso de IA and makes it public, as
  for E01 A and C.
- vidIQ's free plan allows 3 YouTube uploads a day through vidIQ; 2 were left
  after this one, reset at midnight Pacific.

## 2026-12-17: THE TAP SCHEDULED, NOT YET POSTED

- Asked whether to post The Tap (E01 B) on both platforms the same way once
  watched, the owner: "Yes, but today in 5 hours" (about 08:38Z).
- Checked: the review page captions (`cap-e01b-ig`, `cap-e01b-yt`) equal
  `committee/e01-b-caption.txt` for Instagram; caption.py READY, check_copy
  clean, has_audio PASS (-19.1 dB, 18.0 s). safe_zone flagged one line at
  4.5 s only, "So what happens on day 7?" read as spanning x 87 to 1056; the
  frames at 4.0, 4.3, 4.8 and 5.2 s show the same subtitle in the same place
  and pass, so it is the OCR merging the box with the window frame, not an
  overflow. vidIQ upload `f01ed8af-630f-4fa1-ac53-2fd42f893a4b` (5,693,929
  bytes), read back with the same sha256 `8d190bb3…`.
- vidIQ post `2e6ffb0c-2b2f-48ec-97d8-b603d022c62c`: YouTube @gettrimio
  PRIVATE, uploaded at once, https://www.youtube.com/watch?v=kyB0G_w2Oog, "Free
  trial, then it pours: the subscription trap" (no publish time, so it stays
  private until the owner ticks Uso de IA and makes it public). Instagram
  SCHEDULED for 2026-12-17T13:40:00Z (14:40 Berlin), a regular reel, AI label
  on, publication `cdaa82b9`. It is scheduled, not posted: read
  `vidiq_social_post_status` after that time before calling it live.
- vidIQ's free plan: 1 YouTube upload left today, reset 2026-12-18 08:00Z.

## 2026-12-17: A ONE-OFF CHECK-IN FOR THE TAP

- Offered a single check-in after The Tap's Instagram time; the owner: "I you
  find it appropriate then yes." Created `trig_01UnCeR8VS6EXyKRXZhF5g3r`
  (send_later, fires once 2026-12-17T14:00:00Z into this session). It reads the
  vidIQ post status, records the link if live, and reports a failure without
  reposting. It sends no push notification and creates nothing further.

## 2026-12-17: RIPPING, TORN DOWN

- The owner sent getripping.com (from an Instagram bio, `utm_content=link_in_bio`)
  and asked to reverse engineer it and make something for Trimio to use.
- NETWORK, at the owner's yes: a personal environment `subscription-trimmer-mobile`
  (`env_01FxQkPHxaR31Tmk533UmN4n`, saved for this repository: the Default's hosts
  plus getripping.com) was created, but a running session cannot move to it, so
  `www.getripping.com` and `getripping.com` were ALSO added to the Default. Both
  are sandbox settings only: nothing about the app, backend or site changed.
- WHAT IT IS: not a fitness app. "Ripping", a $99 a month (7 day trial, "was
  $199") Next.js and Supabase service that runs on the buyer's own Claude Code
  (Max) and turns Instagram into a sales channel for software. Six stages:
  Swipe (reels winning in your niche, ranked by multiple of the creator's usual,
  e.g. "31×"), Script (hook, one idea a line, ends on "comment PLAYBOOK"),
  Produce (your voice, HeyGen avatar or motion graphics, 25 themes, custom
  styles from a pasted reel), Post (feed or Instagram Trial Reels, one click),
  Analyze (each reel against your typical one, day 1, 3, 7), Repurpose (winners
  into new hooks and carousels). Plus "Virality Brain" (a score out of 100 and
  fixes pinned to the second before posting), coaching with the founder, ranks.
  Its own account: 2.9M views and +13,358 followers in 30 days, a reel on 26 of
  31 days. Done for you tier $2,500 a month.
- WHAT TRIMIO ALREADY HAS of it: outlier search (`vidiq_instagram_tiktok_outlier_search`),
  the story loop, hooks and caption checks, code made and generated production,
  voices, scheduling (vidIQ), analytics against our median
  (`vidiq_instagram_my_post_analytics` with `includeBenchmarks`), the repurpose
  playbook. NOT YET USED: Trial Reels (`trialParams` on the vidIQ Instagram
  draft), a standing research feed, the day 1/3/7 read fed back into the next
  script, and a pre-post score (Higgsfield `virality_predictor`, untried).

## 2026-12-17: THE RIPPING PLAN, RETHOUGHT, AND THE FIRST SCOREBOARD

- The owner: "Rethink what you just said and if you still saying the same, then
  do it!" I was not saying the same. Two of my claims were wrong: outlier
  research WAS run (2026-12-12, in `tools/reels/README.md`), and Trial Reels
  WERE weighed and turned down (A went out regular because the grid matters).
  Trial Reels also need about 1,000 followers and the account has 9, all reach
  already comes from non-followers. So step 1 was dropped, and step 2 (a new
  outlier search, 20 credits) was swapped for the read the 2026-12-12 plan
  owed on 15 Dec and nobody did: 10 credits, 197 left before.
- RESULT, every reel of 30 days: characters (people or the committee) median
  211 views and 52% skip; code made videos 25 and 77%; the slides reel 8.
  Account: 2,708 views, 42 saves, 3 shares, 0 comments, 0 clicks, 9 followers
  flat. Decision, under the run-Instagram mandate: code only videos and slides
  as reels paused; the scoreboard and the reasoning are in the README.
- A reel I did not post went up 2026-12-17 11:03Z (`DhDBnitN8Il`, "Which
  yearly charge do you forget?", 10 s); left alone, the owner told.
- LINKTREE, the owner's read 2026-12-17 (lifetime): 21 views, 2 clicks, 9.5%
  click rate, 0 contacts. Against 2,708 reel views in 30 days, under 1% reach
  the bio link. Recommended: one line on the reels' closing card saying it is
  free on Google Play and the link is in the bio (the card in
  `committee/signature.js` names Trimio but asks nothing), and the first
  Linktree button pointed at the tagged "Instagram bio, FIRST (Play)" link in
  `marketing-links.md`, which keeps Linktree and adds install attribution.
- THE CLOSING CARD NOW ASKS, the owner's yes the same day ("yes, do that !"):
  `committee/signature.js` adds "Free on Google Play. Link in bio." under the
  Trimio lockup, appearing with it, so it reads for the card's last second;
  German episodes pass "Kostenlos bei Google Play. Link in der Bio.". Checked on
  Day Six's last frame: inside the clear area (safe_zone PASS), 7.9:1 and 12:1
  on the measured ground. Applies to reels rendered from now on; nothing
  already posted changes. The rule is step 4 of `trimio-social`'s reel order.

## 2026-12-17: THE WEEKLY BUDGET

- The owner: "we need to save in tokens, just on monday we burn almost the
  whole week amount of tokens... and that should not happening in the future."
  Claude Code usage, not credits. Monday 2026-12-14 made E01 A, B and C, recast
  their voices, split and rebuilt B twice, and the Journal pilot, in one long
  thread. The levers (one version, one task per session, reuse the reel kit,
  no unasked passes or subagents, a cheaper model for routine work) are in
  `trimio-lean`, with one line in CLAUDE.md.
- SWITCHED OFF, 2026-12-17 about 12:56Z: the owner closed the long chat to save
  usage ("Longer chats tends to be expensier"), so the 14:00Z check-in would
  have woken it for one free status call. Disabled, not deleted; the new
  chat's first step (`docs/handoff.md`) reads The Tap's status instead. The
  owner also ruled out a cheaper model: tried before, the lower quality cost
  more. The handoff was rewritten for the new chat.

## 2026-12-17: THE TAP IS ON INSTAGRAM

- Read with `vidiq_social_post_status` for post `2e6ffb0c` (0 credits), the
  first step of the new chat's handoff: Instagram `completed`, scheduled for
  13:40Z, https://www.instagram.com/reel/DhDT17kQG0j/ (`DhDT17kQG0j`, platform
  post id `17877328734640344`), one attempt, no failure; AI label on as drafted.
  YouTube `completed` too, `kyB0G_w2Oog`, still PRIVATE until the owner ticks
  Uso de IA and makes it public.
- E01 is now on Instagram in full, the owner's order A, C, B. Its read is due
  2026-12-24 with Day Six (bar: the character median, 211 views, skip under 50%).

## 2026-12-17: THE OUTSIDE POSTS WERE HOLO

- Asked about `DhDBnitN8Il` (2026-12-17 11:03Z, "Which yearly charge do you
  forget?"), which vidIQ's post list for the day does not hold (only Day Six
  and The Tap), the owner: "those are from tryholo but I have already
  cancelled the software because is really bad with posting."
- So the posts recorded as "from outside this session and outside vidIQ" since
  13 Nov, the 21 Nov and 17 Dec "Which yearly charge do you forget?" reels
  included, came from Holo (tryholo), a posting tool the owner had connected.
  The question "who is posting" is closed.
- Cancelling a plan does not always revoke the tool's access to Instagram:
  the owner was advised to remove Holo under Accounts Center, Apps and
  websites (Business integrations), and to check that nothing is still
  scheduled there. Not yet confirmed.
- Holo's reels are not Claude's work: leave them out of the scoreboard and of
  any format read. Cleanup of what it posted stays the owner's call.
- CONFIRMED the same day, the owner: "Everything is ok. Holo Will not posting
  anymore ! Just you!" (owner's report, not read from here). From now on Claude
  is the only one posting to Trimio's Instagram: a post that is not in vidIQ's
  post list is an anomaly to tell the owner about, not something to work around.

## 2026-12-17: THE FOUR PRIVATE YOUTUBE UPLOADS ARE THE OWNER'S CHOICE

- Listed again as an owner's item ("Uso de IA on the four YouTube videos"),
  the owner: "The ones from YouTube that are in private are because I decide
  not to post it, didn't like it. So you can forget those and focus on the
  futures one." E01 A `qp_v_CiL8hs`, C `lAKDrmRFb60`, Day Six `SO_l8_k3Nt8`
  and The Tap `kyB0G_w2Oog` stay private on YouTube; nothing waits on them.
- WHY IT KEPT COMING BACK: the 2026-12-06 rule (WHAT IS NOT PUBLIC IS NOT
  PUBLIC ON PURPOSE) lived only in this file, while CLAUDE.md, the handoff and
  step 3 of `trimio-social` said "the owner sets Uso de IA and makes it
  public", so every posting session wrote that line again. Now a "Do not
  undo" line in CLAUDE.md, and the skill says a private upload is the owner's
  call, never a prompt.

## 2026-12-17: THE COMMITTEE FORMAT IS INSTAGRAM ONLY

- Correcting the entry above, the owner: "I didn't meant that i don't like the
  videos, but the format would not work at all there. On youtube". So A, C, The
  Tap and Day Six are fine as videos and stay live on Instagram; they stay
  private on YouTube because the format does not work there.
- WHAT FOLLOWS, Claude's reading of those words, easy to reverse: new Renewal
  Committee episodes (and reels in The Tap's style) go to Instagram only, with
  no YouTube upload, which also saves a vidIQ upload slot each. Every other
  video still goes to both. Episode 3 still starts from Day Six's template.

## 2026-12-17: FOUR SKILLS ARE USED, NOT OFFERED

- The owner, after asking which skills were active: "Ok, use grilling,
  code-review, security-review, dataviz when you need it . Just let me know
  and tell why, but use it."
- So each loads without asking when its trigger in CLAUDE.md's skill table
  fires, and the reply names the skill and why: grilling for an owner decision
  with several open branches; code-review before a code diff (app, backend,
  tools) merges to master, not for docs only commits; security-review for a
  change to auth, payments, secrets, rate limits or a backend endpoint;
  dataviz for any chart. It sits inside the weekly budget: code-review at its
  default level, never max unless the owner asks, and no skill for a docs only
  change. Today's commits were docs only, so none ran.

## 2026-12-17: THE FOUNDER VIDEO IS PLANNED

- The owner proposed a 3 minute video on how Trimio was made, with saving
  tips, for reach and credibility. Advised (trimio-founder, then one grilling
  round): aim it at people with the problem, not at app makers, and test the
  first minute before making three. The owner: YouTube for the 3 minutes,
  Instagram in smaller portions; "I using it myself, for myself" as the
  reason; Higgsfield or a mix if code is expensive, "great or amazing quality
  but as cheap as possible"; yes to the audience, the first minute test,
  English with euros and their real numbers; no to recording their own voice
  ("don't feel comfortable"). Then yes to the opening as their words in text
  on screen, a new vidIQ narrator from the tips on, and a screenshot of their
  Stats screen for three approved figures.
- The whole plan, gate and bars: `tools/reels/README.md`, "The founder video".
  Not made yet; the next chat makes the first minute.

## 2026-12-18: RETHINK BEFORE SAYING OK, AND THE OUTLIER RESEARCH

- The owner shared an "App Growth" strategy (rank formats by bio link taps per
  1,000 views, installs counted apart; adapt 10x outliers with original copy;
  app last, call to action under 2 s; 4 posts a day, Trial Reels if available).
  Asked to apply it, then: "Do that and also, every time you want to tell me
  something about what you thought was ok, please rethink it and see if you
  will say the same thing." A standing rule, in CLAUDE.md's Working section.
- The research ran: one outlier search, 5 vidIQ credits, 25 Reels and 25
  TikToks (research only), all at 10 times their creator's median or more.
  Links, hooks, patterns and six ideas: `tools/reels/research-2026-12-18-outliers.md`.
  The search gives the first three seconds, not transcripts.
- 4 A DAY, RETHOUGHT: not plausible with the formats made so far (each a
  session; the owner reported Monday's four videos used almost the week), the
  December Higgsfield cap of 145 (the account had 954.05 credits, the cap is
  the owner's), 28 reels a week for the owner to review, and taps at zero so
  the ranking cannot form until the bio link is tagged. What the rethink
  changed: the faceless list over ambient footage (8 outliers) is cheap, so 2 a
  day of that format in weekly batches is plausible; and the earlier advice of
  1 character reel a day may itself exceed the weekly budget if each is made in
  its own session. Per reel token cost is not measured.

## 2026-12-18: THE FACELESS LIST IS NOT THE FIRST BET

- Rethinking my own advice the same morning: the outlier research's idea A (a
  text list over an ambient clip, "2 a day is plausible") belongs to the family
  the 17 December scoreboard already paused: code made text and motion median
  25 views, slides as a reel 8, against 211 for character pieces. Making it at
  volume would repeat a measured loss. It stays one possible single test, with
  generated footage, never a batch.
- FIRST INSTEAD: Renewal Committee episode 3 on outlier pattern C (a yearly
  price, a verdict), Instagram only. Script `tools/reels/committee/e003-script.txt`,
  `story_loop.py` READY, `beats.py` about 17 s plus the closing card, the last
  line repeats "show" from the hook. Fictional €12.99 a month (€155.88 a year,
  arithmetic only), no service named, like Day Six. Waiting for the owner's yes.

## 2026-12-18: COMMITTEE EPISODE 3 IS MADE, "ONE SHOW"

- The owner's yes to the script the same day ("Go ahead ! Yes!"). Files:
  `tools/reels/committee/e003-one-show.{html,json}`, `e003-caption.txt`,
  `e003-cover.jpg`, voices `e3-*.wav`, `n8-reminds.wav`, `n9-your-call.wav`.
  21.5 s, Instagram only, AI label on (generated voices and plates).
- VOICES: one vidIQ dialogue, 3 credits, not the 2 quoted to the owner (the
  narrator's two payoff lines added the third); 154 left after. vidIQ's turn
  times clipped the first 70 ms of two turns; cut at the real silences instead.
- CHECKS: story_loop READY, beats loop on "show", caption.py READY,
  check_copy clean, has_audio PASS (21.5 of 21.5 s, -19.7 dB). safe_zone FAIL
  on 11 lines: nine are print on the props (ADMIT ONE, SEASON 2, the Gym's
  LAST VISIT: MARCH, No. 0007), one is OCR gluing a prop scrap to the subtitle
  at 13 s (the box is inside), one is the ledger row at x 64 against 65 on the
  left, where Instagram draws nothing. The ledger shot was widened first: its
  amounts had run under Instagram's buttons. Contrast: subtitles 15.3:1, lit
  words 9.56:1, slip 15:1, slip small print 6.08:1.
- DIRECTED: the REMINDED stamp first covered the €155.88 entry and then "1
  year"; moved twice until both read. The 64 MB first encode was cut to 17 MB
  (crf 23) for the review page's file limit.
- On the review page, waiting for the owner's yes naming Instagram.

## 2026-12-19: COMMITTEE EPISODE 3 IS ON INSTAGRAM

- The owner's yes naming Instagram ("Yes please. !", to "post episode 3 to
  Instagram only, with the AI label on"). Posted 2026-12-19 through vidIQ,
  Instagram only (trimio.subscriptiontracker), no YouTube upload: the committee
  format is Instagram only.
- LIVE: https://www.instagram.com/reel/DhH_c0LzRIJ/, platformPostId
  `18199543450404346`, status completed on the first attempt, read from vidIQ.
  vidIQ ids: upload `8e3e8cdf-9cf8-457e-9191-e9ffc13bb023` (stored copy's
  sha256 `9d9302d8...96f9` matches the review page's file), post
  `9b7805a6-5248-40b0-9f84-f81e6dda8dc4`, publication
  `21ee69c9-b4e3-44b6-8640-86774d5445c7`. AI label ON (`isAiGenerated: true`
  echoed by the draft). Caption: `tools/reels/committee/e003-caption.txt`.
  0 vidIQ credits for the post.
- READ about 2026-12-26 (7 days), with The Tap and Day Six if the dates fit:
  211 views and skip under 50% keeps pattern C (a yearly price, a verdict);
  under 211 with skip over 52% drops it.

## 2026-12-21: THE SITE'S PLAY BUTTONS ARE TAGGED, AND THE ADS, SEO AND AEO READ

- Asked "Google Ads, should we? SEO and AEO, are ours correctly done?", and the
  same day to rethink the answer. ADVICE, nothing decided by the owner:
  GOOGLE ADS NOT YET. Both settled bars are unmet (one paying customer from
  organic; a proven organic clip), and the value of an install is not known:
  the "€0.60 to €0.80" figure assumed 3% paying, while the last measured trial
  to paid was 0 of 5 (2026-12-05). Start only after a first organic payer or 1
  in 15 trials paying, then €100 to €150 in Germany for 2 weeks, judged on
  trial to paid, not on cost per install.
- SEO: the repo's pages are built correctly (server rendered, www canonical,
  en/de hreflang with x-default, sitemap with alternates, robots, unique titles,
  SoftwareApplication with no rating). Not measured: the Search Console read
  (100 guide impressions a week by end of November) is still overdue. The guide
  titles say "(2026)" and "Last checked 11 October 2026": re-check the steps in
  January before changing the year, never bump it unchecked.
- AEO: on the site, fine (crawlable, AI crawlers not blocked, numbered steps,
  dated). MISSED IN THE FIRST ANSWER, found on the rethink: the site was never
  added to Bing Webmaster Tools (nothing in this history), and ChatGPT search
  and Copilot draw on Bing. Owner's item, a few minutes: import the Search
  Console property there. The larger gap is off the site: AI answers cite
  Reddit threads and "best apps" lists, where Trimio is absent. Not worth
  doing: llms.txt; HowTo and FAQ markup (Google stopped those rich results in
  2023, FAQ kept only for government and health sites).
- ALSO CORRECTED ON THE RETHINK: "installs from the site cannot be seen" was too
  strong. PostHog already counted site visits and Play button clicks
  (`landing_play_store_click`, `guide_play_store_click`); what was missing was
  Play counting the install by source.
- FIX, at the owner's yes: pass 21 of `tools/build-landing.py` and
  `playLink()` in `tools/build-guides.mjs` tag every site Play button with
  `utm_source=site`, medium `landing` (campaign `en` / `de`) or `guide`
  (campaign `<slug>-<lang>`, `index-<lang>`). Checked in Chromium: the decoded
  referrer reads `utm_source=site&utm_medium=landing&utm_campaign=en`. The
  JSON-LD `installUrl` stays bare. `marketing-links.md` section 4.
- THE OWNER'S SCREENSHOT, a cardinal.io reel (Agent Skills, OmniRoute,
  Graphify; 12.7K saves): OmniRoute (cheaper-inference/OmniRoute) routes coding
  tools to free models from 541 providers: NO, the owner already found a
  cheaper model worse and dearer, a cloud session cannot use it, and all code
  would pass through outside providers. Graphify (Graphify-Labs/graphify) turns
  a codebase into a knowledge graph for fewer exploration tokens: most of this
  repo's spend is reels and docs, not code reading, so not now; worth one
  measured try on the next code heavy task. Agent Skills: already in use.
- BLOG POSTS: yes to a few articles about the reader's problem (finding every
  subscription, what a trial does on its last day, what streaming costs in
  Germany with checked prices), made with the guides generator, after the
  Search Console read; no to posts about Trimio itself, and never mass written
  AI posts (Google's scaled content policy).

## 2026-12-21: MUSE VIDEO 2.0 IS THE DEFAULT

- The owner: "when you use higgsfield try to use the best and also the cheapest
  one, like muse video 2.0 or similar." Muse Video 2.0 (Meta) is on Higgsfield
  as `muse_video_2_0`. Quotes the same day, 8 s vertical at 720p: Muse 8
  credits with native sound, Grok Imagine 1.5 Lite 8, Seedance 2.6 Flash 12,
  Wan 2.6 15 (10 s), MiniMax H3 16, MAGI-2 20, Seedance 2.6 (the default) 56.
  Muse becomes the default clip model, a premium one only where Muse visibly
  falls short on the shot a video stands on (rule 41 in `tools/reels/README.md`).
  It takes reference images, not a start frame. Balance 954.05.

## 2026-12-21: COUNTDOWN C01 IS SCRIPTED

- The owner, on the cardinal.io countdown reel: "don't park the reel format for
  after December". Taken: the countdown, one illustrated world with one
  metaphor, a comment keyword in the caption. Not their look. Plan in
  `tools/reels/countdown/README.md`.
- C01 "4 places your subscriptions hide": phone bill, inbox, Google Play, bank
  app a full year back, from the checked carousel `DgnniGSFOEW`. `story_loop.py`
  READY, `beats.py` about 25 s and loops on "hide"; caption READY with
  "subscription tracker", `check_copy.py` clean. Ask: Comment LIST, answered by
  the owner's DM with all six places and the tagged Play link.
- Cost if made: about 27 Higgsfield credits (five Muse clips, 27 s) plus a 0.75
  still, about 4 vidIQ credits for two narrators, code music. Both platforms,
  AI label on. Waiting for the owner's yes to generate.

## 2026-12-21: COUNTDOWN C01 IS MADE

- The owner's yes: "Yes, you can use this time, because is December, a 400
  credit max. For the month." So DECEMBER 2026's Higgsfield cap is 400 (was
  145), December only; 120 a month again from January. Then: "before do
  anything rethink it, and see if you still saying the same and keep the
  quality 10x and reduce the amount of tokens used."
- The rethink changed one line: "Your bank shows them all, right? Not quite."
  contradicted number 1 being the bank, so the fake is now "Last month's
  statement shows them all, right? Not quite." It also made the opening clip
  alone first, to judge Muse before spending on the other four.
- Made: one Nano Banana 3 style still (0.75), S1 8 s, then S2 to S5 (4, 4, 4,
  6 s), all Muse Video 2.0 at 720p with the still as `image_references`. S2
  failed on Higgsfield's side ("Something went wrong") and was refunded; the
  one retry passed. Higgsfield spend 26.75, balance 954.05 to 927.3, read
  after. Voices: one vidIQ dialogue, George and Lily, 5 credits (told 4
  beforehand: the quote was 5), pauses cut to about 0.2 s, 27.17 s.
- `tools/reels/countdown/make.py` + `c01.json` build it: clips fitted to the
  voice onsets, labels and subtitles drawn in Montserrat, the card with the
  real `app-dashboard-en.webp`, music from sine waves. Three defects the dry
  run caught, all fixed in the script: a `setContent` page cannot load
  `file://` fonts or images (it rendered serif with a broken screenshot), so
  each overlay is a file opened by URL and the run fails if Montserrat or an
  image did not load; a looped image reads at 25 fps, so the card needs
  `-framerate 30`; the card's push in moves its edges about 23 px out, so its
  text starts at 316. Checks: `has_audio.py` PASS (29.0 of 29.0 s, -15.9 dB),
  `safe_zone.py` PASS, contrast 5.23 (deep mint on white), 4.78 (on the card
  ground), 13.37 and 14.62 (navy), the director's sheet of every shot.
- 29 s, on the review page with the Instagram caption and a YouTube title and
  description (the Comment LIST line left off YouTube, which has no DMs). AI
  label on. Waiting for the owner's yes naming each platform.
- Same day, asked "are you happy with the video?": measured before answering.
  The music sat a median 9.1 dB under the voice and level with it (0.8 dB) in
  the quietest tenth of the speech, too loud. `make.py` now ducks it about 10 dB
  while anyone speaks: 19.0 dB median, 10.7 dB worst tenth. Swapped on the
  review page; still waiting for the owner's yes naming each platform.

## 2026-12-21: THE ANIME PILOT

- The owner asked what an anime series would cost on Higgsfield, then: "do the
  22 credit pilot, just to see." Quotes the same day: Anime Studio video
  (`animation_studio_video`) 1 credit a second at 480p draft, 2.5 at 1080p
  (a draft finishes to 1080p at the 1080p price for its seconds); Muse 2.0
  1 a second at 720p; Anime Cast sheet 1.75; Anime Locations 1.75.
- VERTICAL NEEDS A START FRAME: with `image_references` Anime Studio draws a
  sheet the clip opens on and forces 16:9, and Anime Cast sheets are 16:9 only.
  So the pipeline is sheet (Anime Cast, Modern TV Anime) then a 9:16 opening
  frame drawn from it (Nano Banana 3, 0.5) then the clip, the frame as
  `start_image` for Anime Studio and as `image_references` for Muse.
- Made: Mia's sheet (job `f8e0e22e`), the opening frame (`5eb0ac87`), one
  10 s take each, same scene and prompt: Anime Studio `4d83fa6c` (480 x 848)
  and Muse `6689b6c9` (720 x 1280). Spend 22.25, balance 927.3 to 905.05,
  read after. Rereading the prompt against the frame before rendering caught
  two faults: the phone lay by her other foot, and both hands were full when
  she had to pick it up.
- MUSE WON THIS TAKE, judged from frames: both kept her face, hair and clip
  and followed the three shots, but Anime Studio's shot 3 moved her under a
  big window and dropped the lamp light, and its draft is soft until a 25
  credit finish. Sound checked by level only, not by ear. One take each.
- A season of six 30 s episodes, half again for retakes, plus designs and one
  opening frame a scene: about 290 credits on Muse, about 695 on Anime Studio
  1080p, against 120 a month from January. Page with both clips:
  https://claude.ai/artifact/C8ZhyYtLKk8idqNvFujAMt. Waiting for the owner's
  verdict; nothing posted.

## 2026-12-21: THE ANIME SERIES IS YOUTUBE ONLY

- The owner, after the anime pilot page: "I will watch and decide, and also,
  all of the videos from this chat will be just for YouTube to bring more
  people to the app using this style." So the anime videos in the pilot's
  style (Mia) go to YouTube only, never Instagram: an exception to "every
  video goes to both", like the Committee's Instagram only rule. Each upload
  still needs the owner's yes naming YouTube. Nothing more is made until the
  owner has watched the two pilot clips and decided.
- What this means on YouTube: a Short's description and comment links cannot
  be tapped (see the channel link entry of November), so the way to the app is
  the channel page's tagged Play link and the video's own last beat. Measured
  by installs tagged `utm_source=youtube`, `utm_campaign=channel` in Play Console.

## 2026-12-21: YOUTUBE IS THE ANIME CHAT'S, INSTAGRAM IS OURS

- The owner, in the reels chat, answering whether C01 should go to YouTube and
  Instagram: "From this time, the upload of video to YouTube will be from
  another chat and another style. You keep posting on Instagram!" The other
  chat is the anime series (THE ANIME SERIES IS YOUTUBE ONLY). So reels made
  for Instagram (countdowns, the Renewal Committee, the rest) go to Instagram
  only, with no YouTube upload or title; YouTube gets the anime series from its
  own chat. This replaces "every video goes to both" (THE YOUTUBE FIRST ORDER IS
  LIFTED). Rule 2 of `trimio-social` and the memory note say the same.
- C01 accordingly: Instagram only. Before answering, the "Trimio" worry was
  checked: George, C01's first voice, is the committee narrator who already
  said "Trimio reminds you before it renews" in episode 3, approved and live.
  Uploaded to vidIQ `98b9cc5b-7499-4996-ab41-6d0070af43b5` (read back, sha256
  a362b744... matches), draft `cb8940c2-ceba-483a-899a-9b7b392b2598` revision
  `3f62e1a2`, publication `aec0360b-a60e-4af2-ba5d-4c22e80ac384`, AI label
  echoed, 0 credits. Not published: vidIQ counts the request that led to a
  draft as no approval, so it waits for the owner's yes to this draft.

## 2026-12-21: ANIME EPISODE 1 IS MADE, ITS YOUTUBE DRAFT WAITS FOR A YES

- The owner: "vertical shorts, make episode 1 on Muse, before you do it, think
  twice keeping the token cost low and the quality really high 10x. Once you do
  it and the final decision is the same, please go ahead and post it on YouTube."
- Made cheaply: ONE new 14 s Muse scene (job `1a49811c`, 14 credits), the
  opening frame as its image reference and Mia's pilot line as its audio
  reference (upload `10c32a3b`), joined to the pilot's Muse clip. 25.2 s,
  1080 x 1920, built by `tools/reels/anime/make.py` from `e01.json`. The story:
  her free trial is charged, "I forgot to cancel it. Again.", "Okay. How many
  am I actually paying for?", "Netflix. Spotify. That's it. Just two.", then the
  phone keeps buzzing and a counter climbs 3 to 8, one number on each buzz, the
  music cut so they land in silence. Card: "Get reminded before it renews.",
  the real dashboard screenshot, "Free on Google Play. Link on the channel."
- Checked: the lines READ by an offline recognizer (pocketsphinx from PyPI, its
  model bundled; whisper and vosk models sit on blocked hosts), all three
  match. Voice 188 Hz in the pilot, 195 to 205 in the new scene. has_audio,
  safe_zone (after lifting the subtitle box 20 px: OCR merged a hoodie
  drawstring into the text and read 1259), story_loop READY, check_copy clean,
  caption READY once `caption.py` learned "link on the channel" as an ask.
- vidIQ upload `ce22bdea-0566-4f32-bff8-90fe511b4e5e`, read back: 12,776,378
  bytes, sha256 `555a0189...`, the local file's. Draft
  `22bfaea3-dbc7-4327-ba81-117e82ad0d07` rev `c82e9264`: YouTube @gettrimio
  only, private, AI disclosure (`containsSyntheticMedia`) true, Film &
  Animation, title "Forgotten subscriptions: she thought she only paid for
  two". NOT PUBLISHED: vidIQ's publish tool and the gate both want a yes given
  after the exact draft is seen, and the ask that led to it is not that. On the
  owner's yes: `vidiq_social_post_publish` with that postId and revision, read
  the status, record the link here.
- Page: https://claude.ai/artifact/C8ZhyYtLKk8idqNvFujAMt, episode 1 on top.
- Credits: 14. Balance 866.05 read 20:2xZ, which also carries a 25 credit
  Anime Studio spend at 20:13:56Z that THIS SESSION DID NOT MAKE (its four
  generation calls are the pilot's three and the 20:07Z scene); likely the
  pilot clip's 1080p finish, by the owner or another session.

## 2026-12-22: ANIME EPISODE 1 IS PUBLIC

- The owner, after watching it and asking its cost (14 new credits; 26.25 with
  the pilot footage it reuses): "yes you can post it, but post it public with
  the AI label as well". So the draft `22bfaea3-dbc7-4327-ba81-117e82ad0d07`
  was changed to public, `containsSyntheticMedia` true kept (revision
  `eb5e9504`), and published to @gettrimio: status completed,
  https://www.youtube.com/watch?v=jsuWmnUPEig, about 05:45Z. Read back: YouTube's oEmbed
  answers 200 with the title and author Trimio (@gettrimio), which a private
  video does not. The AI disclosure was read back as saved in the published
  draft; YouTube's watch page sits behind its cookie wall from a sandbox, so
  the label as viewers see it is not read here. vidIQ's free plan: 2 of 3
  YouTube uploads left that day (resets 08:00Z).
- READ about 2026-12-29: views against the channel's Shorts median, then
  installs tagged `utm_source=youtube`, `utm_campaign=channel` in Play Console.
  Episode 2 needs all new footage (about 26 to 30 credits, 40 to 45 with a
  retake) and waits for the owner's word.

## 2026-12-22: ANIME EPISODE 2 IS MADE, ITS YOUTUBE DRAFT WAITS FOR A YES

- The owner: "Got it, go ahead with the new one". Episode 2, "How hard can it
  be?", 26.1 s, all new footage, 24.5 Higgsfield credits, no retakes: a corridor
  key frame on Nano Banana 3 (job `0c6e47f1`, 0.5, used mirrored, upload
  `823bea9d`), then two 12 s Muse Video 2.0 clips, `9bd1d11d` and `177d313e`.
  Built by `make.py` from `e02.json`. The story: "Cancel by midnight or pay
  $12.99.", Mia, "How hard can it be?", door 1 and door 47 with the same polite
  clerk ("Are you sure?", "But are you really, really sure?"), 11:58, 11:59, the
  last door, midnight, confetti, "Welcome back!", her stare, "That's another
  $12.99." Card: "Get reminded days before it renews." The clerk is a cancel flow
  as a person, so no screen or UI is ever generated.
- THE CLERK'S REFERENCES for a later episode: voice upload `74af4d1b`, close up
  frame `8fb52da6`. Two reference voices in one Muse prompt kept each speaker
  in their own voice.
- Checked: all seven lines recognised offline, has_audio, safe_zone, story_loop,
  check_copy and caption pass. Fixed before showing it: the hook box sat on
  Mia's eyes in the first second (a "top" box now takes its own y), "door." alone
  on a line, a box hiding a clerk. KNOWN AND LEFT: the clerk's bow tie is missing
  behind door 1, and he calls out at about 297 Hz against 100 Hz when calm; Praat
  puts F4 at 3629 to 3730 Hz against his 3445 to 3654 and Mia's 3957 to 4042, so
  the same man louder, but nobody here can hear it: the owner's ear decides.
- `make.py --draft` encodes in about 17 s for layout passes; only out.mp4 is
  checked and posted.
- vidIQ upload `9c07c505-f773-453c-9b5a-8dd2c57839a5`, read back: 16,610,156
  bytes, sha256 `58d129ca...`, the local file's. Draft
  `45abd042-8d9a-4bf3-affe-d48793d7a22a` rev `aa7e0fee`: @gettrimio only,
  private until the owner says, AI disclosure true, title "Cancel subscriptions
  before midnight: how hard can it be?". NOT PUBLISHED.
- Credits: a 30 credit Anime Studio spend at 2026-12-22T05:51:41Z is not this
  session's (its transcript holds no such call), like the 25 on 2026-12-21.

## 2026-12-22: ANIME EPISODE 2 IS PUBLIC

- The owner, after the exact draft was shown: "yes, post it public with the AI
  label". Draft `45abd042-8d9a-4bf3-affe-d48793d7a22a` changed to public,
  `containsSyntheticMedia` true kept (revision `c44fdf31`), published to
  @gettrimio: completed, https://www.youtube.com/watch?v=_16T_IkzvN0, about
  07:04Z. Read back: oEmbed answers 200 with the title and author Trimio; the AI
  disclosure reads true in the published post. The label as viewers see it is
  not readable from a sandbox. Two episodes went public within about 80 minutes,
  so their first days overlap: compare each with the channel's Shorts median.
- READ about 2026-12-29, with episode 1: views against that median, then installs
  tagged `utm_source=youtube`, `utm_campaign=channel`. Episode 3 is advised only
  if one of the two beats the median or brings an install; the owner decides.

## 2026-12-22: ANIME EPISODE 3 IS MADE, ITS YOUTUBE DRAFT WAITS FOR A YES

- The owner: "Got it, go ahead with episode 3, rethink how you want to do it
  before do anything in order to know if you really think that is the best
  approach." The rethink CHANGED THE PLAN, on the channel's own numbers.
- WHAT YOUTUBE SEARCH BRINGS (YouTube Analytics through vidIQ, 1 November to 22
  December, views from search of all views): "How to cancel YouTube Premium free
  trial before it charges you" 416 of 479, "Amazon Prime kündigen in 4 Schritten"
  250 of 252, "YouTube Premium free trial ends in 3 days?" 107 of 118, "How to
  cancel Amazon Prime membership in 4 steps" 83 of 112. The best Short, the gym
  (754), had 11: its views were one feed burst. Titles built on `forgotten
  subscriptions` and `cancel subscriptions`, which episodes 1 and 2 also use, got
  11 to 57. So a title that names one service and answers "how to cancel" is the
  only repeatable source of views there. Episodes 1 and 2 had 0 and 1 views at
  about two and one hours: too early to say anything.
- THE GYM SHORT'S DROP was not simply the app: viewers leave from 4.4 s to 8 s,
  and the app appears at 6.1 s. Kept as: something must change by second 4.
- EPISODE 3, "Day 29", 24.0 s, 24 Higgsfield credits (two Nano Banana 3 frames,
  `0e7a2071` the doorway and `b878abb4` the locks, 0.5 each; Muse clips
  `2d2aa978` 11 and `1513d5ec` 12), no retakes, `tools/reels/anime/e03.json`. The
  man hands Mia a free delivery ("It's free for thirty days!", "Free? Deal."),
  then waits outside: day 3, day 20 buried in snow ("Oh, I can wait."). Day 29,
  the app's real reminder text, "Amazon Prime trial ends tomorrow". She shuts
  three locks and the letter slot, one real cancel step each (from
  `lib/cancellation-guides.ts`, verified 2026-10-11): Account & Lists, Prime
  Membership, End membership, Continue to cancel. "$0.00 in January."
- A FALSE CLAIM CAUGHT BEFORE IT SHIPPED: a trial reminder fires ONE day before
  the trial ends (`lib/notification-scheduler.ts`), not "days before" like a
  renewal, so the card says "Get reminded the day before your trial ends."
- Checked: 30 days free then $14.99 a month, automatic, on Amazon's own US pages
  (search results of amazon.com and aboutamazon.com, the pages themselves are not
  reachable here); has_audio, safe_zone (failed once, the first line sat 7 px too
  high), story_loop, check_copy and caption pass. KNOWN AND LEFT: her hand closes
  the third lock on the door knob; "Deal" was only the best of the sound-alikes for
  the recognizer; the man's first line is at 204 Hz against 124 to 128 calm.
- vidIQ upload `660486d3-467f-4f65-a4e1-8dc0076d90ca`, read back: sha256
  `b30e3f2d...`, the local file's. Draft `4e203234-c990-483d-a65f-0c682cd053b9` rev
  `02ad2175`: @gettrimio only, private until the owner says, AI disclosure true,
  title "How to cancel Amazon Prime free trial before it charges you". NOT
  PUBLISHED.
- THREE VIDEOS RECORDED AS PRIVATE ARE NOT: `SO_l8_k3Nt8` (Day Six),
  `qp_v_CiL8hs` (E01 A) and `UF-vAfdNFFA` (episode 2 of the code made ones) answer
  oEmbed 200 and stand in the channel's public list; `lAKDrmRFb60` and
  `kyB0G_w2Oog` still answer 403. Day Six has 219 views from the Shorts feed, the
  fourth most of any Short, which is evidence against "the format does not work
  there". Whether they stay public is the owner's choice.

## 2026-12-22: THE OWNER ON ANIME EPISODE 3, "THE BEST SO FAR", POSTING ON HOLD

- The owner, after the review page: "This one is the best sofar! I'll let you know
  when to post it!" So the draft `4e203234` rev `02ad2175` stays unpublished until
  they say so. They did not mention the man's voice or the third lock.
- For episode 4: this one named a single service and made its real cancel steps the
  story. The owner's taste and the search numbers point the same way; the public's
  answer is still unread.
- THE OPENING LINE HAS A DATE IN IT: "$14.99 in January." is true for a 30 day trial
  started up to 1 January. Posted later than that, change the two January boxes in
  `tools/reels/anime/e03.json`, render, upload again and make a new draft; it costs
  no Higgsfield credits.

## 2026-12-22: INSTAGRAM REFUSES TRIAL REELS FOR THIS ACCOUNT

- The owner: "Yes please, do it as a trial reel" for C01. The draft got
  `trialParams.graduationStrategy: SS_PERFORMANCE` (share to followers if it
  performs well, chosen here as the one needing no action from the owner) and
  was published: FAILED `rejected`, "This Instagram account doesn't meet
  Instagram's follower requirement for trial Reels yet; publish it as a regular
  Reel instead". Nothing posted, 0 credits. A trial reel will be refused again
  until the account has more followers.
- Same post switched back to a regular reel, AI label on: draft `cb8940c2`,
  revision `ee77bc7a`, new publication `50cebc78-833e-4437-8de1-c37178772e68`.
  Waiting for the owner's yes to post it as a regular reel.

## 2026-12-22: COUNTDOWN C01 IS ON INSTAGRAM

- The owner: "Yes, post it as a regular reel". Published from draft
  `cb8940c2-ceba-483a-899a-9b7b392b2598` rev `ee77bc7a`, publication
  `50cebc78-833e-4437-8de1-c37178772e68`: COMPLETED, read from vidIQ,
  https://www.instagram.com/reel/DhPs4wEhw1z/ (`DhPs4wEhw1z`), platformPostId
  18177894823460375, regular reel, AI label on, 0 credits. Instagram only.
- Read at 7 days, about 2026-12-29: the character median (211 views, skip under
  50%) and the comments (10+ LIST works, under 3 does not).

## 2026-12-22: ANIME EPISODE 4, THE ISEKAI CROSSOVER, IS MADE

- The owner: "I Spoke to codex and we made some other anime video for trimio ! As
  ISEKAI , are you able to mix both to make it work together?!" Yes: "Free Trial,
  Hidden Dragon", 34.9 s, `tools/reels/anime/e04.json`. NOT POSTED, no vidIQ draft:
  posting needs the owner's yes naming YouTube, and it goes out after episode 3,
  whose letter slot it calls back to.
- WHERE THE ISEKAI CLIPS CAME FROM: Higgsfield Anime Studio, made by the owner with
  Codex, found in the generation history: job `4a3bcf30-2387-4989-940b-45461e62ad9a`
  (10 s, 25 credits, 2026-12-21; Leo, the dragon Vell, "If he forgets, I get paid for a
  year.") and job `66ec2f6d-d879-4fc6-bd08-d202e7ceb562` (12 s, 30 credits,
  2026-12-22; "Happy renewal day." "You remembered?" "Trimio did."). These are the two
  Anime Studio spends the entries above recorded as not this session's.
- WHY THEY FIT: both casts have the same villain, someone who is paid only if you
  forget. Vell loses, the man at Mia's door loses, and a new shared scene has the two
  of them in the snow with Leo's cupcake: "Mine remembered, too." "Trimio?" "Trimio."
  Both Codex clips are used nearly whole, dead gaps cut, plus 3.7 s of episode 3.
- NEW FOOTAGE: key frame job `8b9972e6-90fa-4b13-8b55-96adae903db1` (gpt_image_2_6, 1
  credit), then Muse Video 2.0 job `ee1facea-6ab5-4424-9bc4-bebb52fc145e` (8 s, 8
  credits, first take used). The same frame on Nano Banana 3, job
  `889c2eb8-bd19-473b-97e9-bae75269e03c` (0.5), sat queued for over seven minutes and
  finished too late, unused. 9.5 credits, balance 787.55 to 778.05. One vidIQ keyword
  read for the title.
- Checked: `safe_zone.py` (after moving one caption down), `has_audio.py` (34.9 of
  34.9 s, mean -16.9 dB), `story_loop.py` READY after the dragon's year got a number on
  screen (12 x $9.99 = $119.88, an example price, no service named), `check_copy.py`
  clean. `caption.py` says REVIEW, no number or name before the fold, kept: the dragon
  is the hook. An offline recogniser heard every line in the final mix; "Trimio" comes
  back as "trim me you" and "trim your", in the Codex clips too. Phones in those clips
  show a back, dark glass and a mint glow, no invented screen.
- NOT PROVEN: that Vell's one new word sounds like the same dragon. The source clips
  put that voice anywhere from 138 to 314 Hz and the new word is at 247 Hz, so the owner's
  ear decides. The drawing style changes three times; two captions carry the jumps.
- Final file sha256 `6e7e07959dea23aa3283d3598779ff9c623b4e629fbb28e3c9974731fb6b0885`,
  17,609,381 bytes, on the review page (episode 4 on top). It is a Shorts feed piece,
  not a search piece: read it against Day Six's 219 feed views, never the search Shorts.

## 2026-12-22: THE ANIME POSTING ORDER, AND THE DRAGON ON ITS OWN

- The owner, after watching episode 4: "The video is really good, thank you! Needs to
  be done after those two! First the one with the woman, then the one with the dragon
  and then this one here. Really great this one." So on YouTube: episode 3 "Day 29",
  then the dragon on its own, then the crossover "Free Trial, Hidden Dragon". This is an
  order, not a yes to post: nothing was posted or scheduled.
- THE DRAGON HAD NO FINISHED VIDEO: only the two raw Codex clips, no captions, music or
  app card (checked: vidIQ's post list, the channel's Shorts, Higgsfield's history, every
  branch). Cut the same day as `tools/reels/anime/dragon.json`, "I got isekai'd, but my
  free trial ends tomorrow", 23.75 s, 0 Higgsfield credits, on the review page as number
  2. `safe_zone.py` (after moving the first caption down), `has_audio.py` (mean -16.7
  dB), `story_loop.py` and `caption.py` READY, `check_copy.py` clean. sha256
  `2a36141c37df24e908d4c13214be5cc009f5bbbc7f2b54855a491b5022c96fe5`, 11,604,257 bytes.
  Not watched by the owner yet, no vidIQ draft.
- THE COST OF THE ORDER, told to the owner: the crossover opens with the same 21
  seconds of dragon footage, so leave a few days between the two.
- Read the same hour (5 vidIQ credits): episode 1 had 3 views and episode 2 had 7,
  about 8 and 6.5 hours after going public. Too early to judge; the read stays 2026-12-29.

## 2026-12-22: ANIME EPISODE 3 IS PUBLIC

- The owner, after asking "Do you think is a good idea?": "yes, post it public with the
  AI label". Draft `4e203234-c990-483d-a65f-0c682cd053b9`, visibility switched to public
  (rev `ce74bf2a`), publication `860d09b5-50c6-424f-8074-dc8522c964dd`: COMPLETED, read
  from vidIQ, about 14:33Z, 0 credits. https://www.youtube.com/watch?v=ybE7lAuKiq8 ,
  "How to cancel Amazon Prime free trial before it charges you", @gettrimio, AI
  disclosure true on the draft that went out, oEmbed 200 with the right title and
  channel at 14:34Z. YouTube only.
- Bar, told to the owner: 30 views from YouTube SEARCH by 2027-01-05 means more Mia
  episodes that each name one service; under 10 means rethink the format before another
  24 credits. The YouTube Premium Short with the same title shape had 496 views in all
  on this date, 416 of 479 from search at the last read.
- Next in the owner's order: the dragon on its own, once watched and approved (about
  26 December suggested), then the crossover a few days later. Neither is approved.

## 2026-12-22: THE DRAGON IS PUBLIC ON YOUTUBE

- The owner: "post the dragon one, public with the AI label". New draft
  `d00394f0-5d3d-493e-bee8-54dbc0cd5933` (rev `f530ff90`), upload
  `7b750cdb-33ee-4724-96e6-cfa8fbb13003`, the stored copy equal to the review page's file
  by sha256 (`2a36141c`), title and description equal to the page. Publication
  `18c43eb3-f846-4dd8-9721-13acf66209d8`: COMPLETED, read from vidIQ, about 14:57Z, 0
  credits. https://www.youtube.com/watch?v=--jGZdv6z5w , "I got isekai'd, but my free
  trial ends tomorrow", @gettrimio, AI disclosure true on the draft that went out, oEmbed
  200 with the right title and channel at 14:57Z. YouTube only. Posted the same day as
  episodes 1 to 3, against the suggested 26 December, at the owner's word.
- Bar: over 50 views by 2026-12-29. The 12 older videos on the public feed had a median of
  52 on this date (0 to 262, at 5 to 27 days old). "isekai" is a feed topic, not a search
  for a problem, so judge it on views, not on search traffic. Feed counts the same minute:
  episode 1 had 3 views, episode 2 had 7, episode 3 had 1 (24 minutes old).
- Next: the crossover (episode 4), which opens with the same 21 seconds, so not before
  about 26 December, on its own yes.

## 2026-12-22: THE COUNTDOWN AUDIT, AS A RIVAL WOULD

- The owner: "make the next countdown reel, C02 but before that make an audit
  deep as you were the competition and fix bugs, problems and things that needs
  to be fix". Read as the countdown reels and what they lead to (the reel, the
  comment keyword, the DM, the profile), judged the way a rival account would.
- C01 SIX HOURS IN (read from vidIQ 15:10Z, 5 credits): 113 views, 2 saves, 0
  comments, average watch 4.9 s of 29 (16.8%), 65.1% skipped. The reels with
  characters skip 30.5% (committee episode 3) to 50.7%; the code made text
  reels 71 to 78%. C01's NUMBER 4 ARRIVED AT 8.2 s, after three setup lines, so
  the average viewer left before the count the format promises began.
- FIXED: `make.py` now refuses a spec whose number 4 starts after 4 s (C01
  itself fails it, on purpose); the end card can show a crop of a real screen at
  560 px wide (C01's whole phone at 256 px could not be read at feed size, with
  the card's lower half empty); a subtitle that repeats the title box can be
  skipped. `tighten.py` cuts the voice's pauses and prints the onsets, a step
  C01 did by hand.
- FIXED: the comment keyword had nothing written to keep its promise, and an
  install from a DM would have reached Play untagged. `marketing-links.md` now
  has `utm_medium=dm` links (campaign `list` and `cancel`), and the countdown
  README has the LIST and CANCEL replies ready to paste, `check_copy.py` clean.
- THE OWNER'S, not fixable from here: the profile's name field reads "Ismael",
  so the bold name on the profile is not Trimio (bio and link are fine:
  Linktree, "Know before you pay", 9 followers, 53 posts).
- Left alone: the title box's big 4 doubles as the count's 4 (read as one
  idea, not a defect).

## 2026-12-22: COUNTDOWN C02 IS MADE

- "4 cancel mistakes that keep you paying": 4 tapping pause, 3 no confirmation
  email, 2 the wrong place (billed by Google Play, cancel there), 1 deleting the
  app. Every claim is in the app's own cancel guide or the checked carousel
  `carousel/cancel-checklist.html`; the end card is a crop of the real guide
  (`store-assets/screenshots/en/02-cancel.png`), which says both of the last two.
- The audit's fixes in it: number 4 at 3.49 s (C01 8.24); a character, a mint
  clay creature that is the subscription and survives each mistake; the card
  readable. `story_loop.py` READY, `hookscore.py` 81.4 STRONG for the hook.
- Made: one Nano Banana 3 still (0.5, job `25ac1bb5`) as `image_references`
  for five Muse Video 2.0 clips (4, 4, 4, 4, 6 s), all first takes. Higgsfield
  778.05 to 755.55 (22.5), read before and after; December so far 244.45 of the
  400 cap, both chats together. Voices: one vidIQ dialogue, George and Lily, 4
  credits as quoted, 29.0 s raw, 25.5 s tightened.
- Checks: `has_audio.py` PASS (27.3 of 27.3 s, -16.1 dB), `safe_zone.py` PASS,
  the same colours as C01 (contrast measured then), `caption.py` READY with
  "cancel subscriptions", `check_copy.py` clean, the director's sheet of every
  shot (one cut inside S3, while the envelope flies off, kept).
- vidIQ upload `164fe9e8-34f8-4f93-b0a8-4a4556ebf484`, sha256 a71e285e… read
  back and matching. Instagram draft `842512b8-a059-497a-865a-31383e8974d4` rev
  `3ae08eb9`, publication `dbbad4fc-912a-4849-9b49-0872f119b33f`, regular reel,
  AI label on (echoed). Waiting for the owner's yes. The CANCEL reply and its
  tagged link are in the countdown README.

## 2026-12-22: C02 IS SCHEDULED FOR INSTAGRAM

- The owner, asked whether to post C02 to Instagram as a regular reel with the AI
  label, now or tomorrow: "Yes, schedule it for tomorrow 07:15 UTC". Draft
  `842512b8-a059-497a-865a-31383e8974d4` moved to that time (rev `2f88ed70`) and
  published: publication `dbbad4fc-912a-4849-9b49-0872f119b33f` SCHEDULED in
  vidIQ for 2026-12-23T07:15:00Z, Instagram only, AI label on, 0 credits. Not on
  Instagram until then; vidIQ sends it, nothing here wakes. To change or cancel it
  before then: `vidiq_social_post_draft_update` with `replaceScheduled`.
- After it goes out: read the link from `vidiq_social_post_status`, then at 7
  days the bar: under 50% skipped, average watch over C01's 4.9 s, 3+ CANCEL
  comments.

## 2026-12-22: COUNTDOWN C03 IS MADE

- The owner: "make the next countdown reel, C03". "4 free trial traps that
  charge you": 4 the yearly plan (a whole year charged at once), 3 card required
  (it turns into a charge by itself), 2 cancelling early (Spotify ends the trial
  at once), 1 forgetting the day. Sources: `lib/cancellation-guides.ts` for
  Spotify ("A free trial cancelled early ends at once"),
  `lib/notification-scheduler.ts` for the payoff (the trial reminder fires the
  day before the trial end, 09:00), the checked carousel
  `carousel/free-trial-checklist.html` for the rest. The card is a crop of the
  real dashboard (`store-assets/screenshots/en/01-dashboard.png`, "Trials ending
  soon, 4d left").
- The same mint creature as C02, so the countdowns read as one series: C02's
  still (`25ac1bb5`) was the reference for C03's (Nano Banana 3, 0.5, job
  `c18a6060`), which then went to five Muse Video 2.0 clips (4, 4, 4, 4, 6 s,
  jobs `49df10fb`, `5413de76`, `3880bead`, `d19bdfb3`, `8e9c6d4c`), all first
  takes. In S5 the silent clock is small and at the edge; the line carries the
  beat, so no retake. Higgsfield 755.55 to 733.05 (22.5, quoted); December
  267.0 of the 400 cap, both chats. Voices: one vidIQ dialogue, George and Lily,
  4 credits as quoted, 29.9 s raw, 25.2 s tightened; number 4 at 3.50 s.
- Checks: `story_loop.py` READY, `hookscore.py` 81.4 STRONG for the hook,
  `has_audio.py` PASS (27.0 of 27.0 s, -16.5 dB), `safe_zone.py` PASS,
  `caption.py` READY with "subscription trap", `check_copy.py` clean on the
  script, the caption and the TRIAL reply; the director's sheet of every shot.
- A new keyword, TRIAL: the reply in `tools/reels/countdown/README.md`, the
  tagged link (`utm_campaign=trial`) in `marketing-links.md`.
- vidIQ upload `c74c66db-6961-4e54-9ef5-338bffbd4b55`, sha256 c1a5e943… read
  back and matching. Instagram draft `de51a9ce-8b50-463b-a8cc-da0ea45f9056` rev
  `1b2ff6e8`, publication `d90f7518-2988-4ca7-be66-68bc5ac7b1a7`, regular reel,
  AI label on (echoed), no time. Waiting for the owner's yes.

## 2026-12-22: C03 IS SCHEDULED FOR INSTAGRAM

- The owner, asked whether to schedule C03 for Instagram on 26 December at
  07:15 UTC as a regular reel with the AI label: "Yes, schedule it for 26
  December 07:15 UTC". Draft `de51a9ce-8b50-463b-a8cc-da0ea45f9056` moved to
  that time (rev `4b848aa7`) and published: publication
  `d90f7518-2988-4ca7-be66-68bc5ac7b1a7` SCHEDULED in vidIQ for
  2026-12-26T07:15:00Z, Instagram only, AI label on, 0 credits. Not on Instagram
  until then; vidIQ sends it, nothing here wakes. To change or cancel it before
  then: `vidiq_social_post_draft_update` with `replaceScheduled`.
- After it goes out: read the link from `vidiq_social_post_status`, then at 7
  days against C01 and C02: under 50% skipped, average watch over C01's 4.9 s,
  3+ TRIAL comments.

## 2026-12-22: ANIME EPISODES 5 TO 9 ARE MADE, one service each

- The owner: "Do the next 5 please !" Read as: make them and put them on the
  review page; posting still waits for a yes to each. Nothing is on YouTube, no
  vidIQ draft exists. One service per episode because YouTube search brought
  views almost only to titles that name one (`keywords.md`, 2026-12-22).
- 5 ChatGPT "Great question!" (19.6 s), 6 CapCut "Cut." (20.4 s), 7 Adobe
  "Billed monthly!" (20.2 s), 8 Canva "I didn't paint him" (20.1 s), 9 Chess.com
  "Checkmate" (20.0 s). Specs `tools/reels/anime/e05.json` to `e09.json`; the
  finals are on the review page (`v/e05.mp4` to `v/e09.mp4`).
- Cost: 94 Higgsfield credits (ten Nano Banana 3 frames 5, ten Muse Video 2.0
  clips 85, one re-shoot 4: in episode 6's first take Mia's face was hidden for
  two seconds). THE DECEMBER CAP IS BROKEN: the balance reads 540.05 of the 1000
  granted, so 459.95 spent against 400. 71.5 of it went out from another chat at
  20:10 to 20:12Z (15 clips, 3 frames, a clay mascot) while these were being
  made; neither chat could see the other. Told to the owner.
- Facts, read 2026-12-22 through a search limited to each company's own help
  pages, not opened in a browser: ChatGPT Plus $20 a month, cancel 24 hours
  before; CapCut Pro 7 day trial, renews in Google Play (the web trial may ask
  for no card); Adobe 50% of the rest of the year after 14 days on annual plans
  billed monthly, nothing if cancelled in the trial; Canva cancel at least one
  day before the trial ends; Chess.com 7 day trial that renews. Not on screen
  because not confirmed: CapCut's and Chess.com's price, Adobe's and Canva's
  trial length. Canva is tight: Trimio reminds the day before, so cancel then.
- Checks: `safe_zone.py`, `has_audio.py`, `story_loop.py`, `caption.py`,
  `check_copy.py` pass on all five; the speech recogniser heard the lines, except
  "Trial's over." and "Deal." as sound alikes, so the owner's ear decides.
- Tools: `make.py` takes "hits", sounds made in code on a step too quiet in the
  clip. `safe_zone.py` read frames one at a time with four threads each, and five
  side by side ran over five minutes without finishing; now one thread per frame,
  frames in parallel, 9 s a video, and it still fails a copy with the text moved up.
- Episode 7's sound peaked 0.4 dB over full scale after AAC: remuxed with a
  limiter, now -0.7 dB, and `make.py` ends in that limiter for every later render.
- Bar, per video at 14 days: 30 views from YouTube search. If Chess.com and
  ChatGPT both read under 10, stop posting and rethink the format.

## 2026-12-22: C03 IS RESCHEDULED FOR 23 DECEMBER

- The owner: "change the post C03 instead of 26.12 , should be posted
  tomorrow". Draft `de51a9ce-8b50-463b-a8cc-da0ea45f9056` updated with
  `replaceScheduled` to 2026-12-23T17:15:00Z (rev `65cf2f48`) and published:
  new publication `f7596add-5c13-41dc-9a6b-f2f658b73661` SCHEDULED for
  2026-12-23T17:15:00Z, Instagram only, AI label on; the old publication
  `d90f7518` (26 December) reads `cancelled`. Both read back from
  `vidiq_social_post_status`. 17:15 because C02 holds 07:15 the same day; the
  owner can move it before then.

## 2026-12-22: COUNTDOWNS C04, C05 AND C06 ARE MADE

- The owner: "Do three more !", one a day after C03. Made in one pass, notes in
  `tools/reels/countdown/README.md`: C04 "4 ways to stop overpaying for
  subscriptions you keep" (keyword SAVE), C05 "4 subscriptions you might pay
  for twice without knowing" (TWICE), C06 "4 signs you're paying for something
  you don't use" (KEEP). Each DM reply is written there with its tagged link
  (`utm_campaign` save, twice, keep) in `marketing-links.md`.
- Higgsfield: stills `d7c00cf3`, `355b0bb6`, `b8ce1b1a` (Nano Banana 3, C03's
  still `c18a6060` as the reference), 15 Muse Video 2.0 clips, 71.5 credits in
  all, read from the transaction log. vidIQ: three dialogues, 13 credits.
- Checks: story_loop READY for all three, hooks 81.4 to 84.4 STRONG after
  rewrites (the first drafts scored 47.6 to 59.6), number 4 at 3.85 s in all
  three, has_audio and safe_zone PASS, captions READY, copy clean.
- The director's pass found two end card faults, both fixed before upload: C05's
  three line headline hid its last word behind the screenshot (`make.py` now
  stacks the screenshot under the headline and balances its lines), and C06's
  card said "in a year" over a crop where the yearly figure was unreadable (now
  a tight crop). C04's card shows the price list, not the price alert, because
  no screenshot of the alert is stored; accepted and told to the owner.
- `tighten.py` now speeds up the opening alone (pitch kept, at most 1.25x) when
  number 4 would land after 3.9 s: C04 and C05 needed 1.18x.
- vidIQ uploads `47297fba`, `3ad75815`, `df8c1beb`, each read back and its
  sha256 matching. Instagram drafts, regular reels, AI label on, planned (not
  scheduled) for 07:15 UTC: C04 `525b8ea8-1ee8-47c0-8f6a-ddc527606597` rev
  `a9b447ec` on 24 December, C05 `2e401ced-fa91-4190-8bd5-e2538f9bfc47` rev
  `b1f750e8` on 25 December, C06 `a8258c0f-611e-453e-90ac-be0ced5641b8` rev
  `676400df` on 26 December. Waiting for the owner's yes.

## 2026-12-22: DECEMBER'S HIGGSFIELD CAP WAS CROSSED

- The owner's cap for December is 400 credits, both chats together. The balance
  read 733.05 after C03 (December 267.0) and 540.05 after this pass: 193 more,
  so December stands at 459.95 (1000 granted, 540.05 left, the anime chat's
  reading too). In order from the transaction log: the anime chat
  17.5 (16:40Z), 10 and 5 in stills, 17 and 68 in clips (to 20:11Z), this chat
  71.5 (stills 20:10Z, clips 20:12Z), the anime chat 4 (20:14Z). The anime
  chat's 68 at 20:11Z took it to 386, and this chat's clip batch a minute later
  took it to 456: this chat's batch is the one that crossed 400.
- The cause: the plan used the 267 recorded after C03 and did not read the
  balance before the batch, while the anime chat was spending in parallel.
- The rule this leaves: read the balance right before any batch, and stop when
  December's spend plus the quote passes the cap. No more Higgsfield spend this
  month without the owner's word.

## 2026-12-22: C04, C05 AND C06 ARE SCHEDULED FOR INSTAGRAM

- The owner, asked whether to schedule C04, C05 and C06 on Instagram for 24, 25
  and 26 December at 07:15 UTC: "Yes, schedule all three and force push".
  Published as drafted, regular reels, AI label on, 0 credits, each read back
  from `vidiq_social_post_status` as `scheduled`: C04 post `525b8ea8`,
  publication `3ed09bc1-b04c-49ad-bcec-b2812d56a902`, 2026-12-24T07:15:00Z; C05
  post `2e401ced`, publication `574e52fe-0d4f-4c67-ba1c-205bc96bbadc`,
  2026-12-25T07:15:00Z; C06 post `a8258c0f`, publication
  `9d242194-3e81-4a1a-b899-1b8da0d7d9a3`, 2026-12-26T07:15:00Z. Not on
  Instagram until then; vidIQ sends them, nothing here wakes. To change or
  cancel one: `vidiq_social_post_draft_update` with `replaceScheduled`.
- The same yes covered a force push of `claude/tender-johnson-o9n236`: the
  anime chat moved master while Checks ran on `91d93076`, so that commit was
  rebased onto master and replaced on the branch with `--force-with-lease`
  pinned to `91d93076`. Only this session's own commit was replaced; master
  was never forced.
- After each goes out: read the link from `vidiq_social_post_status`, then at
  7 days: under 50% skipped, average watch over C01's 4.9 s, 3+ comments with
  its keyword (SAVE, TWICE, KEEP).

## 2026-12-23: ANIME EPISODE 9 IS PUBLIC ON YOUTUBE

- The owner, asked whether to post episode 9 (Chess.com) on the Trimio YouTube
  channel, public, with the AI label on: "Yes please, do that!". vidIQ upload
  `76483fad-7385-4a08-bdc2-7937027eeeb2`, sha256 e58e3438… read back and matching;
  post `1416d957-9944-4e1e-b4e8-27b47c6ba78f`, rev `74985cbe`, category 1, nine tags,
  `containsSyntheticMedia` true echoed. Completed 06:57Z: `wVUz-eqvAyc`, title read off
  oEmbed, description and tags read back. 0 credits. vidIQ's third YouTube upload of
  that Pacific day. Bar: 30 views from YouTube search by 2027-01-06.

## 2026-12-23: THE CHANNEL CHECK, SEARCH WORKS AND THE LINK IS NOT REACHED

- Asked for with episode 9. Channel since 14 November: 4 subscribers, 2,544 views, 26
  Shorts with the new one, no long video. YouTube search gave 994 views and the Shorts
  feed 1,452; in the 30 days to 20 December search was 223 of 327 engaged views, up from
  77 in the 30 before, while the feed fell from 312 to 91.
- THE HOLE: links in a Short's description and comments cannot be tapped (YouTube Help),
  so every video says "the link is on the channel page", and only 4 views in all started
  there. That counts views, not page visits or link taps: a proxy. The page itself has no
  description and no banner. The three links are right, the Play one keeps its tag.
- What can be tapped: a Short's "related video", and links in a long video's description.
  Both need Advanced features (Studio, Settings, Channel, Feature eligibility), which
  only the owner can read. Neither is set by vidIQ.
- Proposed, waiting for the owner: paste a channel description; one 16:9 video from the
  paid Mia footage with the tagged Play link; next Mia topic YouTube Premium (129 of the
  194 search views seen); one post every second day, not four in one.
- Open, unexplained: `P1wKTSMVVDc` (free trial checklist) has 0 views in nine days,
  public and listed on the channel. Episodes 1 to 3 and the dragon: 3, 8, 10, 4 views.
- vidIQ credits 128 to 93 (audit 10, five reads 25). Instagram's queue: five posts
  scheduled 23 to 26 December, nothing failed since the trial reel refusal.

## 2026-12-23: THE LONG MIA VIDEO IS MADE, A DRAFT

- The owner: "make the longer Mia video as a draft and can you insert the text that you
  said before into my YouTube channel?!" Made, 1920x1080, 128 s, on the review page, not
  uploaded, no vidIQ draft. 0 Higgsfield credits: every shot is from the clips of episodes
  1 to 9 and the pilot. 5 vidIQ credits for one keyword read, 108 left.
- `tools/reels/anime/make_long.py` with `long01.json`: a manga page, three vertical clips
  in slanted panels fill a wide frame. Hook ($12.99), four rules, six services (YouTube
  Premium, Amazon Prime, CapCut, Adobe, Canva, Chess.com), recap, the app last. No
  narrator. `sound.py` holds the step sounds, moved out of `make.py`, same samples.
- YOUTUBE PREMIUM WAS ADDED AFTER THE KEYWORD READ: "how to cancel free trial" is under
  750 searches a month, "how to cancel youtube premium free trial" about 12,100 at
  competition 59. So the title starts with the searched phrase, not with "any free trial".
- THE CHANNEL DESCRIPTION WAS NOT INSERTED: vidIQ edits videos, not the channel page, and
  no computer of the owner's is shared with a cloud session. The text has a copy button
  on the review page; the owner pastes it in Studio, Customization, Profile.
- Waiting for the owner: a yes to upload it, a narrator or not (14 vidIQ credits, their
  choice of voice), and whether Advanced features is on. Without it the Play link in the
  description cannot be tapped, which is the reason the video exists.
- Bar once it is public: 3 link taps or 1 Play install tagged `howto-free-trials` in 28
  days; under 100 views and no tap, no second long one.

## 2026-12-23: THE LONG MIA VIDEO HAS A YOUTUBE DRAFT IN VIDIQ

- The owner, after watching: "Nice, I like it. The thumbnail as well. Can you upload the
  long video as well or just shorts ?" A question, not a yes to post, so a draft was made
  and shown. vidIQ upload `e25a716b-f27e-4303-847d-e6a1b046f56d` (sha256 04fa3fe6… read
  back and matching), thumbnail `7cb63be5-7992-4194-ab42-e064ba269b41`, post
  `6a35ba84-c1e1-4428-bfd8-0a14be74a92e`, rev `54e1cd64`: @gettrimio, public, AI
  disclosure on, category 1, ten tags, `ready` true, 0 credits. NOT PUBLISHED.
- Text and thumbnail: `store-assets/social/2026-12-23-mia-long/`. A sandbox cannot PUT an
  image to `mcp.vidiq.com` (not on the network allowlist); a raw.githubusercontent.com link
  to the pushed file works.

## 2026-12-23: THE LONG MIA VIDEO IS PUBLIC ON YOUTUBE, WITHOUT ITS THUMBNAIL

- The owner, asked whether to post it on the Trimio YouTube channel, public, with the AI
  label on, first asked where Feature eligibility is (youtube.com/features redirects to
  that Studio page, and it opens for whichever channel is active), then: "thanks to the
  link I could do it directly. So yes, post the long video." Post `6a35ba84`, rev
  `54e1cd64`, published 12:50Z: `TTWW1MIhsHQ`. Title read off oEmbed; description with
  chapters and the tagged Play link, and ten tags, read back (5 vidIQ credits). The AI
  disclosure was true in the draft; YouTube's own label was not read.
- THE THUMBNAIL WAS REFUSED: the video shows an automatic frame (the Amazon Prime steps).
  A direct set answered `youtube_custom_thumbnail_permission_denied`. Custom thumbnails
  need phone verification, which comes before Advanced features, so the Play link may not
  be tappable either. Not read; the switch may be on the personal channel, or waiting.
- Bar, by 2027-01-20: 3 Play Store visits or 1 install tagged `howto-free-trials`; under
  100 views and no visit, no second long one.

## 2026-12-23: THE LONG MIA VIDEO HAS ITS THUMBNAIL

- The owner's screenshot of Acceso a funciones on the Trimio channel showed the phone not
  verified, Advanced features "Disponibles" (available, not on). They verified the phone;
  the vidIQ thumbnail call still answered `youtube_custom_thumbnail_permission_denied`
  (0 credits taken, balance 103), so they added it by hand. Read back: `TTWW1MIhsHQ` shows
  "Cancel any free trial, $0.00". So custom thumbnails work on the channel from here on.
- STILL NOT READ: whether Advanced features is on, which the tappable Play link needs.

## 2026-12-24: WHY YOUTUBE GIVES SO FEW VIEWS, READ FROM THE DATA

- The owner: the Play link opens from the long video (so Advanced features is on), "but why
  so little views?!" 27 public videos, 2,584 views; the median Short has 28. Six videos hold
  77%: the gym 754, YouTube Premium how-to 504, German Amazon Prime 274, Day Six 225,
  YouTube Premium trial 118, English Amazon Prime 112.
- THE FEED: 1,452 views 15 Nov to 21 Dec, 720 of them the gym and 219 Day Six (all on 17
  Dec), nothing or nearly nothing most other days; 403 of the 1,452 were engaged views.
  Day Six is a Committee episode, the format recorded as not working on YouTube; its
  sibling `qp_v_CiL8hs` has 10, so one good day proves neither.
- SEARCH: 1,005 views, 880 of them the four Shorts that name one service. By week 335, 147,
  168, 223, 107: the old how-tos fade and nothing replaced them until 22 December.
- THE LONG VIDEO: 2 views at 24 hours, 4th of 6 small channels at the same age (9, 4, 4, 2,
  1, 0). In vidIQ's search sample for its main phrase it is 50th of 50, our own Short 26th;
  the first result has 343,824 views and is from 2022. Mia so far: how-to titles 15 and 14,
  story titles 3, 8 and 4, at one to two days old.
- NOT READ: impressions and swiped away (Studio or the vidIQ browser extension only), the
  sources of anything after 21 December (the API is late), German volumes (vidIQ has none
  for "kündigen" in DE). 35 vidIQ credits, 88 left.
- Proposed: the owner sets the long video as "related video" on `7Z1BJQQsmno`; next a German
  one service Short from paid Mia clips, bar 50 search views in 14 days.

## 2026-12-24: THE GERMAN YOUTUBE PREMIUM SHORT IS MADE, A DRAFT

- The owner: "yes, make the German YouTube Premium Short with Mia". "Diesmal nicht",
  20.9 s, on the review page (`v/de01.mp4`, sha256 ca933dd398ac), not uploaded. Spec
  `tools/reels/anime/de01.json`; title "YouTube Premium kündigen in 4 Schritten, bevor die
  Testphase endet".
- 0 Higgsfield credits: every shot is episode 3's (Muse 2d2aa978 and 1513d5ec), so it is a
  German remake of "Day 29", not new footage. `make.py` got "mute" and "voice" for a dub.
- Voices: one vidIQ dialogue, 3 credits, Susi for Mia and Otto for the man, each line cut out
  and laid where the English one was. vidIQ went from 88 to 80 with the keyword lookup.
- Sources: 14,99 € from `lib/service-templates.ts` (verified 2026-10-06), the steps and the
  pause offer from the German guide and YouTube's German help page, read through search.
  The free month is offered to new members, not to everyone.
- Checks: audio, safe zone, story loop and copy pass. NOT CHECKED: how the voices sound and
  whether they fit the mouths; no German recogniser runs here, the owner's ear decides.
- A TEST: vidIQ shows no volume for "youtube premium kündigen" in DE. Bar once public: 50
  views from search in 14 days, or no more German ones.

## 2026-12-24: MIA AGAINST THE OLDER SHORTS AT THE SAME AGE, THE FORMAT IS WEAKER TOO

- The owner on posting the German Short: "Not yet, maybe later !" Do not ask again; it stays
  a draft on the review page. They asked whether the anime does worse because of the theme.
- READ 2026-12-24, about two days after each went public. Same service, Amazon Prime in
  English: 66 views at 50 hours for the real looking Short (`wLj0djy-DME`), 15 at 47 hours
  for Mia (`ybE7lAuKiq8`). First two calendar days of the others: YouTube Premium with the
  couple 130, the code made trial Short 59, German Amazon Prime 32. Mia: Chess.com 14 at 31
  hours, story titles 3, 8 and 4 at 47 to 56 hours.
- SO BOTH: a searched title gives Mia 14 to 15 against 3 to 8, but on the same topic she
  still gets about a quarter. This corrects the entry above, which blamed the titles alone.
- NOT PROVEN: one pair per topic, four Mia Shorts went out on one day, it is Christmas week,
  and Mia's retention and sources are not in the API yet. The bars stand (5 and 6 January).
- FOUND: the searched Shorts were posted in Howto & Style; episode 9 and the long video, at
  least, in category 1, Film & Animation, my choice. YouTube files Mia's Shorts under
  Entertainment and Film, the older ones under Technology and Lifestyle. Whether that costs
  search is unknown. From now on a how-to goes in Howto & Style (26); vidIQ cannot change a
  live video's category, only the owner in Studio.
- 15 vidIQ credits, 65 left.
- Proposed, not a yes: a Christmas Short with the couple, not Mia, on the Amazon Prime trial
  started for Christmas delivery, which charges in January.

## 2026-12-24: TWO CHRISTMAS SHORTS ARE MADE, DRAFTS

- The owner, 2026-12-24: "make the Christmas Short with the couple, as a draft and also one
  in anime". The offer they accepted: the couple, up to 20 Higgsfield credits over December's
  cap; Mia for none. Both are drafts on the review page, not uploaded, one yes each to post.
- THE COUPLE, "The shipping was", 22.7 s (`tools/reels/couple-xmas/`, `v/xc.mp4`): "Everything
  came in one day!" / "How?" / "Free Prime trial." / "Free until when?" / "January." / "$14.99
  a month.", then the real app (one day left, the four steps, each lit in turn), then "So
  Christmas was free!" / "The shipping was." 15.5 credits, no retake: still `2da6d503` (0.5,
  Nano Banana 3, from Part 6's start frame and a frame of Part 3), Muse `c4955d65` (10) and
  `46fbba7f` (5), the second drawn from the first one's last frame. Muse held both faces and,
  with one voice clip each (uploads `bf57db92` him, `8dda6ab6` her), gave each line to the
  right mouth: 1 credit a second against 3 for the Seedance recipe.
- MIA, "Return to sender", 21.5 s (`tools/reels/anime/x01.json`, `v/xm.mp4`): episode 3's
  clips with new lines (vidIQ job `f9df5c0c`, 2 credits, 63 left). Her voice and the man's are
  not the ones of the other episodes.
- `make.py` gained "bells" (sleigh bells made in code) and takes a card shot from the workdir.
- THE APP SHOTS are the SDK 58 app in Chromium on a local backend, the clock at 21 January
  2027. A FROZEN clock (`setFixedTime`) stops the total's count up at $0.00; `clock.install`
  lets it run. Caught before it was used.
- Checked: Whisper base.en through sherpa-onnx heard all fifteen lines as written, the price
  included; audio, story loop and copy pass. `safe_zone.py` passes Mia and flags one line in
  the couple, "11144" at 7.5 s: it is the ribs of her sweater, no text is there. NOT CHECKED:
  how either sounds to a person.
- MY ADVICE: post the couple first, 26 or 27 December, category Howto & Style, bar 66 views in
  two days (`wLj0djy-DME` on the same service). Hold Mia: episode 3, the couple and she would
  answer one search, and about 15 views in two days is what to expect of her.
- HIGGSFIELD, December: 459.95 + 15.5 = 475.45 of 400, the owner's yes for these 20 only.

## 2026-12-24: THE COUPLE IS SCHEDULED ON YOUTUBE FOR 26 DECEMBER

- Asked whether to post the couple's Christmas Short on the Trimio YouTube channel on 26
  December, public, with the AI label on, the owner answered "Yes please!" The hour is mine:
  15:00 UTC, 10:00 in New York, because the price and the trial are the US ones.
- `vFw4WrX3MjE`, @gettrimio, vidIQ post `0e0913f4-3858-4c8c-98da-d27c4ca509b9`, category 26
  (Howto & Style), containsSyntheticMedia true, no custom thumbnail (no Short here has one, and
  YouTube refused the last one sent through vidIQ). The stored copy matched the file by sha256.
- READ BACK from `vidiq_user_videos`: private, `scheduledPublishAt` 2026-12-26T15:00:00Z,
  processed, a Short. oEmbed answers 403, as a private video should. YouTube itself opens it
  at that hour; nothing here wakes. To move or stop it: `vidiq_social_post_draft_update` with
  `replaceScheduled`, or Studio.
- The first try said "YouTube limit reached (rateLimitExceeded)"; vidIQ tried again by itself
  within three minutes and it went up once. Never send it again on that message: wait. While
  it runs, `scheduledFor` reads null although the time is kept.
- BAR: 66 views by 2026-12-28 15:00 UTC. Mia's Christmas Short stays a draft with its own yes.
- 5 vidIQ credits for the read back, 58 left.

## 2026-12-24: MIA'S CHRISTMAS SHORT IS PUBLIC ON YOUTUBE

- The owner, with the draft on the review page (YouTube only, public, AI disclosure) and my
  advice to hold it: "Post the Mia's Christmas one !" Posted at once, on the day the video
  itself names, 24 December.
- `aFu6R84aVO8`, @gettrimio, vidIQ post `a1eeddc0-b44b-4ce8-ae6d-d0862e6f4b4d`, public about
  15:38 UTC, category 26, containsSyntheticMedia true, no custom thumbnail. The stored copy
  matched the file by sha256; the title was read back off oEmbed. 0 credits, 58 vidIQ left.
- WHAT IT COSTS: "Day 29", this one and the couple (public 2026-12-26) answer one search, so
  they may split its views. The gain is a fair test: Mia and the couple, one service, one
  idea, one week. Read both 2026-12-28 after 15:00 UTC with `vidiq_video_performance` at
  `ageHours` 48: about 15 is expected of her, 66 is the couple's bar.

## 2026-12-25: THE INSTAGRAM STRATEGY FOR FOLLOWERS

- The owner: "what do you think is the best content for trimio? Unfortunately,
  I still no receiving any new follow on Instagram". Read from vidIQ the same
  day, last 30 days: 9 followers in every daily snapshot since 2026-12-12;
  2,498 views, 1,784 accounts reached, 13 profile visits (`profile_views`), 0
  comments, 1 share (the cancel checklist carousel of 2026-12-05, which also
  holds the only 2 profile visits credited to a post), 53 saves. By kind:
  characters 178 to 235 views and 30% to 51% skip; countdowns C01 to C05 74 to
  188 and 47% to 71%; text and motion made in code 10 to 81 and 64% to 79%;
  stills and carousels 8 to 68 views. Every reel stops near 200 views.
- TWO THINGS THE FIRST ANSWER GOT WRONG, corrected on the second look: the saves
  are mostly the 9 followers (an image seen by 6 accounts got 3, reels reaching
  138 to 210 got 1 to 5), not strangers finding the reels useful; and the
  Committee needs no Higgsfield credits (the cast is code, the plates are
  reused; about 3 vidIQ credits an episode for voices), where the first answer
  said it would spend January's.
- Asked whether to plan four numbered Committee episodes as a weekly series
  ending on a follow ask, the owner: "Yes and also, improve the Instagram
  strategy in order to improve the followers, content type, what to do, etc."
  So the follow card replaces "Free on Google Play. Link in bio." on episodes
  4 to 7 only, as a test; `mountSignature({ ask })` already takes the line.
- WRITTEN: `tools/reels/INSTAGRAM-STRATEGY.md` (the numbers, the diagnosis, the
  plan, the bars), `tools/reels/bio.txt` (124 characters, check_copy clean), and
  scripts `tools/reels/scripts/2026-12-25-committee-e004.txt` to `e007.txt`,
  each story_loop READY, hook OK, a hook word repeated at the end: 4
  "Resolution" (2 Jan), 5 "The Annual" (9 Jan), 6 "Profile Two" (16 Jan), 7
  "One Sofa" (23 Jan), Fridays 17:15 UTC. Episode 5's first hook, "Absent all
  year. Back for €89.99.", scored WEAK and was replaced. Nothing made, nothing
  scheduled, no credits spent beyond 20 vidIQ for the reads.
- OPEN: the owner's yes to each script before it is made; Claude runs
  Instagram only until 2026-12-31 and the series runs to 23 January; the
  profile name and bio are changed by the owner in the app. Read 2027-01-30:
  40+ profile visits in 30 days, 10+ new followers, 10+ shares continue;
  visits up and follows flat means the profile; visits near 13 moves the effort
  to search and Play.

## 2026-12-25: COMMITTEE EPISODE 4 IS MADE, AND CLAUDE KEEPS RUNNING INSTAGRAM IN JANUARY

- The owner, answering whether to make episode 4 and keep running Instagram past
  31 December: "Yes to both, make episode 4 and keep running Instagram".
- CLAUDE KEEPS RUNNING INSTAGRAM IN JANUARY: through the January series (episodes
  4 to 7, 2 to 23 January) and the 2027-01-30 read in
  `tools/reels/INSTAGRAM-STRATEGY.md`. Nothing else changes: each post still
  needs the owner's yes naming Instagram, each schedule its own yes, comments and
  DMs stay the owner's, Higgsfield stays at 120 credits a month shared with the
  anime chat (the Committee needs none).
- COMMITTEE EPISODE 4 IS MADE, "Resolution", `tools/reels/committee/e004-resolution.html`
  and `.json`, built from episode 3's files: the Gym wide awake for once ("Twice this
  week already!"), the Wallet ("It's the second of January."), the Streamer ("And the
  contract runs to December."), the minutes stamped REMINDED. 20.6 s, 12 fps. The card
  asks for the follow, "Episode 5 next Friday. Follow so you see it.", the first
  episode to test it. Voices one vidIQ dialogue, 3 credits (`voices/VOICES.md`); no
  Higgsfield. `cast.js`'s Gym card takes its LAST VISIT line, March by default, so
  episodes 1 to 3 render unchanged and episode 4 reads JAN 2.
- THE PRICE CHANGED before it was made: €39.99 a month (€479.88) in the 2026-12-25
  script became €29.99 (€359.88), the Gym's price in the ledger since episode 1, so
  the series does not contradict itself.
- Checks: story_loop READY, has_audio PASS, caption.py READY with "subscription
  tracker", check_copy clean. safe_zone lists nine prop prints outside the clear
  area (the cards' ADMIT, SEASON, No. 0007, LAST VISIT, NEXT EPISODE, a ledger row),
  props as in episode 3; every subtitle, label and card line is inside. Director's
  pass on six frames: three subtitles broke a word group across lines ("For a /
  resolution", "second of / January", "runs to / December"), fixed with line
  breaks chosen in the JSON; the REMINDED stamp covered "months" in the entry,
  fixed by writing "Gym, 1 year".
- On the review page with Download. vidIQ upload `4a8ca2d0-123d-48ba-8f66-6a200417a20a`,
  sha256 `a17deb60…9c3c` read back identical; draft `300c9bd1-459a-4ddd-b48d-3fb1e8e0e483`,
  revision `d3432d51`, publication `3457967a-93bd-41f6-b955-c7a00cf24965`, Instagram
  only, AI label on (echoed by the draft), planned 2027-01-02 17:15 UTC, NOT scheduled.

## 2026-12-25: COMMITTEE EPISODE 4 IS SCHEDULED, AND THE CLAY COUNTDOWNS STAY

- The owner: "Yes, schedule episode 4 on Instagram so, stay with the clay one as
  well, is cute and informative as we need !"
- COMMITTEE EPISODE 4 IS SCHEDULED: vidIQ post `300c9bd1-459a-4ddd-b48d-3fb1e8e0e483`,
  revision `d3432d51`, publication `3457967a-93bd-41f6-b955-c7a00cf24965`, Instagram
  only, AI label on, `scheduled` for 2027-01-02T17:15:00Z, read back with
  `vidiq_social_post_status`. Not yet on Instagram; read it about 2027-01-09.
- A DATE MISTAKE IN THE STRATEGY, mine, corrected: it called 2, 9, 16 and 23
  January Fridays; they are Saturdays. Episode 4 stays on Saturday 2 January,
  because its line is "It's the second of January", and its card and caption
  ("Episode 5 next Friday") then point at Friday 8 January, which is right.
  Episodes 5 to 7 move to Fridays 8, 15 and 22 January.
- THE CLAY COUNTDOWNS STAY, at the owner's word: one every other Tuesday, 12 and 26
  January at 17:15 UTC, about 23 Higgsfield credits each (C01 to C06 cost 22.5 to
  26.75), so about 46 of January's 120 shared with the anime chat. Nothing is
  generated in December (that cap is crossed); each one is quoted first. They keep
  their own end card, so the follow card stays a test of the Committee alone.



## 2026-12-25: COMMITTEE EPISODE 5 AND C07 ARE MADE

- The owner: "make episode 5 and C07 now". Read as the word to spend Higgsfield in
  December for C07, past the cap (said to the owner while working).
- COMMITTEE EPISODE 5, "The Annual" (`tools/reels/committee/e005-the-annual.*`,
  22.0 s): the Annual, minuted absent since episode 1, is at the meeting and nobody
  remembers it; €89.99 at once, renews tomorrow, stamped REMINDED. THE ANNUAL IS BUILT:
  `makeAnnual` in `cast.js`, a gilt edged ivory card ("ANNUAL MEMBERSHIP", "ONCE A
  YEAR · RENEWS 9 JAN"), standing where the Trial stood in episode 2. Its voice is
  Bill (American): the list's British men are already George and Daniel. One vidIQ
  dialogue, 4 credits; no Higgsfield. Director's pass: the first close shots were too
  tight, the stamp covered "1 year" (the entry is now "Annual"), and the cover's
  headline hid the card's title (the cover has its own camera now). has_audio PASS;
  safe_zone flags only prop prints (the card's small print, LAST VISIT, ADMIT,
  SEASON, a ledger name 2 px over) and the card's €89.99 about 20 to 95 px under the
  strict line in one shot, above where Instagram's own caption starts; accepted.
  Caption READY (follow ask), check_copy clean.
- COUNTDOWN C07, "4 January subscriptions still charging you in December"
  (`tools/reels/countdown/c07*`, 25.6 s): gym contract, fitness app trial, language
  app, and the yearly plan as number 1. A new still in a party hat and five Muse
  Video 2.0 clips, 23.5 Higgsfield credits (balance 510.55 before, 487.05 after),
  one George and Lily dialogue, 4 vidIQ credits. The whole voice track at 1.04x
  so no beat passes 4 s; the card headline on three lines and the dashboard crop
  cut to 395 px so it clears the safe edge and the wordmark. has_audio and
  safe_zone PASS, caption READY (link in bio), check_copy clean.
- DRAFTS, NOT SCHEDULED: episode 5, vidIQ post `5687df4d-a615-4d3b-8f62-a73b76ff2f91`,
  revision `208b7a5e`, publication `a1b6b3a3-f356-4a43-ba1c-9b72a32f49c3`, planned
  2027-01-08 17:15 UTC; C07, post `61660452-3ed2-4161-9b3b-6f11f81b8be0`, revision
  `c46aa80b`, publication `81d74b66-b5d3-411c-ad14-2138466f2808`, planned 2027-01-12
  17:15 UTC. Instagram only, AI label on (echoed), each upload read back by sha256.
  Both on the review page, waiting for the owner's yes.
- DECEMBER'S HIGGSFIELD SPEND IS NOW 512.95 OF 400, both chats, by the balance read
  2026-12-25 about 20:16Z. C08 (26 January) comes from January's 120.

## 2026-12-26: COMMITTEE EPISODE 5 AND C07 ARE SCHEDULED

- The owner: "Yes please ,do the schedule.!", to the question naming episode 5 on
  Instagram for Friday 8 January 17:15 UTC and C07 on Instagram for Tuesday 12
  January 17:15 UTC.
- Episode 5: vidIQ post `5687df4d-a615-4d3b-8f62-a73b76ff2f91`, revision `208b7a5e`,
  publication `a1b6b3a3-f356-4a43-ba1c-9b72a32f49c3`, `scheduled` for
  2027-01-08T17:15:00Z. C07: post `61660452-3ed2-4161-9b3b-6f11f81b8be0`, revision
  `c46aa80b`, publication `81d74b66-b5d3-411c-ad14-2138466f2808`, `scheduled` for
  2027-01-12T17:15:00Z. Both read back with `vidiq_social_post_status`, Instagram
  only, AI label on, 0 credits. Neither is on Instagram yet; read episode 5 about
  2027-01-15 and C07 about 2027-01-19.

## 2026-12-26: STILL POSTS AND CAROUSELS ARE BACK IN

- The owner: "We should do static posts and static carousels too." The 2026-12-25
  strategy had stopped still posts for January on reach (8 to 68 accounts each);
  this reverses it (`tools/reels/INSTAGRAM-STRATEGY.md` item 6).
- Their job is the save and the share, not reach: the cancel checklist carousel
  (2026-12-05) holds the month's one share and the only 2 profile visits credited
  to a post. Proposed to the owner: one carousel every Wednesday 17:15 UTC, made in
  code, on that week's reel topic; a single image only where the point fits one
  card; the Journal's S01 (made 2026-12-14) as the first single. Cadence and the
  first one wait for the owner's answer. Bar for the 2027-01-30 read: carousels
  reach 50+ accounts on average and bring 3+ shares together, or stop in February.

## 2026-12-26: MIA'S CHRISTMAS SHORT AT 48 HOURS, AND THE COUPLE'S FIRST HOURS

- The couple (`vFw4WrX3MjE`) went public by itself at 15:00:08 UTC, as scheduled.
- MIA at 48 hours: 11 views (`aFu6R84aVO8`), against 15 for "Day 29" and 63 for the woman with
  the real app (`wLj0djy-DME`), all on Amazon Prime; the couple's YouTube Premium Short had 161,
  Chess.com 17. Nothing shows that the season or the new voices helped her.
- THE COUPLE at 6.6 hours: 7 by vidIQ's estimate, 10 on the watch page. At that age "Day 29" had 8
  and the couple's YouTube Premium Short 25. Behind the pace for 66, but too early to judge.
- NOT KNOWN: whether four Prime Shorts on one channel split one search, and what Christmas week
  does. Studio's traffic sources lag two to three days, so nothing was spent on them.
- 10 vidIQ credits, 37 left (the reels chat uses the same balance). NEXT: the couple with
  `vidiq_video_performance`, `ageHours` 48, 2026-12-28 after 15:00 UTC.
## 2026-12-26: THE JANUARY CHECK CAROUSEL AND S01 ARE DRAFTS

- The owner's "Ok got, yes, do it" to making the first Wednesday carousel and putting
  the Journal's S01 forward as the first single post; then "You can use €".
- THE CAROUSEL, "The 10 minute subscription check": `tools/reels/carousel/january-check.html`,
  eight slides in `store-assets/social/2027-01-06-january-check/` (caption.py READY with
  "cancel subscriptions", check_copy clean, the renderer's overflow check clean). Mint only
  as rules and number circles; the swipe cue has no arrow; no keyword comment ask (the ask
  is save). The proof on slide 8 is the real dashboard total in euros
  (`dashboard-total-card.png`, cut from `dashboard-total.png` above its rounded foot). The
  first render used the store screenshot's notification and total in dollars; the
  notification exists only in dollars (English) or German, so it was dropped rather than
  mix currencies. vidIQ images `c7f6e1e5`, `ae63dbe0`, `c3f268d3`, `10d3d2c1`, `e174f5b3`,
  `377c320a`, `86e57964`, `ae14c763` (byte sizes match), from commit `b2fd62cd`. Draft post
  `2f0ab5ea-a5c7-4eea-b417-5f402519ea9a`, revision `58c58bb3`, publication
  `a713a35c-b108-4613-9c78-fa92400a9d80`, planned 2027-01-06T17:15:00Z, no AI label (made
  in code, no generated art). NOT scheduled.
- S01: `exports/jpg/S01.jpg` (from S01.png, quality 95), vidIQ image `69dfe28a`, draft post
  `877c3d8f-a48a-4208-a104-7186c6be5b98`, revision `4485fdd1`, publication
  `8d973fc6-b1c2-4f51-9359-55a542addfae`, planned 2027-01-04T17:15:00Z, `isAiGenerated`
  echoed true on an image post (whether Instagram shows the label on an image is not
  confirmed: C01 went out without one). NOT scheduled. Two facts told to the owner: it
  reuses C01's cover art (on the grid since 2026-12-15), and the image reads "@gettrimio"
  (the YouTube handle) while the Instagram account is @trimio.subscriptiontracker
  (vidiq_social_account_list, 2026-12-26).

## 2026-12-27: THE JANUARY CHECK AND S01 ARE SCHEDULED, THREE YEAR-END POSTS ARE DRAFTS

- The owner: "Yes, do all three, but do some, also for 29.12, 30.12 and so on", to
  scheduling the January check carousel (Wed 6 January 17:15 UTC), fixing S01's handle
  and scheduling it (Mon 4 January 17:15 UTC), and force pushing the rebased commits.
- FORCE PUSH: `claude/tender-johnson-o9n236` moved from `908b5bd0` (the three commits
  before the rebase onto `725d2a5e`) to their rebased copies plus the S01 fix, with
  `--force-with-lease` on `908b5bd0`. No content was dropped.
- S01's HANDLE: `templates/build.py` drew "@gettrimio" (the YouTube handle) on every
  Journal masthead; it now draws "@trimio.subscriptiontracker", the Instagram account.
  The longer handle wrapped "Financial reality 01" into it, so the masthead gets a 24px
  gap, 30px type and a label that stays on one line. qa.js: all 8 layers pass, S01 lowest
  9.07:1. S02 is live, so its re-rendered export was restored as posted. New vidIQ image
  `ca4edc32` (child of `69dfe28a`), draft `877c3d8f` updated to revision `38cec2a2`.
- SCHEDULED, read back `scheduled` with vidiq_social_post_status: S01 post `877c3d8f`,
  publication `8d973fc6`, 2027-01-04T17:15:00Z, AI label requested; the January check
  post `2f0ab5ea`, publication `a713a35c`, 2027-01-06T17:15:00Z, no AI label.
- THREE YEAR-END POSTS, made in code, arithmetic only, no generated art, captions READY,
  copy clean, vidIQ DRAFTS waiting for the owner's yes (NOT scheduled):
  29 December single "Free trial started on Christmas Day?" (`trial-dates.html`), post
  `675ad873-660d-4300-a646-8b60970a4ece`, revision `9dee53e4`, publication `48540f0c`,
  2026-12-29T17:15:00Z; 30 December carousel "What did your subscriptions cost you in
  2026?" (`year-cost.html`, 6 slides, the euro dashboard card last), post
  `eb459eae-dbc3-4398-b34b-2a2129825754`, revision `1d93a0bf`, publication `7f33e436`,
  2026-12-30T17:15:00Z; 31 December single "One resolution that pays you back"
  (`one-resolution.html`), post `756cb188-bb63-40e1-b9d8-579cfe907bd7`, revision
  `26c3d977`, publication `4f52f778`, 2026-12-31T11:15:00Z (midday, not the evening of
  New Year's Eve). Images from commit `b46705c4`, byte sizes matching.
- caption.py warned "no call to action" on "Send this to someone who...", the share ask;
  it now counts "send this to" (and German "schick das an") as "share this".

## 2026-12-27: THE THREE YEAR-END POSTS ARE SCHEDULED

- The owner: "Yes please", to scheduling the three year-end drafts on Instagram at the
  times asked. Each read back `scheduled` from vidiq_social_post_publish, no AI label:
  "Free trial started on Christmas Day?" post `675ad873`, publication `48540f0c`,
  2026-12-29T17:15:00Z; "What did your subscriptions cost you in 2026?" carousel post
  `eb459eae`, publication `7f33e436`, 2026-12-30T17:15:00Z; "One resolution that pays
  you back" post `756cb188`, publication `4f52f778`, 2026-12-31T11:15:00Z.
- Instagram now has something every day from 29 December to 2 January except 1 January.

## 2026-12-27: THE 28 DECEMBER POST IS A DRAFT, EPISODE 4 STAYS ON 2 JANUARY

- The owner: "Yes, keep it on 2 January and make tomorrow's post." Committee episode 4
  (`300c9bd1`) is unchanged.
- "Every subscription you pay through Google Play is on one screen", one still image made
  in code (`tools/reels/carousel/play-screen.html`, files in
  `store-assets/social/2026-12-28-play-screen/`), no generated art, no AI label, caption
  READY. vidIQ DRAFT `bc646fdf-276c-4696-9007-4e00db891d54`, revision `16200cbf`,
  publication `c6c47b7a`, planned 2026-12-28T17:15:00Z on Instagram. NOT scheduled: it
  waits for the owner's yes.

## 2026-12-27: THE DEEP AUDIT, MONEY, DATA, CRASHES AND DOWNTIME FIRST

- The owner asked for a deep audit in that order, then accessibility, then speed. Every
  fix its own commit, all on master at `133511c6`, Checks green on that SHA. The backend
  ones were deployed by that push (not read from here: the sandbox cannot reach Railway);
  the app ones reach phones only with the next `eas update`.
- BACKEND, live with the push. `9577e32a` A REFRESH WHOSE ANSWER WAS LOST SIGNED PEOPLE
  OUT: a phone that never got the reply holds the old token, and presenting it answered
  401, dropped additions waiting offline and a minute later ended every session. The
  spent token now remembers its successor: never used, it is withdrawn and a new one
  issued; used, two holders exist and every session ends as before. Real server, retry two
  hours later: 401 on both devices before, 200 on both after. `460f5b5c` a withdrawn token
  that turns up in use ends every session at once. `095736d3` A SILENT DATABASE LINK KEPT
  THE SERVICE DOWN: no query timeout, so ten dead sockets were the whole pool. Behind a
  proxy silent for 5 seconds, still failing 90 seconds later before, serving at 15 after
  (`DB_QUERY_TIMEOUT_MS`, under the app's own 20). Startup also waits for a database that
  says it is starting. `203eeef6` semver 7.8.6. `133511c6` answers are compressed: the
  landing page 60.8 KB to 15.5, a list of 40 subscriptions 12.9 KB to 0.64.
- APP, waiting for the `eas update`. `97c0b0e2` A PURCHASE THE APP NEVER HEARD ABOUT:
  paying can leave for a bank app and Android may end Trimio meanwhile; Google refunds a
  purchase nobody acknowledges in three days. The start is written down before Play is
  asked, and the next launches look for the answer for a week. A pending payment says so
  instead of "Purchase failed". `aaf9fba4` a server that only hangs held the launch for up
  to a minute: after 2.5 seconds the app opens with the cached account. `b251c302` 53
  roles, 14 field labels and 23 headings for screen readers, pinned by
  `accessible-names.test.js`. `e4366a84` (app and backend) three gaps the code review found.
- NOT FIXED, on purpose: axios 1.20.0 (the fix is 1.22, nothing reachable here) and
  decode-uri-component under the navigator; "today" in Stats and the calendar goes stale
  if the app stays open over midnight.
- Reviews run on the owner's standing go-ahead: security-review (sessions and payments
  changed: nothing exploitable, one hardening, `460f5b5c`) and code-review (three findings,
  `e4366a84`).

## 2026-12-27: THE DESIGN PASS WAITS FOR THE OWNER'S YES

- The owner's four points, one version, a preview page before merging:
  https://claude.ai/artifact/4adNKKsXxBGWkAqScxcYyt (private). On the working branch only,
  NOT on master: `e8eb4fe5`, `70d5c093`, `c9b9e1d1` and the commit with this entry. Checks
  green on `c9b9e1d1`.
- EVERY VALUE COMES FROM THE SCALE: about 260 hand typed spacing, radius, type and colour
  values in 37 files moved onto `lib/theme.ts`, which gained `font`, `radius.xs` and five
  type styles that were already in use without a name. `on-the-scale.test.js` fails on a
  new one, with four exceptions listed there. `tools/test-scale.js` lets the older tests
  keep checking real numbers.
- ONE FIGURE, ONE ACTION: the floating add button only on the dashboard and the calendar;
  a second Premium card is outlined; a save button fills once there is something to save;
  a subscription's page leads with Edit; recommendations lead with what they could save;
  the empty list has one Add. Pinned by `one-main-action.test.js`.
- THE GLOW AND THE GLASS (`StageGlow.tsx`, `STAGE.glow`, `STAGE.glass`): light from the
  stage's lower right corner, clear along the top so the status bar shows no seam. At the
  worst point lead reads 4.58:1 on the glow and ink 4.98:1 on glass over it, so neither may
  get lighter and glass takes ink only. GLASS ONLY ON THE STAGE: without a blur, what
  scrolls behind a tab bar or a sheet decides the contrast, so those stay solid.
- Found on the way and fixed: saving the currency marked a typed budget goal as saved and
  the refetch wrote the old goal over it; the German countdown said "Noch 1 Tage"; the
  recommendations led with a zero while loading (new, caught by the code review).
- `needs_native_build.py bda1d003`: OTA IS ENOUGH. The What's new entry
  `2026-12-28-calmer` is dated 2026-12-28T23:00Z: re-date it if the publish is later.
- WEB PREVIEW TRAP: behind the header's rounded corners the web navigator paints its own
  light grey in dark mode; on Android `contentStyle` paints the ground there. And the
  preview's own traffic meets the 60 requests a minute limit: pace the screenshots.

## 2026-12-27: THE DESIGN PASS IS APPROVED, AND THE BUTTON TO PRESS IS BRIGHT

- The owner's yes on the preview, with one change: "The design is ok, but the call to
  action should be more clear and easy to understand with a brighter colour, for example
  " update the price " that button", "use the scale 60-30-10 where the 10 is a brighter
  colour keeping the branding intact please. Once you do that, you can send me the eas
  update". So the pass merges and the owner publishes it with the audit's app half.
- WHAT IT IS: ground and cards the 60, Ink Navy the 30 (the stage, chosen states, text),
  Soft Mint the 10. `lib/theme.ts` gained `action` (#55C6A3) and `onAction` (#142B3A),
  the same in both themes, 7.0:1. Every main button took them, the floating add included.
  Measured on rendered screens, mint covers 4 to 8%.
- THIS NARROWS "MINT MEANS GOOD NEWS" of 2026-11-12: it still holds for `success`,
  `accent` and `accentLight`; the button fill is the owner's exception, a token of its own.
  `one-main-action.test.js` keeps the bright fill to buttons and the ink fill to chosen
  states.
- The price card's button had been outlined that same day so the add button would lead,
  and that is what the owner could not read. It is bright again and names the act: "Update
  the price to €10.99", "Preis auf 10,99 € ändern".
- A button that cannot be pressed yet is outlined (paywall without a price, the code
  screen): at half strength "Price unavailable" was hard to read in the dark.
- Code review (low): no important findings. The preview page was not redone, so it still
  shows the pass before the bright button.

## 2026-12-27: TRIALS FIRST, AND ADD IN THE HEADER

The owner's brief, `Trimio_UI.md`: Add covered an Upcoming price, and a price suggestion
stood above a trial that could charge the next day. Commit `f148742e`, merged at the
owner's yes the same evening, on phones with the next publish.

- Add moved into the dashboard's header (`HeaderAdd` in `components/GlobalFab.tsx`, the
  `action` slot of `ScreenStage`), in the loading, failed and loaded states, same flow and
  name. The decorative mint circle is gone from the dashboard. The floating button is on
  the calendar only, where it can still cover a price while scrolling: the brief ruled out
  other screens.
- Trials ending soon stands right under the summary, before the budget and the price card,
  amount with its period and deadline in semibold. Which trials show, and when, is unchanged.
- The price card asks ("Check your Disney+ price") because a list price is a reference and
  not the person's bill: both figures, the check date, Update price and My price is right.
  Tapped against the real backend: keeping wrote nothing, updating wrote 10.99 once.
- Subscription details needed no change.
- MEASURED at 360 dp, 24 setups (both themes and languages, 100% and 150% text, a trial with
  a price alert, no trials, 25 rows), contrast from rendered pixels: the lowest text is 5.24
  (the deadline and Delete, light), the annual summary 5.5, Update price and Edit 6.96. No
  target under 48 dp. The 150% was emulated in the browser, not a phone's font setting: there
  a total over 1,000 was cut (Android has `adjustsFontSizeToFit`) and the German tab labels
  touch, the tab bar untouched. The spec's fallback colours were not needed.

## 2026-12-27: THE DESIGN AND AUDIT PUBLISH LANDED, AND THE SAVE BUTTONS ARE BRIGHT TOO

READ off the owner's screenshot of the panel (build 44, 1.0.7, runtime 1.0.6, channel
production, embedded false): Update ID `01a2b9ad-03ac-7bee-ac28-61036764a50e`, published
2026-12-27T22:44:13.356Z, "You are on the latest version". New against `01a27fd5-...`.
Master stood at `c1919c6b` from 22:19Z, so that is what it carries: the audit's app fixes,
the design pass and trials first. The two phone checks asked for with it (a total over
1,000 at the largest font, the German tab labels) were not reported on.

The owner's second screenshot, Account settings: "those buttons should be like the rest as
well and not completely white". The four save buttons (goal, threshold, name, password)
were white until something was typed; a button that can be pressed reads as one only in
the bright fill. Commit `0e7d193a`, always filled now, the test turned round and seen to fail
on the old screen. Still white on purpose: a button that cannot be pressed yet (the
paywall without a price, the code screen while it waits) and a second choice beside a
bright one (redeeming a code under sharing yours, a screen's second Premium card).

## 2026-12-27: THE WEBSITE AUDIT IS APPLIED, AND THE PRICE WAITS FOR THE OWNER

The owner sent a HeyCatch audit of the site and six rules for applying it. Commit
`cb26bf11`. The install is the first and bright button; the headline names the product;
new on both pages: what is stored and how, dated updates, six questions (the FAQ schema
prints from the same list), offline and tax time cards, a contact line. New pages in both
languages: Trimio vs Trimsub and "which tracker on Android without my bank"
(`tools/site-articles.mjs`, `backend/articles/`), plus `/llms.txt`.
`tools/site-content.json` holds every fact that can change; a null there shows nothing.
Rival claims are quotes from their own Play listings, each checked against the saved page.
- NOT FROM THE AUDIT AS WRITTEN: the button is mint, not dark (the owner's 60-30-10); its
  29 word subhead was split over the lead and the ticks (the 20 word rule); the savings tip
  is worded as an estimate, because the app assumes 17% and does not know a yearly price.
- EMPTY ON PURPOSE: prices, testimonials (from three on), early adopter count, founder
  photo and link. The pricing section was rendered once with 24.99 and 3.99, both
  languages, 320 to 1280 wide, then switched off again.
- Checked: 1,899 tests, the page checker on all pages, no element wider than the screen on
  the six pages from 320 to 1280, the demo pressed in both languages.
- THE LIVE PRICES, read on Google Play the same day, each app's own range for Austria:
  Trimio 0.99 to 30.99 (the top is lifetime); SubFind 9.99 to 49.99; Dueloop 3.29 to
  32.99; SubFox 1.59 to 13.99; Mori 14.99; Subtrack 7.99; SubTracker 4.09; Finanzguru 0.99
  to 47.99; Rocket Money $0.99 to $59.99 (US). No purchases at all: Trimsub, Tilla, Subtl,
  DueDay, SubTrackr. The page never says which product a range belongs to. ADVISED: keep
  3.99 and 24.99, since no funnel number argues against them; lifetime is only 6 above one
  year, so raise it to about 49.99 for new buyers. The owner's call, not taken yet.

## 2026-12-28: THE FOUR QUESTIONS AND THE OFFER YOU CAN SKIP

The owner: "create a hard pay wall [...] and the onboarding improve it to create more
questions that it does now. And depending of their answer will be X or Y." One grilling
round; "The questions and the answer yes. They are on point." AGREED:
1. The new onboarding ships first, with an offer that can be skipped (easy to undo).
2. THE HARD STEP, LATER: if none of the next 30 new accounts pays, new accounts must
   subscribe after their 14 free days, still with no card at the start; accounts that
   exist keep the free version. This replaces the older fallback (a priced Play trial).
3. Bars: 2 of the next 30 new accounts pay; 60% add a subscription (29% on 5 December).
   The quiz adds the list itself, so the second mostly measures finishing it: 2 in 30 paid
   is the bar that counts.
Evidence used: RevenueCat 2026, 10.7% paid by day 35 behind a hard paywall against 2.1%
freemium, one year retention nearly the same; 41 signups, 12 with a subscription, 0 paid.

WHAT IT DOES. `app/onboarding.tsx`: what brought you here (a trial, too much, cancel);
which do you pay for; a trial running now, or "which first" for somebody here to cancel
with two or more guides; how many days' warning. Then their yearly total with prices they
can change, the account, and the purchase screen with a headline for their first answer
and "Continue with 14 days free, no card" always in view. `lib/first-setup.ts` keeps the
answers on the phone and the dashboard applies them once, only to an account whose list
is empty; the rows go through the offline queue, so nothing is saved twice. Everything is
saved as monthly. The guess question and its dashboard banner are gone. Analytics gets the
question, the reason and counts, never a service or a price.
- The price check card leaves a price alone for a day after it was typed.
- The server takes `billingDay` beside the date, so the 31st added in February stays the
  31st (`chosenAnchorDay`). Installed builds send nothing and are unchanged.
- code-review found four real ones, all fixed with a test: that 31st, a trial left ticked as
  paid after the answer changed, a retry undoing a newer setting, a yearly catalogue price
  read as monthly. Ten faults put in on purpose all failed a test.
- Checked: 1,928 tests; the real backend on PostgreSQL walked in both languages, 320 to
  390 wide, light and dark, all three answers, skipping, and an old account signing in
  after a reinstall (its list and currency untouched, no offer).
- NOT CHECKED: a phone (Android's notification question, Google sign in from here, Play's
  prices on the offer: the browser preview has none).

PRICES THE SAME DAY: the owner set the yearly price to 24.99 euro (22.49 in the UK is
right) and it is on the site with 3.99 a month (`tools/site-content.json`, `09d5fe33`).
Lifetime is NOT going to 49.99 (the owner: "I don't think [it] is a good idea"); theirs is
29.99, Play listed 30.99 for Austria and Germany, so the site leaves it out until it
is settled.

## 2026-12-28: THE PLAY SCREEN POST IS SCHEDULED FOR TODAY

The owner: "Yes, schedule it for today at 18:15" (asked by name: the Google Play
subscriptions screen, Instagram). vidIQ post `bc646fdf-276c-4696-9007-4e00db891d54`, revision
`16200cbf`, publication `c6c47b7a-cc3f-450f-96c4-8e46fe05540a`, status scheduled for
2026-12-28T17:15:00Z on Instagram only. One still image made in code, so no AI label and no
music. Its Instagram link is not known yet: read `vidiq_social_post_status` after that time.
Preview page of the four questions: https://claude.ai/artifact/Sv5M6g42XKihZ7U7R4z7bW.

## 2026-12-28: THE FOUR QUESTIONS PUBLISH LANDED, AND NEW INSTALLS DO NOT SEE IT YET

READ off the owner's screenshot of the panel (build 44, 1.0.7, runtime 1.0.6, channel
production, embedded false, Play updates up to date, 3 reminders queued): Update ID
`01a2be51-76bc-7ad5-adfb-513a15893572`, published 2026-12-28T20:22:19.580Z. New against
`01a2b9ad-...`. Master stood at `c818131d` from 11:19Z, so that is what it carries: the four
questions, the offer that can be skipped, the bright save buttons.

A FRESH INSTALL OPENS THE BUNDLE BAKED INTO ITS BUILD. `fallbackToCacheTimeout` is 0 on
purpose, so the first launch never waits: it runs what the build carries and downloads the
update for the NEXT launch. Build 44 was built on 2026-12-16, so somebody installing from
Play today still gets the old three slides and the guess, signs up, and has finished before
the new questions reach the phone; on the second launch `onboarding_done` is set and there
is no setup waiting, so the offer never opens either. MISSED when the work was handed over:
"it reaches phones with the publish" is true of people who already have the app, and these
two screens are only for people who do not.
- So: anything meant for the first session needs a native build to be seen in it. Build 45
  from master carries it (JS only, so runtimeVersion stays 1.0.6). ADVISED to the owner,
  who has to say yes to a native build.
- The 30 accounts are counted from accounts that saw the offer (PostHog
  `welcome_offer_viewed`), not from this publish date.
- Waiting at launch for the download was rejected before and still is: it would hold up
  every cold start of everybody.

THE PLAY SCREEN POST went out: Instagram `DhgA_iACS1Y`, media 18437897341154487, status
completed, read from vidIQ after 17:15Z. No AI label (made in code).

## 2026-12-28: TITLES STAY, AND CHESS.COM TOOK OFF

- The owner asked whether to use vidIQ's title suggestions. ADVISED no for now, nothing changed.
  Asked for five on the couple (`vFw4WrX3MjE`): scores 82 to 87, all with three hashtags, only
  one starting with "How to cancel". The score rates clicks; these videos live on search.
- THE COUPLE at 48 hours: 55, bar 66 at 50 hours, missed by a little, five times Mia's 11 on the
  same service that week. 63 at 55 hours. The 6.6 hour reading ("moves like Mia's") was wrong.
- MIA'S CHESS.COM (`wVUz-eqvAyc`): 17 at 48 hours, 86 and 83 on 25 and 26 December, 269 on the 28th, 175
  of the first 185 from YouTube search. Its bar (30 search views by 2027-01-06) is passed. "Mia
  does not pull views" was too wide: she does not on Amazon Prime.
- WHY WAIT: a title changed at day two would have hit Chess.com just before it woke up. YouTube
  Help: the change itself is not punished, what viewers do after it counts, and do not change
  what works. The one live video retitled here (`g4iHBnntRrM`, 2026-11-17) has 20 views.
- LATER: both Christmas titles go stale about 2027-01-24, when a trial from Christmas has ended.
  For the couple "How to cancel your Amazon Prime trial in 4 steps" fits then, without hashtags.
- 30 vidIQ credits, 67 left.

## 2026-12-28: THE ADOBE EPISODE IS PUBLIC, AND A NEW LONG VIDEO IS SCRIPTED

- The owner: "yes, post the Adobe one public with the AI label". Episode 7 `Llij_kYOlis`, vidIQ
  post `0b7e58a4`, rev `97ff4aca`, category 26, AI disclosure true in the draft, stored copy
  matched by sha256, oEmbed 200 with the right title. Bar: 30 search views by 2027-01-11.
- THE LONG VIDEO, the owner: "just a recompilation of many of them ... boring and repetitive, we
  should change it for something better, improved and catchy". The numbers fit: 38 s watched of
  129 (7 views), 9 views in five days, so it was not found either.
- PROPOSED, nothing generated: "The Wooden Horse", about 58 s, 16:9, one story, one service, all
  new pictures. The true hook: the FTC's 2023 complaint says Amazon called its Prime cancel
  process "Iliad", and four pages, six clicks, fifteen options; Amazon settled for $2.5 billion in
  September 2025 and must keep cancelling easy (ftc.gov, read through search 2026-12-28). These
  are the FTC's allegations: the video says "the FTC said". The free trial is the wooden horse.
  Script `tools/reels/anime/long02-script.txt`, story_loop READY; storyboard on the review page.
- Quoted: Muse Video 2.0 at 16:9 is 10 credits for 10 s. First scene about 11, all about 65 with
  one shot made twice. December is over its cap, so even the first scene waits for the owner's yes.
- RISK SAID: "how to cancel amazon prime" is crowded (59) and Mia's two Prime Shorts were weak.
  Bar at 28 days: 100 views, half watched, 3 link taps. Before it is made: read the four steps again.
- The first long video stays public until the new one is live; then private is the reversible step,
  at the owner's word.

## 2026-12-28: BUILD 45 IS PREPARED, AFTER A RECHECK THAT FOUND FIVE THINGS

The owner: "Yes; but, before that, please, rethink and recheck if everything is ok in the app
or something needs to be fix, implement or improve if so, please do it and then we can do the
build 45 to ship all together." Each fix is its own commit with a test, walked on the real
backend and PostgreSQL in Chromium (English and German, light and dark, 320 to 390 wide).

1. AN OUTAGE AT THE HOST SIGNED PEOPLE OUT (`c13c771f`). With no deployment running, Railway
   answers for us with its own 404 "Application not found"; `isTransientFailure` read any 404
   as a deleted account, ended the session and dropped the offline copy and what was waiting
   to be saved. Every refusal `backend/server.js` sends carries an `error` text, so only an
   answer with one counts now; `session-errors.test.ts` holds the server to that. NOT seen
   happening to anybody: found by reading, from the host's documented answer.
2. COMING BACK THE NEXT DAY SHOWED YESTERDAY (`436cbc09`). Android keeps the app in memory for
   days and nothing refetched on return. `lib/app-resume.ts`: five minutes away, or another
   day, asks for the open screens, the account (`refreshUser`) and the rates again, and
   `useToday()` redraws every screen that counts days. A purchase confirmed while the account
   is being asked for is never undone. `focusManager` is not used on purpose: it would pause
   the retries of whatever is in flight.
3. A TAPPED REMINDER ONLY OPENED THE APP (`b3780ef0`). It carried its subscription all along
   and nothing read it. `lib/reminder-tap.ts` opens that subscription, or the plans for the
   free Premium reminder (`reminder_opened` in PostHog, with the kind only). The routes are
   written in the file, never taken from the notification.
4. THE SIGN UP LEFT HALFWAY CAME BACK TO SIGN IN (`4fdf37b9`). Answers waiting for an account
   now open `/register` at the next launch.
5. FREE PREMIUM ENDED IN SILENCE (`f6d6c67a`). The plans open once over the dashboard, with
   what stays and "Continue with the free version" always in view. `paywall_viewed` has
   source `ended`; it never sends `welcome_offer_viewed`, which defines the 30 accounts. The
   code review (run on the branch) caught that a former customer would have been told the
   same, fixed in `73775728`.

DEPENDENCY WARNINGS READ THE SAME DAY: backend 0. The app's lockfile 25 (5 high), all in build
tools or in code Trimio never calls, except axios 1.20.0, which does run: its two concern the
fetch adapter and a baseURL that is only a slash, and the app uses neither. Left alone on
purpose, so the build does not carry a new HTTP library; bump axios to 1.22 after it.

BUILD 45: version 1.0.8, versionCode 45, runtimeVersion KEPT 1.0.6 (no native input changed
since `9bf2717b`), notes in `store-assets/release-notes/1.0.8.txt`, preflight five of five.
Advised order: publish the same master over the air first, so the owner's build 44 phone
tries it, then Codemagic, then Play.
NOT CHECKED ON A PHONE: a real tap on a real reminder, with the app closed and open; Android's
notification question in the questions; Google sign in; Play's prices on the offer.

## 2026-12-28: THE WOODEN HORSE, OPENING SCENE

- The owner: "yes, make the opening scene of The Wooden Horse". Made the same day, 10.9 s, 16:9: Mia
  in a bronze war helmet before a city gate, "Amazon named its cancel process after a war story.",
  the man in the red uniform at a hatch, "Are you sure?", the helmet drops over her eyes, "I only
  wanted free shipping.", the title "How to cancel Amazon Prime". Nothing else is made.
- 10.75 credits: key frame `1617a3b6` (Nano Banana 3, 2K, 0.75), clip `226d974d` (Muse Video 2.0,
  10 s, 10), both first takes. References: Mia's sheet, his face from the Adobe staircase frame,
  both voice samples. Balance 487.05 to 476.30, so December is 523.70 of 400 over both chats.
- NEW BUILDER `tools/reels/anime/make_wide.py` with `long02.json`: full frame 16:9 clips, spoken
  lines as boxes, a title, war drums and a low drone made in code. `make_long.py` stays for
  vertical clips side by side. The rest of the video goes into the same spec.
- "Source: US FTC complaint, 2023" is on screen while the line is spoken: it is the FTC's claim.
- READ AGAIN through search: Amazon's own page still gives four steps (Accounts & Lists, Prime
  Membership, Manage Membership, End Membership, then the prompts), $14.99 a month, 30 days free.
- CHECKED: frames looked at, has_audio PASS, copy clean, a recogniser hears the lines. Not checked:
  how it sounds to a person. safe_zone.py is for vertical video, so it was not run.
- NEXT, only on the owner's yes: four more scenes, about 55 credits. Advised: from 1 January, inside
  January's 120 (about 46 are planned for Instagram).

## 2026-12-29: THE WOODEN HORSE, THE YES FOR THE REST

- The owner, "Yes please !", to making the other four scenes from 1 January, for about 55
  Higgsfield credits. So nothing is generated before 1 January 2027, and it is January's budget
  (120, about 46 planned for Instagram). No reminder was set: scheduling is asked first.
- PREPARED for 0 credits: `tools/reels/anime/long02-shots.json`, the prompts for four frames and
  four clips (12, 11, 13 and 8 s) with their references and the text drawn in code. 47 credits if
  every take works, one clip may be made again. `long02-script.txt` has the final lines, READY.
- `make_wide.py` draws the 16:9 end card (the site's real app screenshot, "The link is in the
  description"), tried on a 6 s draft: looked at, has_audio PASS.
- ON THE DAY: read the four cancel steps, $14.99 and the 30 days again, make the four frames and
  look at them, then the clips, then the whole video on the review page. Posting is its own yes.

## 2026-12-29: THE WOODEN HORSE IS MADE

- The owner, asked about a reminder for 1 January: "don't need to, just do it now". So the four
  scenes were made in December, over the month's cap at their word: 5 frames (3.75) and clips of 12,
  11, 13, 8 and 8 s (52), 55.75 Higgsfield credits; the whole video 66.50. Balance 420.55, December
  579.45 of 400 over all chats.
- 58.7 s, 1920x1080, `tools/reels/anime/long02.json`, not posted. Title "How to cancel Amazon Prime, and
  why Amazon called it the Iliad". Thumbnail from scene 5's frame with the bow recoloured red, 0 credits.
- ONE SHOT WAS MADE TWICE. In the first take of scene 4 a gate fell through Mia, the camp fire burned
  on top of it and four gates still stood at the end. What worked: the camera straight behind her, one
  point perspective, everything falling AWAY, one gate hiding the next. In the second take the fourth
  gate appeared from nothing, so it is cut: three gates fall and the light comes in on step 4.
- THE BOW CHANGES FROM RED TO TEAL ON PURPOSE (a second horse, the next trial). The owner read it as a
  mistake, so the screen now says "The next free trial" when the second horse appears.
- NOT HEARD BY A PERSON: the voice from inside the horse came out at about 370 Hz, high for him, so it
  is lowered by 20% in code (`box` in the spec); the owner is asked to listen at 0:12 and 0:48.
- Building in one ffmpeg pass with every text as an overlay took over five minutes. `make_wide.py` now
  builds each clip with only its own texts, three at a time, then joins them: about a minute as a draft.
- Bar, 28 days after posting: 100 views, half watched on average, 3 taps on the Play link.

## 2026-12-29: THE WOODEN HORSE IS PUBLIC ON YOUTUBE

- The owner, after watching: "yes, this one is 3x netter , post it public with the AI label".
  `k-BP3LAiTj8` on @gettrimio, published 2026-12-29 about 13:06 UTC. vidIQ upload `a4b5cbb6-4717-4984-b72a-c90285af6bd4` (sha256
  187fcdef… read back and matching), thumbnail `4db76f40-4186-4403-b2ad-fd2d789312da`, post
  `8fda8d42-d8d7-4d5e-8d03-0dafeff5e8f3`, rev `e2e30503`: public, containsSyntheticMedia true, category 26,
  ten tags, Play link tagged `howto-amazon-prime`, 0 vidIQ credits.
- vidIQ kept it as "submitted" for minutes with 0 attempts before it went out. It was not sent twice.
- Text and thumbnail: `store-assets/social/2026-12-29-wooden-horse/`.
- THE THUMBNAIL WAS TAKEN through the draft's `thumbnailImageId` this time (read back with
  `vidiq_get_images`, 0 credits), so nobody has to add it by hand any more. oEmbed 200. YouTube's own AI
  label was not read, only the draft's answer.
- Bar, by 2027-01-26: 100 views, half watched on average, 3 taps on the Play link. Under all three, no
  third long video.

## 2026-12-29: THE FIRST LONG VIDEO IS PRIVATE

- The owner, asked whether to set it to private: "Yes please is really bad !". `TTWW1MIhsHQ` is private
  since about 13:10 UTC (`vidiq_update_video`, 5 vidIQ credits, 57 left), oEmbed 403; not deleted, 9 views.
  Its bar for 2027-01-20 falls away. "The Wooden Horse" (`k-BP3LAiTj8`) still answers 200.
- If the owner had set it as "related video" on `7Z1BJQQsmno`, that link leads nowhere now: "The Wooden
  Horse" takes its place there and on the Amazon Shorts. Only YouTube Studio can set it.
- What it taught: a list of six services from old clips held people for 38 of 129 seconds. One service
  and one story is the shape from here.

## 2026-12-30: A SCREEN OPEN AT LAUNCH COULD SPIN FOR GOOD

Found while photographing colours for the owner. At launch the account's answer cleared the
shared data (`resetQueryCache` in `setUser`, null to id), which cancelled the request of a
screen already open and dropped its data; without a later render that screen never asked again.
MEASURED in the browser on the real backend: details and calendar spun past 14 seconds whenever
the list answered after the account, or was refused once; the dashboard and the list recovered
only because something else redrew them, and every launch asked for the list twice.
On a phone it is rare: a launch opens the dashboard, and a tapped reminder waits for the account.
FIX: `setUser(user, true)` from `restoreToken` does not clear when nobody was signed in yet,
because everything asked so far used that same session. A sign in still clears, so no account
reads another's list (walked: A refused, B signs in, only B's rows). Eight launches of eight
load after it, with one list request each; the saved offline copy still opens.

## 2026-12-30: APRICOT IS THE BUTTON, CORAL IS THE ALARM

- The owner asked for "Warm Apricot #FFB56B exclusively for primary actions" instead of the
  mint. First answer: no, because the amber warnings were almost that colour in dark (2.9
  apart, OKLab x100). Their answer: change the alarm "for a more alarming one without creating
  fear". That removed the objection, and the pictures agreed. "Yes, do both and merge to
  master, also change the website to match the app."
- `action` is `#FFB56B` in both themes, navy label 8.4:1. The amber `warning` tokens are gone
  from `lib/theme.ts`. Coral (`danger`; in dark `#F47878`, 15 from apricot, 12 for red green
  colour blindness) is for a trial with 3 days or less (a pill on the dashboard), a budget from
  80%, errors and deletes. Everything else that was amber is ink: 9 days left, the Premium
  label, verify your email, stars, the free plan bar until it is full.
- THE SITE: install, sign up and sign in buttons are apricot on the home pages, 12 guide pages
  and 4 articles; the four app pictures in `backend/site/` were taken again from the real app
  (they were from 16 December) and carry `?v=2`, because pictures are cached for a week.
- NOT CHANGED: the Play listing's screenshots and older posts still show mint buttons; the
  emails keep navy buttons. No evidence that either colour brings more payments: the bar stays
  2 of the next 30 new accounts, who all see apricot from build 45 on.

## 2026-12-30: THE APRICOT PUBLISH LANDED

- Read off the owner's Build Info screenshot: `01a2c6dc-65f5-791e-8518-b94703409073`,
  published `2026-12-30T12:11:02.517Z`, build 44, 1.0.7, runtime 1.0.6, not embedded, Play
  updates "up to date". From `d79ccc58`, master since 11:45:16Z. It carries the apricot
  buttons, the coral alarms, the six fixes of the recheck and the launch fix `3fa5cbb7`.
- The owner started build 45 on Codemagic the same day.

## 2026-12-30: BUILD 45 IS IN PRODUCTION

- The owner's report ("in production! Internal, was done!"); the rollout percentage was not
  said. Build Info screenshot: 1.0.8, native build 45, runtime 1.0.6, embedded launch true,
  bundle `ee5b2ebe-8ed4-406e-be30-49ea721b9440` made `2026-12-30T12:19:30.061Z`, Play updates
  "up to date", notifications allowed. Embedded is right: the bundle inside is newer than the
  12:11Z publish, and both carry the same app code (`d79ccc58`).
- "Reminders queued: 0, next: none" is what an account with no subscriptions shows. The owner's
  own account showed 2 the same day on build 44. Which account the screenshot is from was asked.
- The count of 30 new accounts that saw the offer starts here. versionCode 45 is spent.

## 2026-12-30: THE THIRD PLAY SCREENSHOT SET, IN BUILD 45'S LOOK

- The owner's yes to new Play Store screenshots, English and German. Six per language in
  `store-assets/screenshots/`, 1080x1920, from the real app as in build 45: navy stage, apricot
  buttons, the coral "2d left" on a trial. Captions, order and demo prices UNCHANGED on
  purpose: only the look moves, so the store conversion before and after can be compared.
- The shot day is now a setting (4 January 2027), not today: at the end of December the
  calendar was empty ahead and Stats had weeks with no bar. The trial has 2 days left, which
  is what the app draws in coral. Recipe: `tools/store-screenshots/README.md`.
- Seen on the way: opening the add form from a cold link sends a Premium account with 5 or
  more rows to the purchase screen, because the list can load before the account. No phone
  does that (the account is restored before the launch screen lifts and every way in is a tap),
  so the app was left alone and the script taps the button.
- NOT UPLOADED: the owner does it in Play Console, after writing down the store listing
  conversion of the last 28 days. Read it again 28 days later; at this traffic it is a
  direction, not a proof.

## 2026-12-30: OPEN AND CLOSED LOOPS IN EVERY NEW VIDEO

- The owner, in the anime YouTube chat: "Create the new videos with a close and open loop!",
  then "It should be catchy and make the people want to have more !" Read as story loops
  (a question opened, closed, and the next one opened before that); the owner has not said
  whether they also meant a Short whose end runs into its start, so the three do both.
- WHY, read the same day (10 vidIQ credits). Chess.com `wVUz-eqvAyc`, 308 views, 20 s: 74%
  still watching when the last cancel step appeared (12 s), 56% at 70% of the video, 38% when
  the app card started, 19% at the end. The app came after the answer, so few saw it.
- THE SHAPE: 0 s "3 steps. 1 trap." opens two questions; his last question opens a third;
  the app closes the trap in the MIDDLE, on the frozen shot; step 3, the joke and the result
  land together at about 17 s; the last 2 s open the next video by name ("Next trap: CapCut.
  Subscribe to catch it."). The music wraps, nothing fades. Rules in
  `.claude/skills/trimio-social/references/story-loop.md`; `story_loop.py` checks
  `[open name]` and `[close name]` marks, tested in `social-skill.test.js`.
- MADE: episodes 5 (ChatGPT), 6 (CapCut) and 8 (Canva) cut again from the clips they had,
  0 Higgsfield credits, `tools/reels/anime/make.py` with an `@app` clip and `close`. They are on
  the review page in place of the old cuts, NOT POSTED, each waits for a yes. THE ORDER IS FIXED by the teasers:
  ChatGPT, CapCut, Canva; Canva ends on The Wooden Horse, which is live. Text files in
  `store-assets/social/2026-12-30-three-loops/`.
- THE TRAPS, read again that day through a search tool: OpenAI help, cancel at least 24 hours
  before the next billing date; Google Play help, uninstalling an app does not cancel its
  subscription; Canva help, cancel at least one day before the trial ends. On screen it is
  "can be too late", because the pages say when to cancel, not what always happens after.
- BAR, 7 days after each post: at least half still watching when the app appears (14 s),
  against 38% on Chess.com. Under 38%: the app goes back to the end.
- READ THE SAME DAY: the dragon `--jGZdv6z5w` 8 views against its bar of over 50, missed;
  episode 1 `jsuWmnUPEig` 3 and episode 2 `_16T_IkzvN0` 9.

## 2026-12-30: ANIME EPISODE 5 IS PUBLIC ON YOUTUBE

- The owner's "Yes" to the ChatGPT Short on the Trimio channel, public with the AI label, and to
  a force push of this chat's branch (one commit of its own, `8347aca1`, rebased to `6645982d`
  with the lease pinned; master was never forced).
- https://www.youtube.com/watch?v=ViJ5ur7OY6w, vidIQ post `25c9dcde-e9e4-4930-a918-cb062be6479e`,
  stored copy read back by sha256, oEmbed 200, Howto & Style, 0 credits.
- READ 2027-01-06: at least half still watching at 14 s, where the app appears (Chess.com: 38% at
  its app card). It ends on "Next trap: CapCut", so CapCut comes next, about 1 January, on its own yes.

## 2026-12-30: AFTER HIGGSFIELD, THE OPEN GENERATIVE AI REPO

- The owner, with a screenshot of `Anil-matcha/Open-Generative-AI`: "use that repo to create the
  video in the future , once the higgsfield is no longer available." Until then Higgsfield stays
  (Plus plan, 420.55 credits that day). Nothing installed, no account made, no code run.
- READ IN THE REPO (`d7c7de5`): the APP is free (MIT), the videos are not. Its cloud models go
  through MuAPI with an `x-api-key` and prepaid credits. Free means a local engine, Wan2GP, on a
  computer with a CUDA or ROCm card; its lightest video model is 480p and wants about 8 GB of
  video memory. Neither runs in this cloud session today: `api.muapi.ai` is not an allowed host.
- MUSE VIDEO 2.0, Mia's model, is NOT in its list (Muse images only). It has MiniMax H3, Seedance 2,
  Kling and HappyHorse. MuAPI's own page asks $0.08 to $0.18 a second for MiniMax H3, so about
  2 to 4 dollars for the 22 seconds of clips in one Short, vendor prices, to be read again.
- WHEN THE DAY COMES: the owner's MuAPI account and key (saved as a credential, never in the
  repo), the host allowed, then one 5 second Mia test from her character sheet against an old
  clip before any episode. vidIQ also sells Muse Video 2.0, for its own credits: compare then.

## 2026-12-30: HIGGSFIELD RENEWS ON 14 JANUARY AND THE LEFTOVER IS WIPED

- The owner: "It will renew on 14.01.2027", and yes to making the best scenes before that day if the
  credits expire. They do: Higgsfield's help pages say plan credits do not roll over, and the account's
  own log shows it on 2026-12-14 06:23:43Z, "Subscription Credits Reset" -0.59 and 1000 granted in the
  same second. So the 420.55 left that day are worth nothing from about 06:23 UTC on 14 January.
- THE PLAN, waiting for the owner's yes on the number (it passes the 120 a month cap): up to 210
  credits by 13 January. Five Mia Shorts, one service each (about 115), and a library of 16 Mia
  scenes that name no service (about 92), so later Shorts cost 0 and she stays the same even where
  Muse Video 2.0 is missing (AFTER HIGGSFIELD). About 46 stay for the Instagram chat. A second long video (about 66) only
  if The Wooden Horse looks good by about 8 January. No filler made to empty the balance.
- THE FIVE, by competition, read in vidIQ the same day: LinkedIn Premium, Crunchyroll, ElevenLabs,
  Apple TV, Claude. Numbers in `trimio-social`'s `references/keywords.md`. Each service's cancel
  steps are still to be checked at the source before its script.
- VIEWS THAT DAY: Chess.com (competition 8 to 12) 371, Adobe 32 at two days, the couple 72 at four,
  Mia's two on Amazon Prime 28 and 25. The service decides, not the drawing.
- THE RENEWAL ITSELF is the owner's to decide by 12 January, after the reads of 5, 6 and 11
  January: the cap uses 120 of the 1000 credits a month pays for. No reminder was set.

## 2026-12-30: FIVE MORE MIA SHORTS AND FIVE SPARE STORIES ARE MADE

- The owner: "yes, spend up to 210 credits on the Shorts and scenes , you can spend every credit
  from higgsfield if that makes the videos viral, and if noty at least that the videos are catchy
  and the people likes them." SPENT 182 (20 frames and 4 redraws 12, 20 clips 170; one failed clip
  was refunded), 238.55 left. Not more on purpose: nothing shows that more clips bring views.
- THE FIVE, `tools/reels/anime/e10.json` to `e14.json`, 21.6 s each, texts and scripts in
  `store-assets/social/2026-12-30-five-mia-shorts/`: ElevenLabs (her voice in a jar), LinkedIn
  Premium (he celebrates her toast), Apple TV (he is behind every door), Claude (he thinks for four
  seasons), Crunchyroll (who is the thief?). NOT POSTED. Order after CapCut and Canva, about one
  every two days from 5 to 13 January, each on its own yes: each one ends on the next, the last one
  on Chess.com, which is live.
- NEW IN THE SHAPE: step 3 reads "Wait. The trap first." until his last line is answered, so the
  last step is never given before the app is seen. `make.py`: a fourth value in "subs" lifts a line.
- THE FIVE SPARE STORIES (`tools/reels/anime/spare.json`: lines, hits, job ids) name no service: the
  box, the doughnut, the treadmill, karaoke, the restaurant. Five whole stories, not 16 loose
  scenes, because clips from different places look stitched. A Short from one costs 0 credits.
- SOURCES, read through search that day: ElevenLabs help center (unused credits are lost when the plan ends);
  LinkedIn a545578 (at least one day before; a cancelled trial ends at once); Apple Support 118398
  (cancel with whoever bills you); support.claude.com 8325617 (24 hours before); Crunchyroll's help
  center (signed up elsewhere, cancel there). Its "a cancelled trial ends at once" stands only in old
  forum posts, and Apple's "24 hours" was not confirmed: neither is said.
- FAULTS FOUND BY LOOKING, not by a checker: a green tint in his hair (greyed) and a flat band
  across the top of one LinkedIn shot that cut his hair (zoomed out of the frame). Look at the top
  of every shot at full width before a clip is used.
- THE REVIEW PAGE is a new one, https://claude.ai/artifact/F99ozryy4gt6ogsq73HuJV: the old page is
  at the 256 MB limit of one version. A bar for each, 7 days after its post: half of the viewers
  still there when the app appears (about 14 s).

## 2026-12-31: THE CAPCUT SHORT IS SCHEDULED ON YOUTUBE FOR 1 JANUARY

- Asked whether to schedule the CapCut Short on the Trimio YouTube channel for 1 January at 15:00
  UTC, public, with the AI label, the owner: "Yes please, schedule it for 01.01.2027".
- `9OHsZrOUotc`, @gettrimio, vidIQ post `881b0096-b19e-4999-acac-0525bbe4aae0`, upload
  `3e520237-2533-4484-a40f-4bd51ea39a1b` (sha256 c5e0a739... read back and matching), category 26,
  containsSyntheticMedia true, eight tags. Text: `store-assets/social/2026-12-30-three-loops/2-capcut.md`.
- READ BACK from `vidiq_user_videos`: private, `scheduledPublishAt` 2027-01-01T15:00:00Z, a Short of
  22 s; oEmbed 403, as a private video should. YouTube opens it at that hour; nothing here wakes. To
  move or stop it: `vidiq_social_post_draft_update` with `replaceScheduled`, or Studio.
- The first try met YouTube's request limit again; vidIQ tried a second time by itself and it went up once.
- READ 2027-01-08: half still watching at about 13 s, where the app appears. It ends on "Next trap: Canva", so
  Canva comes next, about 3 January, on its own yes. 5 vidIQ credits.

## 2027-01-01: THE CANVA SHORT IS SCHEDULED ON YOUTUBE FOR 3 JANUARY

- Asked whether to schedule the Canva Short on the Trimio YouTube channel for 3 January at 15:00 UTC,
  public, with the AI label, the owner: "Yes please, schedule the Canva one for 03.01.2027".
- `lK9RPR-LHGE`, @gettrimio, vidIQ post `6546007e-2bc7-4558-9f07-a272c889c3dd`, upload
  `5fec55dd-9fd8-49cd-a124-555edeabc5fd` (sha256 13f4038e... read back and matching), category 26,
  containsSyntheticMedia true, eight tags. Text: `store-assets/social/2026-12-30-three-loops/3-canva.md`.
  Up on the first try. YouTube opens it at that hour; nothing here wakes.
- READ 2027-01-10: half still watching at about 15 s, where the app appears. It ends on "Next trap: Amazon
  Prime", which is live (The Wooden Horse). Next in the order: ElevenLabs, on its own yes.
- READ THE SAME DAY from vidIQ: the year-end posts went out on Instagram (`DhilySBFL_H`, `DhlKn8AlqyO`,
  `DhnGLFEIWl1`), and 2, 4, 6, 8 and 12 January still read `scheduled`.

## 2027-01-01: COMMITTEE EPISODE 6 IS MADE, "PROFILE TWO", A DRAFT

- The owner, asked whether to make it as a draft without posting: "Yes please, make episode 6 as a draft !"
- `tools/reels/committee/e006-profile-two.*`, 24.0 s: €155.88 a year for your ex, who still watches on
  profile 2 every night. BUILT: `makeStreamer({ profiles: true })` in `cast.js`, two paper profiles on the
  Streamer's front: YOU, asleep, and profile 2 with popcorn, named "?" until the Gym says "They moved out in
  March", then "EX". No Higgsfield; one vidIQ dialogue, 3 credits (39 left).
- OPEN AND CLOSED LOOPS, the owner's rule of 2026-12-30: a line was added to the plan, the Wallet's "So, who
  tells them?", asked before the bell and answered after the app; the card opens episode 7 ("Next Friday:
  €311.76 for one sofa."). story_loop READY, 2 loops. SO EPISODE 7 MUST BE MADE BY 22 JANUARY, or this card
  and caption promise something that does not come.
- DIRECTOR'S PASS: the subtitle covered the Wallet's pupils in two shots (the camera looks lower now); the
  close shot cut profile 1 in half (both are in frame, and the Streamer looks down at them); SEASON 2 on the
  card showed through "season three" (gone from this version); the cover's headline hid ADMIT ONE (the card
  sits lower). has_audio PASS; safe_zone flags only prop prints (ADMIT, LAST VISIT: MARCH, No. 0007, NEXT
  EPISODE IN 5), as before. Caption READY (follow, one ask), check_copy clean. The voices were checked by
  their waveform, not by ear.
- `render.js` takes `JOBS=4`: four browsers side by side, 288 frames in about a minute and a half instead of
  about 15. Without it, it runs as before.
- A DRAFT, NOT SCHEDULED: vidIQ post `efc5c4af-837a-4ac7-8a00-eb3b3f5db856`, revision `c0218676`, publication
  `5573dd91-0e0a-417a-a333-430bf502eff3`, planned 2027-01-15 17:15 UTC, Instagram only, AI label on (echoed),
  upload `d282df35-74bb-4c9a-84bd-9d94f1c6362f` read back by sha256 (ecd679d6...).
- REVIEW PAGE: a new one, https://claude.ai/artifact/C32F2FRMjeTuY6WDyNKoXE, with January's schedule; the old
  reels page is near 256 MB and now points to it.

## 2027-01-01: THE SECURITY HARDENING PASS, LOCAL UNTIL THE OWNER'S YES

- The owner asked for a defensive pass, RevenueCat first, then twelve areas against OWASP ASVS and MASVS,
  and: "Do not deploy, publish or push changes until I have reviewed the report." So commits `4e171b15` to
  the one carrying this entry were local when it was written. Skills used: trimio-verify, security-review
  and code-review, all inline.
- EVERY REVENUECAT EVENT IS A PROMPT TO ASK (`4e171b15`, `155b4531`). Purchase events wrote `is_paid = true`
  without asking, so a RENEWAL retried after the EXPIRATION gave Premium back for good. Now one function
  writes `is_paid`, `syncPremiumFromRevenueCat`, from RevenueCat's answer, and an answer older than the
  stored one changes nothing (`premium_checked_at`). Grace periods count as paid; a renewal Google has not
  reported yet (under 6 hours) changes nothing. An EXPIRATION that never arrived is settled at the next
  launch (`premium_ends_at`). No ledger of event ids on purpose: RevenueCat's manual Retry reuses the id.
  Without the secret key every event answers 503. Old server against PostgreSQL: 5 of 14 scenarios wrong;
  new: 15 of 15, on a fresh database and on one the old code had created.
- ACCOUNTS THE OLD BUG MAY HAVE RESTORED are not touched: no end date is on file for them, and taking Premium
  away in bulk would also take what was given by hand. The owner compares the number of paid accounts with
  RevenueCat's active customers.
- FOUND BY ATTACKING THE REAL SERVER (two accounts, forged tokens, 1,052 malformed requests, bursts): no way
  into another account, nor to Premium. Fixed: 29 malformed requests answered 500 (`467ef13d`, now 0); me,
  profile and logout had no rate limit, and error pages carried the stack when NODE_ENV was not production
  (`a7ef24fb`); the log printed a failed insert's whole row (`47be0c7b`); the access scan skipped the queries
  under the per user lock (`d3a31dee`); the container ran as root (`57d5e534`).
- PACKAGES: backend inside its ranges, 5 moderate advisories to 3, all in a Sentry build tool (`6d07c4ae`);
  app, axios 1.20.0 to 1.22.0 and build tools, 65 to 18 (`0615b8cd`, goes out with an `eas update`).
  CORRECTS 2026-12-15: a deep link no longer reaches decode-uri-component. Expo Router 58 reads links with its
  own code (`getStateFromPath-forks.js`, URL.searchParams); read, not tried on a phone.
- LEFT AS DECIDED EARLIER: an access token lives up to an hour after logout; no CSP; database TLS without
  verification; no certificate pinning.
- OWNER'S SIDE: the restore test, never done on the real data (`docs/backup-restore-test.md` has a new last
  part: deleted accounts come back with a backup); RevenueCat's sandbox access to "Allowed App User IDs
  only"; which Dockerfile Railway builds.
- THE OWNER'S YES, the same day, after the report: "Yes, push and merge to master, then send me the eas
  update". The push deploys the backend and adds the two columns. The update carries axios and its helpers
  only: nothing people can see, so no What's new entry.

## 2027-01-01: THE SECURITY PASS IS ON MASTER, AND A LEFTOVER RAILWAY ENVIRONMENT

- `be0d3cec`, Checks green on that SHA, fast forward. Railway's production deployment: success at 19:19:37Z,
  still success minutes later. `/health` itself cannot be read from a sandbox; the owner opens it.
- EVERY PUSH ALSO DEPLOYS A SECOND RAILWAY ENVIRONMENT NAMED "JWT_SECRET", read from GitHub's deployment
  list: 919 deployments since 2026-04-27 17:53Z, in the project's first hour, as many as production. It has
  its own public address. Each one sampled since November but one starts and fails 6 to 40 seconds later, which
  fits a missing variable (not confirmed: its log and variables are the owner's). So the red "Deployment failed"
  on a commit is this one: both share one status line, and the last to answer wins. Read the deployment whose
  environment is "Substrimmer / production".
- DO NOT DELETE THE JWT_SECRET ENVIRONMENT BEFORE FINDING THE DATABASE. Deleting an environment deletes
  what is in it, and the 2026-10-24 entry already suspected that the backend and Postgres sit in different
  environments or projects. First see, in Railway, which environment shows the Postgres service.

## 2027-01-01: THE AXIOS PUBLISH LANDED, THE FIRST ON BUILD 45

- READ off the owner's screenshot of the panel: 1.0.8, native build 45, runtime 1.0.6, channel production,
  embedded launch false, Update ID `01a2d330-b6a8-7089-b7df-32c5e84e63df`, published
  2027-01-01T21:38:34.792Z. New against `01a2c6dc-...`. Master stood at `2dfc233e` since 19:24Z, so it carries
  axios 1.22.0 and nothing people can see. The next publish is compared with `2dfc233e`.
- "Reminders queued: 0" a second time on build 45; the owner's own account showed 2 on build 44 on
  2026-12-30. The scheduler was read again: 0 is right for an account without active subscriptions, or with
  push or renewal alerts off, and wrong for any other. Which account it is was asked again.

## 2027-01-01: THE 0 REMINDERS EXPLAINED, AND AN EMPTY ACCOUNT'S REMINDER FIXED

- The owner: the build 45 phone is on the test account, no subscriptions in it, and `/health` is ok after the
  security deploy. So 0 renewal reminders is right.
- NOT THE WHOLE STORY: an account on its 14 free days should still have one queued, "Your free Premium ends in 2
  days". When the list answered before the preferences, `onSuccess` had no preferences and the dashboard's
  effect skipped every empty list, so that launch queued nothing; the next refetch usually repaired it. Now an
  empty list counts once it has loaded, on the dashboard and after a language change. The test runs the real
  effect body and fails on the old code. Whether the test account was inside its free days is not known.
- APP ONLY: goes out with the next `eas update`, by 9 January at the latest, because the first accounts of the
  30 (from 30 December) are due that reminder on 11 January. That publish needs its What's new entry.
- THE OWNER ASKED FOR IT AT ONCE, the same day: the What's new entry `2027-01-01-free-premium-reminder` is in,
  one line in both languages, dated 2 January 23:00Z so phones that install meanwhile still see it.
## 2027-01-01: PROFILE TWO IS SCHEDULED FOR 3 JANUARY, WITHOUT A NUMBER

- Asked whether to schedule episode 6 on Instagram for Friday 15 January 17:15 UTC with the AI label, the
  owner: "Yes please, schedule episode 6 but,  for 3.01. we don't any reel , post or carroussel there !"
  The 3rd was empty, read from vidIQ.
- WHAT THE DATE BROKE, and what was changed for it: the card said "Next Friday", and episode 5, scheduled for
  8 January, ends on "Episode 6 next Friday". So "Profile Two" goes out as an extra: card "Soon: €311.76 for
  one sofa.", caption "an extra meeting" and "Soon: two Streamers, one sofa.", the minutes read
  "Extraordinary meeting" instead of no. 415. Nothing else changed. "One Sofa" becomes episode 6 on 15
  January, which keeps episode 5's promise; 22 January is free.
- SCHEDULED, not posted: vidIQ post `efc5c4af-837a-4ac7-8a00-eb3b3f5db856`, revision `de13b308`, publication
  `5573dd91-0e0a-417a-a333-430bf502eff3`, 2027-01-03 17:15 UTC, Instagram only, AI label echoed, upload
  `d6dcb200-fab2-4482-b208-ee1f1f101e15` read back by sha256 (de7e7370...). To move or stop it:
  `vidiq_social_post_draft_update` with `replaceScheduled`. 0 credits.
- A TRAP: `ffmpeg` failed on a picture that was still being written, and the checks after it ran on the old
  file and passed. The contact sheet showed "Next Friday" and caught it. Write to a new name and stop on a
  failed encode. The render took about 4 minutes this time, not one and a half.
- READ 2027-01-10: over 211 views, the committee's median, and a skip rate under 50%.
- READ THE SAME DAY: the CapCut Short `9OHsZrOUotc` is public (oEmbed 200 at 21:40 UTC).

## 2027-01-01: TWO CHATS, ONE HISTORY FILE: A FORCE PUSH, AND HOW THE NEXT ONE IS AVOIDED

- WHAT HAPPENED: this chat and the app's chat each added an entry at the end of this file within the same ten
  minutes. This chat committed, rebased onto master, and the rebase stopped on the conflict; the same command
  line went on and pushed the commit from before the rebase. From then on the branch could not move without force.
- The owner: "yes, force push this chat's branch and create a handoff in order to avoid this kind of mistakes and
  situations and so you know where you are and how to proceed in any moment!"
- `.gitattributes`: `docs/history.md merge=union`, so git keeps both entries by itself. Tried on that very
  conflict: both whole, nothing lost. Only for this file: in a file that is edited in the middle it would
  keep two versions of one line.
- `tools/land.sh` lands finished work: rebase first, push second, green Checks on that exact commit, master only
  forward, read back. It never forces and stops with what to do. Eight cases tried in a throwaway repository with a fake
  GitHub: clean, both appended, a real conflict, the conflict solved, red Checks, pushed and master moved,
  uncommitted files, a rebase in progress.
- WHAT IT CANNOT AVOID: master moving in the two or three minutes between the push and green Checks. Then the
  branch needs a force push, and each one still needs the owner's yes.
- ONE HANDOFF FOR EACH CHAT. The first version rewrote the shared `docs/handoff.md`; the owner stopped it ("not
  replace") and then: "it should be one for you the one that you will use and the other one for the other chat. both
  must live in harmonie and help each other and not overwrite you". So `docs/handoff.md` stays the app chat's, with
  only the lines about the videos and credits turned into pointers, and `docs/handoff-videos.md` is the video chat's: start here, who
  does what, a word for the other chat, what to do when something goes wrong, and a calendar to 30 January.
  `__tests__/handoff.test.js` checks both files and the two fixes.

## 2027-01-01: THE EMPTY LIST REMINDER PUBLISH LANDED

- The owner's build 45 screenshot: Update ID `01a2d34d-2a98-736c-9549-0c36bd495762`, published
  2027-01-01T22:09:39.480Z, not embedded, runtime 1.0.6. NEW against the record. The app code is that of
  `f18dc78c`; the three commits after it up to `55ad2416` touch no app file.
- STILL 0 REMINDERS, AND THAT IS RIGHT. The owner does not remember when the test account was made and calls it
  irrelevant. Checked instead by running the real sign in and scheduler modules in the order of a launch: 13, 5
  and 3.5 free days left queue one reminder, 0.2 and less queue none. So this account has no free days left to
  warn about, or has a plan or Trimio's own push switch off. If its free days are over it was made before the
  30 began on 30 December.
- A SMALL GAP SEEN, NOT FIXED: when the end date moves while the app is open (a referral bonus), the old
  reminder is withdrawn and the new one waits for the next load of the list. The new end is a month away, so it
  has many launches to come back; not worth a publish of its own.
- A TRAP: jest cannot run `import()` here ("without --experimental-vm-modules"), and `lib/auth-store.ts`
  swallows it, so a test that goes through setUser silently never sets the free Premium date. The first probe
  read as a real bug for that reason. Translate `import()` to a require in the test's transform.

## 2027-01-02: THE LEFTOVER RAILWAY ENVIRONMENT IS DELETED

- The owner's screenshot of the environment named JWT_SECRET: one box, the crashed copy of the server, no Postgres
  and no volume. By the owner's word Postgres is only in `production`. Nothing in the repository used its address.
  The owner deleted it on 2 January (Project settings, Environments) and reports `/health` ok.
- It is the ENVIRONMENT that went. The VARIABLE of the same name in `production` stays: the server does not
  start without it.
- So the backend and Postgres are in the same environment, which the 2026-10-24 entry had doubted. Why the
  private address never resolved is open again. Nothing to do: the rule not to try it stands.
- From here on a red "Deployment failed" on a commit is production itself. Read it as real.
