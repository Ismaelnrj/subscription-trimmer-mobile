import { create } from "zustand";
import * as Localization from "expo-localization";
import apiClient from "./api";
import { queryClient } from "./query-client";
import { CURRENCIES, formatMoney } from "./currencies";
import { useCurrencyStore } from "./currency-store";
import { addPending, flushPending, getStorage, type CreatePayload } from "./pending-subscriptions";

/* THE FOUR QUESTIONS, AND WHAT BECOMES OF THE ANSWERS (the owner, 2026-12-28:
   "create more questions than it does now, and depending on their answer will
   be X or Y"). app/onboarding.tsx asks; this file decides the order, keeps the
   answers and hands them to the account.

   They are given BEFORE there is an account, so they wait on this phone and
   are applied by the dashboard once its list has really loaded. An account
   that already has subscriptions keeps its own list and currency untouched:
   somebody who reinstalled, answered and then signed in must not get their
   Netflix twice, and the sign in answer does not say whether an account is new.

   The rows go through lib/pending-subscriptions.ts, which already survives a
   lost connection and can never save one twice: each carries its clientRef
   from the moment the person confirms it. */

export type Reason = "trial" | "total" | "cancel";
export type Step = "reason" | "services" | "trial" | "which" | "warning";

export type Setup = {
  reason: Reason | null;
  /** Null when nothing was listed: the account then keeps its own currency. */
  currency: string | null;
  leadDays: number | null;
  /** The service whose cancellation guide opens first. */
  cancelFirst: string | null;
  rows: CreatePayload[];
  /** Set once the rows were handed over; only the preferences may still wait. */
  userId?: number;
};

const STORAGE_KEY = "trimio.firstSetup";

/** Four questions whatever the answer. Somebody charged by a trial is asked
 *  about trials first; somebody here to cancel says which one instead, when
 *  there is more than one to choose from. */
export function stepsFor(reason: Reason | null, cancellable: number): Step[] {
  if (reason === "trial") return ["reason", "trial", "services", "warning"];
  if (reason === "cancel" && cancellable > 1) return ["reason", "services", "which", "warning"];
  return ["reason", "services", "trial", "warning"];
}

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The calendar day `days` from today, as the API takes it. */
export function dayFromToday(days: number, today = new Date()): string {
  return ymd(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
}

/** The next time a monthly charge on this day of the month falls due, today
 *  included. The 31st of a shorter month is its last day. Null for a day no
 *  month has. */
export function nextMonthlyDate(day: number, today = new Date()): string | null {
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  const inMonth = (offset: number) => {
    const last = new Date(today.getFullYear(), today.getMonth() + offset + 1, 0).getDate();
    return new Date(today.getFullYear(), today.getMonth() + offset, Math.min(day, last));
  };
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const next = inMonth(0) >= start ? inMonth(0) : inMonth(1);
  return ymd(next);
}

/** The phone's currency when Trimio supports it. A guess the person sees and
 *  can change beside the prices, and better than everybody starting in USD. */
export function phoneCurrency(): string {
  try {
    const locale = Localization.getLocales()[0];
    if (CURRENCIES.some((c) => c.code === locale?.currencyCode)) return locale!.currencyCode!;
    if (locale?.languageCode === "de") return "EUR";
  } catch {
    // The default below.
  }
  return "USD";
}

/** What the offer after sign up says (app/upgrade.tsx). Never stored: it is
 *  shown once, right after the answers were applied. `ended` is the same offer
 *  on the day free Premium has run out. */
export type Welcome = { reason: Reason | null; yearly: string | null; ended?: boolean };

export function welcomeFor(setup: Setup, language: string): Welcome {
  const total = setup.rows.reduce((sum, r) => sum + (r.trialEndDate ? 0 : r.price * 12), 0);
  const symbol = CURRENCIES.find((c) => c.code === setup.currency)?.symbol;
  return { reason: setup.reason, yearly: total > 0 && symbol ? formatMoney(total, symbol, 0, language) : null };
}

export const useSetup = create<{ setup: Setup | null; welcome: Welcome | null }>(() => ({ setup: null, welcome: null }));

export async function saveSetup(setup: Setup): Promise<void> {
  useSetup.setState({ setup });
  await getStorage()?.setItem(STORAGE_KEY, JSON.stringify(setup)).catch(() => {});
}

export async function clearSetup(): Promise<void> {
  useSetup.setState({ setup: null });
  await getStorage()?.removeItem(STORAGE_KEY).catch(() => {});
}

/** At launch: the answers of somebody who closed the app before signing up. */
export async function loadSetup(): Promise<void> {
  try {
    const saved = JSON.parse((await getStorage()?.getItem(STORAGE_KEY)) ?? "null");
    if (saved && typeof saved === "object" && Array.isArray(saved.rows)) useSetup.setState({ setup: saved });
  } catch {
    // Unreadable: the account simply starts empty, as it did before.
  }
}

/** True while the answers of somebody without an account are waiting for one. */
export function signUpWaiting(): boolean {
  const { setup } = useSetup.getState();
  return !!setup && setup.userId === undefined;
}

/** Somebody who changes one of these in Settings has answered again, so an
 *  answer still waiting for a connection must not come back and undo it. */
export async function forgetAnswer(key: "currency" | "leadDays"): Promise<void> {
  const setup = useSetup.getState().setup;
  if (setup?.userId !== undefined) await saveSetup({ ...setup, [key]: null });
}

let running = false;

/** Called with the account's own list in hand. Returns the answers the one
 *  time they are applied, so the caller can open what they asked for. */
export async function applySetup(userId: number, listIsEmpty: boolean): Promise<Setup | null> {
  const setup = useSetup.getState().setup;
  if (!setup || running) return null;
  const first = setup.userId === undefined;
  if (first ? !listIsEmpty : setup.userId !== userId) {
    await clearSetup();
    return null;
  }
  running = true;
  try {
    if (first) {
      const currency = CURRENCIES.find((c) => c.code === setup.currency);
      if (currency) useCurrencyStore.getState().setCurrency(currency);
      for (const row of setup.rows) addPending(userId, row);
      await saveSetup({ ...setup, rows: [], userId });
      flushPending().catch(() => 0);
    }
    /* Not awaited: the offer must not wait for it. Kept on the phone until the
       server has it, so a lost connection does not reset the warning to three
       days; the next launch tries again. */
    sendPreferences(setup).then(clearSetup, () => {});
    return first ? setup : null;
  } finally {
    running = false;
  }
}

async function sendPreferences({ currency: code, leadDays }: Setup): Promise<void> {
  const currency = CURRENCIES.find((c) => c.code === code);
  if (leadDays !== null) {
    await apiClient.post("/trpc/notifications.updatePreferences", { renewalAlertDays: leadDays });
    queryClient.invalidateQueries({ queryKey: ["notifications", "preferences"] });
  }
  if (currency) {
    await apiClient.post("/trpc/settings.update", { currency: currency.code, currencySymbol: currency.symbol });
    queryClient.invalidateQueries({ queryKey: ["settings"] });
  }
}
