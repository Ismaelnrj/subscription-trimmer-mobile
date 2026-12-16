---
name: trimio-release
description: How Trimio ships, and the four things that are expensive to get wrong: whether a change needs a native build or an over-the-air update, the frozen runtimeVersion, versionCode discipline, and the typecheck that passes silently while broken. Use this whenever release is in play: publishing an eas update, deciding if a native build is needed, bumping versionCode or runtimeVersion, preparing a Play Console upload, running pre-ship checks, diagnosing why an update did not reach devices, or answering "can I just OTA this". Also use it before saying a change ships over the air, because assets and app.json are not all one category and the wrong call crashes every install rather than one device.
---

# Shipping Trimio

Two mistakes here are much more expensive than the rest, and both have already
happened.

**Shipping JS that needs native code that is not there.** `runtimeVersion` is
the guard against that, and it is frozen, so the guard is currently off.

**Burning a versionCode.** Play accepts each one exactly once, forever. 39 was
consumed by a build carrying a crash, so 40 had to be a fresh number for the
same code with one line fixed.

Neither is recoverable after the fact. Both are mechanically checkable, which
is why the two scripts exist rather than a list to remember at 11pm.

## Start here, always

Both scripts live inside this skill, so run them with their full path from the
REPO ROOT. Writing them as `scripts/preflight.py` is correct relative to this
folder and fails the moment anybody pastes it into a shell at the top of the
repo, which is where releases are actually run from.

```bash
python3 .claude/skills/trimio-release/scripts/needs_native_build.py <baseline>
python3 .claude/skills/trimio-release/scripts/preflight.py
```

`needs_native_build.py` diffs against the last versionCode bump (or a commit
you name), classifies every changed file, and exits non-zero if a native build
is required while `runtimeVersion` or `versionCode` has not moved with it.

**DEPENDENCY CHANGES ARE JUDGED BY CONTENT, since 2026-10-18.** An edit to
`package.json` or `pnpm-lock.yaml` used to count as native outright, which
called a pure JavaScript axios bump a native build. Now every package version
added or removed in the lockfile is opened (from `node_modules`, or its
registry tarball checked against the lockfile hash) and is native only if it
carries Android code, an Android Expo module config, a config plugin app.json
loads, or is one of the packages that write the Android project at prebuild.
A package it cannot open gives **CANNOT DECIDE, exit 2**, never OTA: run
`pnpm install --frozen-lockfile` and try again. Its rules are pinned by
`scripts/test_needs_native_build.py`, which CI runs on every push.

**PASS IT THE RIGHT BASELINE, or it answers a different question than the one
you asked.** Run bare it compares against the last versionCode BUMP, so it
reports everything native that has changed since the last BUILD. That is the
right question before a build and the wrong one before a publish: on
2026-09-21 it said NATIVE BUILD REQUIRED because `codemagic.yaml` had moved
since build 40, while the actual publish carried one client file and no native
input at all. Pointed at the publish baseline the same script said OTA IS
ENOUGH.

So: before a BUILD, run it bare. Before a PUBLISH, give it the last published
commit, which CLAUDE.md records. Taking the bare answer as a reason to build
sends you to Codemagic for nothing, against the owner's own OTA first rule.

## Native or over the air

The categories are not guessable from filenames, which is the whole reason for
the script:

| Changed | Ships how |
|---|---|
| `android/`, `plugins/`, `fix-gradle.sh`, `codemagic.yaml`, `google-services.json` | Native build |
| `package.json`, `pnpm-lock.yaml`, `eas.json`, `react-native.config.js` | Native build |
| `app.json` | Native build |
| An asset **named in app.json** (`icon`, `adaptive-icon`, `splash-icon`, `notification-icon`, `favicon`) | Native build |
| An asset **required from JS** (`assets/splash.png`, used by `AnimatedSplash`) | Over the air |
| `assets/play-store-icon.png` | **Neither.** It is the 512 listing icon, a Play Console upload, not referenced by app.json and not in the binary |
| Anything in `app/`, `components/`, `lib/`, `locales/` | Over the air |
| `backend/` | Neither: Railway auto-deploys on push |

