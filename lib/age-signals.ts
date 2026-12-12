import { requireOptionalNativeModule } from "expo";
import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { AGE_ANSWERS, gateNeeded, afterSignOut, type AgeAnswer, type AgeRange } from "./age-gate";

/* PLAY AGE SIGNALS, through modules/trimio-age-signals (build 42 and later).

   OPTIONAL ON PURPOSE. Build 42 kept runtimeVersion 1.0.1, so every update
   published from here also reaches builds 40 and 41, which do not contain the
   module. requireOptionalNativeModule answers null there (and on the web), and
   every function below then answers without touching native code. A plain
   requireNativeModule would throw on those phones at import time; the test in
   __tests__/age-signals.test.js fails if this file ever uses one.

   Play's rule for this data: use it to meet the law, never for analytics or
   advertising. Nothing here sends it anywhere. */

type AgeSignalsNative = {
  // model.ApplicableAgeFeature values; MANDATORY_SHARING is 1. Shows nothing.
  applicableFeatures(): Promise<number[]>;
  // Play's consent prompt. model.AgeSignalsStatus: SHARED 1, NOT_SHARED 2,
  // VERIFICATION_REQUIRED 3. The only call that can show anything.
  requestAccess(): Promise<number>;
  // Bounds are null until the person has shared.
  check(): Promise<{
    ageLower: number | null;
    ageUpper: number | null;
    ageRangeSource: number | null;
    significantChangeStatus: number | null;
  }>;
};

const native = requireOptionalNativeModule<AgeSignalsNative>("TrimioAgeSignals");

export const MANDATORY_SHARING = 1;

export type AgeSharing = "not in this build" | "not required here" | "required here" | "unavailable";

/* The quiet question: does Play say this person must share an age range with
   apps? Asks the person nothing. "unavailable" covers an old Play Store
   (getApplicableAgeFeatures needs a newer one than the other two calls) and
   phones without Play. */
export async function ageSharingRequirement(): Promise<AgeSharing> {
  if (!native) return "not in this build";
  try {
    const features = await native.applicableFeatures();
    return features.includes(MANDATORY_SHARING) ? "required here" : "not required here";
  } catch {
    return "unavailable";
  }
}

/* THE AGE POLICY'S PHONE HALF: what lib/age-gate.ts decides, wired to Play and
   to this phone's storage. Nothing here is sent anywhere (Q7). */

const ANSWER_KEY = "age_answer";

export async function storedAgeAnswer(): Promise<AgeAnswer | null> {
  try {
    const v = await SecureStore.getItemAsync(ANSWER_KEY);
    return AGE_ANSWERS.includes(v as AgeAnswer) ? (v as AgeAnswer) : null;
  } catch {
    return null;
  }
}

export async function saveAgeAnswer(answer: AgeAnswer | null): Promise<void> {
  try {
    if (answer) await SecureStore.setItemAsync(ANSWER_KEY, answer);
    else await SecureStore.deleteItemAsync(ANSWER_KEY);
  } catch {}
}

/* Whether launch stops at app/age-check.tsx. The layout waits for this behind
   the splash, so Play gets at most GATE_WAIT_MS: a slow or broken Play Store
   lets the person in rather than holding the app on its splash. A phone
   already blocked does not wait on Play at all. */
export const GATE_WAIT_MS = 3000;

export async function ageGateOnLaunch(): Promise<boolean> {
  const stored = await storedAgeAnswer();
  if (stored) return gateNeeded(stored, false);
  const ask = ageSharingRequirement().then((r) => gateNeeded(null, r === "required here"));
  const wait = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), GATE_WAIT_MS));
  return Promise.race([ask, wait]).catch(() => false);
}

/* The range Play already shares with Trimio, or null. Shows nothing. */
export async function readAgeRange(): Promise<AgeRange | null> {
  if (!native) return null;
  try {
    const r = await native.check();
    return { ageLower: r.ageLower, ageUpper: r.ageUpper };
  } catch {
    return null;
  }
}

/* Play's own prompt, the only call that shows anything. Its answer is not
   needed: readAgeRange afterwards says whether a range was shared. */
export async function askPlayForAge(): Promise<void> {
  if (!native) return;
  try {
    await native.requestAccess();
  } catch {}
}

/* The layout routes on this. null until launch has decided. */
export const useAgeGate = create<{ gate: boolean | null; setGate: (gate: boolean) => void }>((set) => ({
  gate: null,
  setGate: (gate) => set({ gate }),
}));

/* Called on sign out: a declined answer ends with the session (Q3), and the
   gate is decided again. It returns rather than sets, so lib/auth-store.ts
   sets it in the same tick as the sign out and the sign in screen never
   flashes before the age screen. */
export async function ageGateAfterSignOut(): Promise<boolean> {
  await saveAgeAnswer(afterSignOut(await storedAgeAnswer()));
  return ageGateOnLaunch();
}
