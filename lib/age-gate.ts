/* THE AGE POLICY, decided by the owner on 2026-12-12 in two grilling rounds
   (docs/history.md: THE AGE POLICY, ROUND 1 ANSWERED, and the entries after).
   Pure decisions only, so jest runs them without a phone. Play and storage are
   in lib/age-signals.ts, the screen is app/age-check.tsx.

   Q1  Play's prompt only where Play says sharing is required.
   Q2  Before sign up or sign in, on first launch; existing users once, on their
       first launch after this update. Both are the same rule: nothing stored
       yet and required here.
   Q3  Declined, verification required or no answer: let them in, and ask again
       after the next sign out.
   Q4  Under 13: no account. Q6, already signed in: signed out on this phone,
       the account kept.
   Q5  13 to 15: one question, does a parent or guardian agree.
   Q7  Nothing of this leaves the phone: no server, no analytics.
   Q9  Play's default brackets (0 to 12, 13 to 15, 16 to 17, 18 and over), so
       an upper bound of 12 or 15 is exact. A custom bracket in Play Console
       would need this file read again. */

export type AgeAnswer = "allowed" | "parent_ok" | "declined" | "under13";
export type AgeRange = { ageLower: number | null; ageUpper: number | null };
export type AgeOutcome = "allowed" | "parent" | "under13" | "unknown";

export const AGE_ANSWERS: AgeAnswer[] = ["allowed", "parent_ok", "declined", "under13"];

/** What the app does with the range Play shares. No range at all is "unknown". */
export function outcomeFor(range: AgeRange | null): AgeOutcome {
  const lower = range?.ageLower ?? null;
  const upper = range?.ageUpper ?? null;
  if (lower === null && upper === null) return "unknown";
  if (upper !== null && upper <= 12) return "under13";
  if (upper !== null && upper <= 15) return "parent";
  return "allowed";
}

/** Must launch stop at the age screen? A blocked phone stays blocked until
    Play reports an older range; anything else answered is never asked again. */
export function gateNeeded(stored: AgeAnswer | null, requiredHere: boolean): boolean {
  if (stored === "under13") return true;
  if (stored) return false;
  return requiredHere;
}

/** Signing out ends a declined answer, so the next sign in asks again (Q3). */
export function afterSignOut(stored: AgeAnswer | null): AgeAnswer | null {
  return stored === "declined" ? null : stored;
}
