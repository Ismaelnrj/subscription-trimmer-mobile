/**
 * BUILD 44'S PLAY IN-APP UPDATES: ASKED ONCE, INSTALLED WITH NO SECOND TAP.
 *
 * The owner, 2026-12-15: can customers get a new build without tapping
 * Trimio's own Update button? No app may install itself; Play's auto update
 * covers most phones, and for the rest modules/trimio-in-app-updates runs
 * Play's FLEXIBLE flow: Play's dialog once, the download in the background,
 * the install when the whole app leaves the screen.
 *
 * Build 44 keeps runtimeVersion 1.0.6, so every update also reaches build 43,
 * which lacks the module. That is safe only while lib/in-app-update.ts loads it
 * with requireOptionalNativeModule. This pins that, the Kotlin and TypeScript
 * contract, when Play is asked, and that Trimio's own prompt still shows where
 * Play cannot ask.
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const MOD = "modules/trimio-in-app-updates";
const jsSrc = read("lib/in-app-update.ts");
const kt = read(`${MOD}/android/src/main/java/expo/modules/trimioinappupdates/TrimioInAppUpdatesModule.kt`);
const gradle = read(`${MOD}/android/build.gradle`);
const config = JSON.parse(read(`${MOD}/expo-module.config.json`));
const code = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

let mockNative = null;
const mockStore = new Map();
jest.mock("expo", () => ({ requireOptionalNativeModule: () => mockNative }));
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: async (k) => (mockStore.has(k) ? mockStore.get(k) : null),
  setItem: async (k, v) => { mockStore.set(k, v); },
}));

function load(nativeImpl) {
  mockNative = nativeImpl;
  let mod;
  jest.isolateModules(() => { mod = require("../lib/in-app-update"); });
  return mod;
}

const info = (over = {}) => ({
  availability: 2, installStatus: 0, availableVersionCode: 45, stalenessDays: 3, flexibleAllowed: true, ...over,
});

describe("the module and its JavaScript agree", () => {
  test("loaded optionally, never with requireNativeModule", () => {
    expect(code(jsSrc)).toMatch(/requireOptionalNativeModule<[^>]+>\("TrimioInAppUpdates"\)/);
    expect(code(jsSrc)).not.toMatch(/\brequireNativeModule\b/);
  });

  test("the name and the functions match on both sides", () => {
    const name = kt.match(/Name\("(\w+)"\)/)[1];
    expect(jsSrc).toContain(`("${name}")`);
    const nativeFns = [...kt.matchAll(/AsyncFunction\("(\w+)"\)/g)].map((m) => m[1]).sort();
    const typeBody = jsSrc.slice(jsSrc.indexOf("type InAppUpdatesNative"), jsSrc.indexOf("};", jsSrc.indexOf("type InAppUpdatesNative")));
    const jsFns = [...typeBody.matchAll(/^\s+(\w+)\(\): Promise/gm)].map((m) => m[1]).sort();
    expect(nativeFns).toEqual(["info", "startFlexible"]);
    expect(jsFns).toEqual(nativeFns);
    for (const key of ["availability", "installStatus", "availableVersionCode", "stalenessDays", "flexibleAllowed"]) {
      expect(kt).toContain(`"${key}" to`);
      expect(jsSrc).toMatch(new RegExp(`\\b${key}:`));
    }
  });

  test("the config names the Kotlin class, and gradle pins Play's library", () => {
    expect(config.android.modules).toEqual(["expo.modules.trimioinappupdates.TrimioInAppUpdatesModule"]);
    expect(kt).toMatch(/^package expo\.modules\.trimioinappupdates$/m);
    expect(kt).toMatch(/class TrimioInAppUpdatesModule : Module\(\)/);
    expect(gradle).toMatch(/implementation 'com\.google\.android\.play:app-update:2\.1\.0'/);
  });

  test("the time limit on Play's answer leaves no timer behind", () => {
    // A timer left running rejects with nobody listening: an "unhandled
    // rejection" in Sentry on every launch.
    expect(code(jsSrc)).toMatch(/Promise\.race\(\[p, limit\]\)\.finally\(\(\) => clearTimeout\(timer\)\)/);
  });

  test("never installs over someone typing, or once they are back", () => {
    // Installing restarts the app: a half filled form would be lost.
    expect(code(kt)).toMatch(/private fun typing\(\): Boolean = appContext\.currentActivity\?\.currentFocus is EditText/);
    expect(code(kt)).toMatch(/if \(!inBackground\(\) \|\| typing\(\)\) return/);
    // Checked again when Play answers: they may have come straight back.
    expect(code(kt)).toMatch(/InstallStatus\.DOWNLOADED && inBackground\(\) && !typing\(\)\) \{\s*manager\.completeUpdate\(\)/);
    expect(code(kt)).toMatch(/!ProcessLifecycleOwner\.get\(\)\.lifecycle\.currentState\.isAtLeast\(Lifecycle\.State\.STARTED\)/);
  });

  test("a download that finishes after Trimio was closed installs then", () => {
    expect(code(kt)).toMatch(/InstallStateUpdatedListener \{ state ->\s*if \(state\.installStatus\(\) == InstallStatus\.DOWNLOADED\) installIfDownloaded\(\)/);
    expect(code(kt)).toMatch(/manager\.registerListener\(downloaded\)/);
    expect(code(kt)).toMatch(/manager\.unregisterListener\(downloaded\)/);
  });

  test("FLEXIBLE only, never the full screen IMMEDIATE flow", () => {
    expect(code(kt)).toMatch(/AppUpdateType\.FLEXIBLE/);
    expect(code(kt)).not.toMatch(/AppUpdateType\.IMMEDIATE/);
  });

  test("installs only when the whole app stops, never on an activity pause", () => {
    // A pause happens under Play's purchase sheet: installing then restarts
    // the app under a purchase.
    expect(code(kt)).toMatch(/ProcessLifecycleOwner\.get\(\)\.lifecycle\.addObserver\(leaving\)/);
    expect(code(kt)).toMatch(/override fun onStop\(owner: LifecycleOwner\)\s*\{\s*installIfDownloaded\(\)/);
    expect(code(kt)).not.toMatch(/OnActivityEntersBackground/);

    // The lifecycle callback must never throw on the main thread.
    const body = kt.slice(kt.indexOf("private fun installIfDownloaded"), kt.indexOf("override fun definition"));
    expect(body).toMatch(/try \{[\s\S]*\} catch \(e: Exception\)/);
  });
});

describe("shouldAskPlay", () => {
  const { shouldAskPlay, STALE_DAYS } = load(null);

  test("waits for Play's own auto update first", () => {
    expect(STALE_DAYS).toBe(3);
    expect(shouldAskPlay(info({ stalenessDays: 2 }), false, null)).toBe(false);
    expect(shouldAskPlay(info({ stalenessDays: null }), false, null)).toBe(false);
    expect(shouldAskPlay(info({ stalenessDays: 3 }), false, null)).toBe(true);
  });

  test("a no is remembered for that version, not the next one", () => {
    expect(shouldAskPlay(info(), false, 45)).toBe(false);
    expect(shouldAskPlay(info({ availableVersionCode: 46 }), false, 45)).toBe(true);
  });

  test("a build under the server's minimum asks at once, even after a no", () => {
    expect(shouldAskPlay(info({ stalenessDays: 0 }), true, 45)).toBe(true);
  });

  test("never while nothing is offered, FLEXIBLE is refused, or it is already underway", () => {
    expect(shouldAskPlay(info({ availability: 1 }), true, null)).toBe(false);
    expect(shouldAskPlay(info({ flexibleAllowed: false }), true, null)).toBe(false);
    for (const s of [1, 2, 3, 11]) expect(shouldAskPlay(info({ installStatus: s }), true, null)).toBe(false);
  });
});

describe("askPlayToUpdate and the Build Info line", () => {
  beforeEach(() => mockStore.clear());

  test("build 43 and the web: nothing native is touched", async () => {
    const m = load(null);
    await expect(m.askPlayToUpdate(true)).resolves.toBe("not in this build");
    await expect(m.playUpdateStatus()).resolves.toBe("not in this build");
  });

  test("a yes, a no (remembered), a failure, and a Play error", async () => {
    const start = jest.fn();
    const m = load({ info: async () => info(), startFlexible: start });
    start.mockResolvedValueOnce(-1);
    await expect(m.askPlayToUpdate(false)).resolves.toBe("accepted");
    start.mockResolvedValueOnce(0);
    await expect(m.askPlayToUpdate(false)).resolves.toBe("declined");
    // The no holds for version 45: Play is not asked again.
    await expect(m.askPlayToUpdate(false)).resolves.toBe("not offered");
    expect(start).toHaveBeenCalledTimes(2);
    start.mockResolvedValueOnce(1);
    await expect(m.askPlayToUpdate(true)).resolves.toBe("failed");
    const broken = load({ info: async () => { throw new Error("ERROR_APP_NOT_OWNED"); }, startFlexible: start });
    await expect(broken.askPlayToUpdate(true)).resolves.toBe("failed");
    await expect(broken.playUpdateStatus()).resolves.toBe("unavailable");
  });

  test("the status line reads Play's state", async () => {
    const at = (o) => load({ info: async () => info(o), startFlexible: async () => 2 }).playUpdateStatus();
    await expect(at({ availability: 1 })).resolves.toBe("up to date");
    await expect(at({ stalenessDays: 4 })).resolves.toBe("available 45, known 4 d");
    await expect(at({ installStatus: 2 })).resolves.toBe("downloading 45");
    await expect(at({ installStatus: 11 })).resolves.toBe("downloaded 45, installs when Trimio is closed");
  });
});

describe("the update prompt asks Play first", () => {
  const modal = code(read("components/UpdateAvailableModal.tsx"));

  test("Play is asked once, after the launch screen, before Trimio's own prompt", () => {
    expect(modal).toMatch(/if \(!ready \|\| !versionKnown \|\| playAsked\.current\) return;\s*playAsked\.current = true;/);
    expect(modal).toMatch(/askPlayToUpdate\(required\)\.then/);
    // Trimio's prompt shows only where Play did not take the question.
    expect(modal).toMatch(/else if \(required\) \{\s*storeAsked\.current = true;\s*setVisible\(true\);/);
    // The version check no longer opens the prompt by itself.
    const check = modal.slice(modal.indexOf('apiClient'), modal.indexOf("setVersionKnown(true)"));
    expect(check).not.toMatch(/setVisible\(true\)/);
  });

  test("a no to Play's dialog counts as Later", () => {
    expect(modal).toMatch(/if \(outcome === "declined" && required\) snoozeUpdatePrompt\(min\);/);
  });

  test("What's new waits until the update question is settled", () => {
    expect(modal).toMatch(/setChecked\(true\);\s*\}\);\s*\}, \[ready, versionKnown\]\);/);
  });

  test("the Build Info line exists on screen and in the shared text, label in English", () => {
    const help = read("app/help-support.tsx");
    expect(help).toContain("`Play updates: ${playUpdate ?? \"…\"}`");
    expect(help).toContain("<Text style={styles.debugText}>Play updates: {playUpdate ?? \"…\"}</Text>");
  });
});