The rule underneath the asset rows: an asset reaches the binary only if
`app.json` points at it. Everything else rides the bundle.

## runtimeVersion, the one that crashes everyone

`app.json` pins `"runtimeVersion": "1.0.1"` as a literal, and `version` reads
`1.0.3`. That gap is deliberate and must not be tidied.

EAS matches an update to a build by **runtimeVersion**, never by `version`.
Build 40 carries 1.0.1, so it asks for updates tagged 1.0.1, and a publish
carries the same. Set it to 1.0.3 and every existing build keeps asking for
1.0.1, finds nothing, and silently stops receiving updates forever. Seeing
`Runtime version: 1.0.1` in the app is the mechanism working.

Frozen, it lets every build take every update, which is safe exactly as long
as nothing native changes. **So when a native change does happen, bump
runtimeVersion in the same commit.** Skip it and an old install pulls JS that
calls native code it does not contain, and dies on launch. The blast radius is
everyone, not one device.

## versionCode

A versionCode uploads to Play once and can never be reused, even if the build
was never released. Bump it with any native build. If a build is rejected or
found broken after upload, the fix takes the next number, it does not reclaim
the old one.

## Publishing an OTA

```bash
eas update --channel production --environment production --message "what changed"
```

**Channel, not branch.** `app.json` sends `expo-channel-name: production` as a
request header, and that header is what the app actually asks against.
`--branch production` happens to work because EAS auto-links a same-named
branch on first publish, but it is coincidence rather than the mechanism.
`BUILD_GUIDE.md` shows a command with no channel flag at all; do not copy it.

Run it from a machine that can reach `api.expo.dev`. Cloud and sandbox sessions
are refused by network policy, which surfaces as an auth-looking error and is
not one, so a new token never fixes it.

**Pull before publishing.** `eas update` uploads the working tree, not the
remote. Publishing from a stale clone succeeds, reports success, and ships the
old bundle.

**Every publish is announced in the app.** The owner, 2026-11-28: once an
update is there, people should see it, "in order to be up to date always". So
before asking for a publish that changes anything people can see, add an entry
at the TOP of `ANNOUNCEMENTS` in `lib/whats-new.ts` (new `id`, the day it is
published as `date`, its lines in both locale files). A fix counts: say what
works now. Somebody who missed several updates gets one card with all of it.
`needs_native_build.py` prints NO WHAT'S NEW ENTRY when screens or strings ship
without one.

## Confirming an update actually landed

