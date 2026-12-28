import { useEffect } from "react";
import { create } from "zustand";
import { queryClient } from "./query-client";

/* COMING BACK TO AN APP THAT NEVER CLOSED (2026-12-28).

   Android keeps Trimio in memory for hours or days, and React Query has no
   window focus on a phone, so nothing refetched when somebody came back. They
   tapped "Netflix renews tomorrow" and read "in 3 days", a charge that had gone
   through still said "due today", and free Premium that had ended, or a payment
   that had been confirmed meanwhile, showed only after the app was killed.

   So the return is the moment to look again, after a few minutes away or on
   another day. Shorter trips (a password manager, a code from an email) change
   nothing here, and a request on each of them would only cost battery. */
export const AWAY_MS = 5 * 60 * 1000;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const useDay = create<{ today: Date }>(() => ({ today: startOfDay(new Date()) }));

/** True when the calendar day has moved on since the last look. */
function noteDay(): boolean {
  const today = startOfDay(new Date());
  if (today.getTime() === useDay.getState().today.getTime()) return false;
  useDay.setState({ today });
  return true;
}

/** The start of the current local day. The same object until the day changes,
 *  so it can sit in a memo's dependencies. Every screen that says "in 3 days"
 *  calls it, used or not: that is what draws it again on another day. */
export function useToday(): Date {
  useEffect(() => { noteDay(); }, []);
  return useDay((s) => s.today);
}

type AppStateLike = { addEventListener: (type: "change", fn: (state: string) => void) => unknown };

/** Called once at launch from app/_layout.tsx. `onReturn` is what else needs a
 *  fresh answer; the open screens' own queries are refetched here. */
export function startResumeRefresh(appState: AppStateLike, onReturn: () => void): void {
  let leftAt: number | null = null;
  appState.addEventListener("change", (state) => {
    if (state === "background") leftAt = Date.now();
    if (state !== "active") return;
    const away = leftAt === null ? 0 : Date.now() - leftAt;
    leftAt = null;
    if (!noteDay() && away < AWAY_MS) return;
    onReturn();
    queryClient.refetchQueries({ type: "active", stale: true }).catch(() => {});
  });
}
