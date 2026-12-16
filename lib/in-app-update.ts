import { requireOptionalNativeModule } from "expo";
import { getPromptStorage } from "./update-prompt";

/* PLAY IN-APP UPDATES, through modules/trimio-in-app-updates (build 44 and
   later). Asked 2026-12-15 by the owner: can customers get a new build without
   tapping Trimio's own Update button?

   What Android allows: no app may install itself. Google Play's auto update
   does it with no tap for most phones; this covers the rest with Play's own
   FLEXIBLE flow: Play's dialog once, a download while Trimio stays usable, and
   the install when the whole app leaves the screen (the module does that part
   natively, see TrimioInAppUpdatesModule.kt). No second tap.

   OPTIONAL ON PURPOSE, like lib/age-signals.ts: build 44 keeps runtimeVersion
   1.0.6, so every update also reaches build 43, which does not contain the
   module. requireOptionalNativeModule answers null there and on the web, and
   everything below then answers "not in this build" without touching native
   code. __tests__/in-app-update.test.js fails on a requireNativeModule. */

type PlayUpdateInfo = {
  availability: number;
  installStatus: number;
  availableVersionCode: number;
  stalenessDays: number | null;
  flexibleAllowed: boolean;
};

type InAppUpdatesNative = {
  // Shows nothing.
  info(): Promise<PlayUpdateInfo>;
  // Play's dialog. -1 yes (downloading), 0 no, 1 Play failed, 2 nothing to offer.
  startFlexible(): Promise<number>;
};

const native = requireOptionalNativeModule<InAppUpdatesNative>("TrimioInAppUpdates");

// com.google.android.play.core.install.model, read from the 2.1.0 bytecode.
const UPDATE_NOT_AVAILABLE = 1;
const UPDATE_AVAILABLE = 2;
const PENDING = 1;
const DOWNLOADING = 2;
const INSTALLING = 3;
const DOWNLOADED = 11;

/* Play's auto update installs most phones within a day or two of a release
   reaching them. Asking sooner would put Play's dialog in front of people whose
   phone was about to do it by itself. */
export const STALE_DAYS = 3;

/* `required`: this build is under the server's minimum and the "Later" snooze
   has run out (lib/update-prompt.ts decides). Then Play is asked every time.
   Otherwise only once Play has known about the update for STALE_DAYS, and only
   once per version: a no is remembered for that version code. */
export function shouldAskPlay(info: PlayUpdateInfo, required: boolean, declinedCode: number | null): boolean {
  if (info.availability !== UPDATE_AVAILABLE || !info.flexibleAllowed) return false;
  if ([PENDING, DOWNLOADING, INSTALLING, DOWNLOADED].includes(info.installStatus)) return false;
  if (required) return true;
  if (declinedCode === info.availableVersionCode) return false;
  return info.stalenessDays !== null && info.stalenessDays >= STALE_DAYS;
}

export type PlayAsk = "not in this build" | "not offered" | "accepted" | "declined" | "failed";

const DECLINED_KEY = "play_update_declined";

async function readDeclined(): Promise<number | null> {
  try {
    const raw = await getPromptStorage()?.getItem(DECLINED_KEY);
    const n = raw === null || raw === undefined ? NaN : Number(raw);
    return Number.isInteger(n) ? n : null;
  } catch {
    return null;
  }
}

async function rememberDeclined(code: number): Promise<void> {
  try {
    await getPromptStorage()?.setItem(DECLINED_KEY, String(code));
  } catch {
    // Unremembered, Play's dialog may come back next launch; nothing worse.
  }
}

/* Play answering slowly must never hold the launch (the What's new card waits
   for this). Past the limit it counts as failed and Trimio's own prompt, if
   one is due, shows as before. */
const ASK_LIMIT_MS = 5000;

function withLimit<T>(p: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<T>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ASK_LIMIT_MS);
  });
  // Cleared once settled: a timer left behind would reject with nobody
  // listening, an "unhandled rejection" in Sentry on every launch.
  return Promise.race([p, limit]).finally(() => clearTimeout(timer));
}

export async function askPlayToUpdate(required: boolean): Promise<PlayAsk> {
  if (!native) return "not in this build";
  try {
    const info = await withLimit(native.info());
    if (!shouldAskPlay(info, required, await readDeclined())) return "not offered";
    // No limit here: this is the person reading Play's dialog.
    const code = await native.startFlexible();
    if (code === -1) return "accepted";
    if (code === 0) {
      await rememberDeclined(info.availableVersionCode);
      return "declined";
    }
    if (code === 2) return "not offered";
    return "failed";
  } catch {
    return "failed";
  }
}

/* The Build Info line: proves on a build 44 phone that the module is linked and
   Play answers, without asking anything. */
export async function playUpdateStatus(): Promise<string> {
  if (!native) return "not in this build";
  try {
    const i = await withLimit(native.info());
    if (i.installStatus === DOWNLOADED) return `downloaded ${i.availableVersionCode}, installs when Trimio is closed`;
    if (i.installStatus === PENDING || i.installStatus === DOWNLOADING) return `downloading ${i.availableVersionCode}`;
    if (i.availability === UPDATE_AVAILABLE) {
      return `available ${i.availableVersionCode}${i.stalenessDays === null ? "" : `, known ${i.stalenessDays} d`}`;
    }
    if (i.availability === UPDATE_NOT_AVAILABLE) return "up to date";
    return "unknown";
  } catch {
    return "unavailable";
  }
}