Ask the owner to tap **Share build info** in Help & Support and paste the
text (about 150 tokens; a screenshot is about 1,500). It is the app's own
values, not a retelling, so it confirms a publish as a screenshot does. Then
`python3 tools/read-image.py --build-info - --baseline` (text on stdin, or a
screenshot's path instead of `-`) prints the fields, NEW / SAME / OLDER /
EMBEDDED against CLAUDE.md, and the master commit the publish carried.

A successful publish and a delivered update are different claims. Help &
Support has a Build Info panel:

- `Embedded launch (no OTA applied)` should read **false**
- `Update ID` should be a UUID, not `none`
- `Update published` should match the publish timestamp

If it says embedded with no update ID, the app is running the bundle baked into
the build. Updates download in the background and apply on the **next** launch,
so force close and reopen before concluding anything is wrong.

## Before any native build

```bash
python3 .claude/skills/trimio-release/scripts/preflight.py
```

Four checks, each of which has caught something real. `preflight.py` reports a
check that could not run as SKIPPED and says plainly that skipped is not
passed, because the one time that distinction was blurred it shipped a crash.

**Never trust a bare `npx tsc --noEmit`.** This project pins TypeScript 5.3.3.
Without `node_modules`, npx falls through to whatever global compiler is on
PATH, which rejects this tsconfig outright (TS5107, TS5101) and exits before
typechecking a single file. That reads as a clean run. On 2026-09-04 it was
believed, and `buildTips` shipped with a `t` argument in the wrong position,
so every user hit `TypeError: 50 is not a function` on the dashboard. Piping
through `tail` hides the exit code as well, so the failure is invisible twice.

The deeper habit that would have caught it: **when an exported signature
changes, grep the whole repo**, tests included, not just the file you are
editing.

```bash
grep -rn "<name>" --include=*.ts --include=*.tsx .
```

## Native builds run on Codemagic

Not EAS Build. `codemagic.yaml` runs `expo prebuild`, then `fix-gradle.sh`,
then Gradle, and since 2026-09-21 it is the only native path: the GitHub
Actions `build-android.yml` workflow was deleted, having never produced a
usable artifact and having failed on every push.

Codemagic is also the exception rather than the routine. The owner's rule is
OTA first, Codemagic only when an OTA cannot do the job, so
`needs_native_build.py` is what decides whether a build is owed.

If a build dies at `compileReleaseKotlin` with "Module was compiled with an
incompatible version of Kotlin", look there first: `fix-gradle.sh` pins Kotlin
to 2.0.21 deliberately, and a dependency whose prebuilt AAR wants a newer
compiler collides with that pin.

Do not remove Fix 9. It adds native Sentry auto-init through the
AndroidManifest, which is the only reason crashes that happen before the JS
bundle loads are ever seen. The one SoLoader crash on record was invisible
without it.

## Google Play policy, currently satisfied

Verified by build 40 being accepted after the 31 Aug 2026 enforcement date:
Play Billing Library 8.x, arriving via `react-native-purchases`, and target API
36, set by `fix-gradle.sh` rather than by an `expo-build-properties` plugin,
because there is no such plugin here. The shell script is the only thing
setting it, so changes to it are policy-relevant.

## Order of operations for a native release

Codemagic builds MASTER, always (the owner, 2026-12-15). If master cannot take
the native change yet, because older builds still owe a publish, the fix is the
order: that publish first, confirmed on the phone, then the merge, then the
build. Never a build from a `claude/` branch.

1. `needs_native_build.py`, run BARE, to confirm a build is genuinely required
2. Bump `versionCode`, and `runtimeVersion` if anything native moved
3. `preflight.py`, on a machine where the typecheck can actually run
4. Codemagic build
5. Upload to Play with release notes (below), note the versionCode is now spent
6. `eas update --channel production` afterwards only if JS changed since
7. Confirm on a real device through the Build Info panel
8. Once Play shows the build as live, ask phones still on older builds to update:
   the owner sets `MIN_ANDROID_VERSION_CODE` in Railway to the new versionCode.
   `components/UpdateAvailableModal.tsx` then asks every older installed build
   ("Update Trimio", opens Google Play); "Later" holds three days per build
   (`lib/update-prompt.ts`). Never before Play says live: a phone told to update
   to a version Play has not given it yet finds nothing. Changing the variable
   restarts the backend, so say so when handing it over.

## Release notes for a Play upload

Play takes one block per language in its tag format, each block at most 500
characters, pasted as is into the release:

```
<en-US>
• …
</en-US>
<de-DE>
• …
</de-DE>
```

1. Only what a user of THIS version can see changed since the last versionCode
   (`git log <last build commit>..HEAD -- app lib components locales app.json`).
2. Every line true of the build, by `trimio-social`'s claims list: nothing is
   connected, nothing watches a provider's price ("compares your prices with
   our checked price list"), Android only, the free Premium as "New accounts
   get 14 days of Premium free" (the number 14 lives in five places).
3. `check_copy.py` on the file (no dash as clause punctuation, "…", German
   money and du), and count each block against the 500 limit.
4. Save it as `store-assets/release-notes/<version>.txt`; the next release
   starts from it. 1.0.5 is the first one kept; 1.0.4's were lost.

## The ask-first list is a hook

`.claude/hooks/ask-first.js`, wired in `.claude/settings.json`, answers "ask"
before an `eas update`, `eas build` or `eas submit`, a force push, a remote
branch delete, or any scheduling tool, so Claude Code puts the action in
front of the owner instead of relying on a session to remember the rule. It
ignores text that only mentions a command (commit messages, heredocs, quoted
strings). When the ask-first list in CLAUDE.md changes, change the hook and
`__tests__/ask-first-hook.test.js` in the same commit.

