import * as Notifications from "expo-notifications";
import { getUpcomingOccurrences, livePlanned } from "./recurrence";
import { CURRENCIES, formatMoney } from "./currencies";
import { registerForPushNotificationsAsync } from "./notifications";
import { REMINDER_CHANNEL_ID } from "./reminder-channel";
import { parseLocalDate } from "./utils";
import i18n from "./i18n";

/* The reminder is the product. "Know before you pay" is a promise kept by this
   file and almost nowhere else, so every string in it used to being hardcoded
   English was the single largest localisation gap in the app: 589 translated
   keys, a German store listing, German legal documents, a German landing page,
   and then the one message that actually reaches a German user arrived in
   English.

   Formatting is language-aware too, not just the words. German writes a decimal
   COMMA and puts the currency symbol after the amount, and this project already
   refuses a decimal point in German copy elsewhere (tools/make-cut.py rejects
   renders containing one), so "€10.00" in a German notification would have
   broken a rule the video pipeline enforces on captions. */
function lang(): "de" | "en" {
  try {
    return i18n.language?.startsWith("de") ? "de" : "en";
  } catch {
    return "en";
  }
}

/* A ROW IS NAMED IN ITS OWN CURRENCY, the rule every screen already follows
   through useFmt. The amount here is the row's raw price, never converted, so
   labelling it with the APP's symbol named a charge nobody will see: a 9.99 USD
   Spotify row reminded a euro user that "9,99 €" was about to be debited. The
   app's symbol is the fallback only for a row that carries no currency, which
   is the one case where it is the best reading available. */
function formatAmount(price: unknown, rowCurrency: unknown, fallbackSymbol: string): string | null {
  const n = Number(price);
  // No notification is better than one that says "NaN will be charged".
  if (!Number.isFinite(n)) return null;
  const own = CURRENCIES.find(c => c.code === String(rowCurrency ?? "").toUpperCase());
  const symbol = own ? own.symbol : fallbackSymbol;
  const d = own?.code === "JPY" ? 0 : 2;
  return formatMoney(n, symbol, d, lang());
}

function formatDate(d: Date): string {
  return d.toLocaleDateString(lang() === "de" ? "de-DE" : "en-US");
}

export async function requestNotificationPermission() {
  await registerForPushNotificationsAsync();
}

/* Scheduled notifications outlive the session that created them.

   Nothing cancelled them on sign-out, and the only cancel in this file runs at
   the START of scheduling a fresh list. So signing out and leaving the app on
   the login screen left account A's subscription NAMES AND AMOUNTS queued to
   appear on the lock screen hours later, on a device that may not be theirs any
   more. That is the same class as the query cache leak: data belonging to a
   session that has ended.

   The generation counter closes the race the cancel alone cannot. Scheduling is
   async and loops with an await per notification, so a scheduler that started
   before logout can still be running after it and re-add everything it was
   supposed to lose. Each run captures the generation it began in and stops the
   moment that number moves.

   A CHECK AT THE TOP OF THE LOOP IS NOT ENOUGH, which is the thing that is easy
   to get wrong here and was wrong until 2026-09-18. The dangerous moment is not
   between subscriptions, it is INSIDE the await: if the sign-out lands while an
   enqueue is in flight, that enqueue completes afterwards and the OS keeps the
   notification. The check had already passed, so nothing stops it, and the same
   iteration then went on to enqueue the trial reminder with no check at all.
   Every enqueue therefore re-checks AFTER it resolves and cancels the
   identifier it was just given if the session moved underneath it. A pre-call
   check governs whether to start; only a post-call check governs what exists. */
let sessionGeneration = 0;

/* Both cancelling and scheduling take the next generation, so a newer run
   invalidates an older one exactly the way a sign-out does. Two overlapping
   runs used to share a number and neither could stop the other, while the newer
   one's opening cancelAll wiped what the older one had already queued and the
   older one kept adding to the queue the newer one owned. That is how a
   preference change to "off" could be refilled by an enabled run that was
   already in flight. */
function nextGeneration(): number {
  sessionGeneration += 1;
  return sessionGeneration;
}

/* Runs are serialised against each other. The generation alone stops an older
   run from WRITING, but two runs interleaving their opening cancelAll with the
   other's enqueues is still worth ruling out rather than reasoning about. */
let runChain: Promise<void> = Promise.resolve();

export async function cancelAllReminders(): Promise<void> {
  const cancelledAt = nextGeneration();
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (err) {
    // Never block a sign-out on the OS notification queue.
    console.warn("[Notifications] Could not cancel reminders:", err);
  }
  /* Deliberately NOT awaited into the caller. An in-flight run may be parked
     inside an OS call that never returns, and a sign-out cannot wait on that.
     Its enqueues clean up after themselves; this is the sweep for the case
     where one registered a notification and then threw, so there is no
     identifier to cancel individually.

     Guarded by the generation because an unguarded sweep is worse than no
     sweep: by the time the old run settles somebody may have signed in again,
     and this would wipe the new account's reminders instead. */
  runChain
    .then(() => {
      if (sessionGeneration !== cancelledAt) return;
      return Notifications.cancelAllScheduledNotificationsAsync();
    })
    .catch(() => {});
}

/** What the notification preferences screen actually controls.
 *
 *  This used to take only subscriptions and a symbol, and always scheduled 7,
 *  3 and 1 day reminders. It never read pushEnabled, renewalAlerts or
 *  renewalAlertDays, so the three switches on that screen changed a database
 *  row and nothing else: turning renewal alerts off left every reminder queued,
 *  and the next dashboard refetch scheduled them all again.
 *
 *  Undefined means "not loaded yet", which is deliberately treated as ON. The
 *  alternative is silently dropping somebody's reminders because a preferences
 *  query was slow, and a missing reminder is the one failure this product
 *  cannot afford. */
export type ReminderPrefs = {
  pushEnabled?: boolean;
  renewalAlerts?: boolean;
  renewalAlertDays?: number;
};

const LEAD_TIME_KEYS: Record<number, string> = {
  1: "notifications.reminders.tomorrow",
  3: "notifications.reminders.in3",
  7: "notifications.reminders.in7",
};

/** Enqueue one notification, session-aware on both sides of the await.
 *
 *  Returns null if the session moved while the OS was working, in which case
 *  the notification it just created is cancelled again by its identifier. The
 *  caller uses that answer to stop rather than carrying on to the next enqueue,
 *  which is the half the trial reminder was missing. Otherwise returns the
 *  identifier, which the free Premium reminder keeps so it can be withdrawn
 *  when the account stops being on free Premium. */
async function enqueue(
  /* Derived from the function rather than naming the exported type, so it
     cannot drift if expo-notifications renames it at an SDK bump. */
  request: Parameters<typeof Notifications.scheduleNotificationAsync>[0],
  generation: number
): Promise<string | null> {
  if (sessionGeneration !== generation) return null;
  const id = await Notifications.scheduleNotificationAsync(request);
  if (sessionGeneration !== generation) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Best effort. The sweep in cancelAllReminders is the other half.
    }
    return null;
  }
  return id;
}

/* FREE PREMIUM ENDING, the reverse trial's reminder (the owner's yes,
   2026-11-07). Every new account gets 14 days of Premium with no card, and
   nothing is charged when it ends, so this is not a warning about money: it
   says when the free days stop, two days ahead at 09:00 (the day before when
   that has passed, nothing when both have). A referral bonus ends the same way
   and gets the same reminder, which is true of it too.

   THE END DATE IS HELD HERE, set by the auth store whenever the user changes,
   rather than passed by the three callers of scheduleRenewalReminders. Every
   run starts by cancelling the whole queue, so a caller that forgot to pass
   it would silently remove the reminder; this way none of them can.

   WITHDRAWN AS SOON AS IT STOPS BEING TRUE. Buying a plan during the trial
   turns freePremiumUntil to null, and a reminder saying "your free Premium
   ends" must not then reach somebody who is paying, so the setter cancels it
   by identifier at once instead of waiting for the next run. */
let freePremiumEnd: string | null = null;
let freePremiumNotificationId: string | null = null;
const FREE_PREMIUM_LEAD_DAYS = 2;

export function setFreePremiumEnd(end: string | null): void {
  if (end === freePremiumEnd) return;
  freePremiumEnd = end;
  const id = freePremiumNotificationId;
  freePremiumNotificationId = null;
  if (id) Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

/* LATER CYCLES ARE QUEUED TOO, not only the stored next payment. A reminder is
   only rescheduled when the app runs, so with one occurrence queued somebody
   who stopped opening the app got this month's warning and then nothing for
   every renewal after it: the one moment the product exists for. The next few
   payments within the horizon are queued now, from the same projection the
   calendar draws (so never a phantom before the stored date), capped per row
   so a weekly subscription cannot crowd out the rest. Android allows an app a
   few hundred pending alarms; 4 per row stays far below that. */
const REMINDER_HORIZON_DAYS = 62;
const REMINDERS_PER_SUBSCRIPTION = 4;

function renewalsToRemind(sub: any, now: Date): Date[] {
  return getUpcomingOccurrences([sub], now, REMINDER_HORIZON_DAYS)
    .slice(0, REMINDERS_PER_SUBSCRIPTION)
    .map((o) => o.date);
}

/* The chosen lead time, or the day before when that has already passed. A
   renewal added on Saturday that bills on Monday, with a three day lead, used
   to get no warning at all. It now gets one at 09:00 on Sunday. Nothing fires
   immediately, because every run cancels and requeues the whole list: an
   immediate fallback would repeat on every refetch. If the day before has
   passed too, there is no warning rather than a late one. */
function reminderFor(billing: Date, leadDays: number, now: Date): { at: Date; daysBefore: number } | null {
  for (const daysBefore of leadDays > 1 ? [leadDays, 1] : [leadDays]) {
    const at = new Date(billing);
    at.setDate(at.getDate() - daysBefore);
    at.setHours(9, 0, 0, 0);
    if (at > now) return { at, daysBefore };
  }
  return null;
}

export function scheduleRenewalReminders(
  subscriptions: any[],
  currencySymbol: string,
  prefs: ReminderPrefs = {}
): Promise<void> {
  /* Taken SYNCHRONOUSLY, before waiting for a turn in the chain, so an older
     run is invalidated the moment a newer one is requested rather than whenever
     it happens to start. */
  const myGeneration = nextGeneration();
  const run = runChain.then(() => performSchedule(subscriptions, currencySymbol, prefs, myGeneration));
  runChain = run.catch(() => {});
  return run;
}

async function performSchedule(
  subscriptions: any[],
  currencySymbol: string,
  prefs: ReminderPrefs,
  myGeneration: number
) {
  // A cancel, or a newer run, may have arrived while this one waited its turn.
  if (sessionGeneration !== myGeneration) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (sessionGeneration !== myGeneration) return;

    // Push off means nothing at all, not even trial reminders. The cancel above
    // has already cleared the queue, so returning here IS the disable.
    if (prefs.pushEnabled === false) return;

    const now = new Date();
    const scheduled: string[] = [];

    /* ONE reminder at the chosen lead time, not three at fixed ones. The screen
       offers 1, 3 or 7 days as a single choice, so scheduling all three ignored
       the answer and told somebody who asked for one warning that they would
       get three. Falls back to 3, which is the same default the backend uses
       for renewal_alert_days. */
    const leadDays = LEAD_TIME_KEYS[prefs.renewalAlertDays as number] ? (prefs.renewalAlertDays as number) : 3;
    const renewalRemindersOn = prefs.renewalAlerts !== false;

    /* Paused rows carry no planned charge, so they must not carry a reminder
       either. subscriptions.list returns them because the management screen
       needs them; every consumer of planned activity has to filter. Before
       this, pausing a subscription stopped the server's reminder EMAIL and
       left the phone's local notification queued, so the same row was paused
       in one place and live in the other. */
    for (const sub of livePlanned(subscriptions)) {
      /* Bail the moment the session changes under us. This loop awaits once per
         notification, so a run that began before a sign-out can still be going
         after it and would re-queue everything cancelAllReminders just cleared,
         with the old account's names in it. */
      if (sessionGeneration !== myGeneration) return;
      if (!sub.nextBillingDate) continue;

      const amount = formatAmount(sub.price, sub.currency, currencySymbol);

      for (const billing of renewalsToRemind(sub, now)) {
        if (!renewalRemindersOn) break;
        const reminder = reminderFor(billing, leadDays, now);
        if (!reminder) continue;
        const when = i18n.t(LEAD_TIME_KEYS[reminder.daysBefore]);
        const live = await enqueue(
          {
            content: {
              title: i18n.t("notifications.reminders.renewTitle", { name: sub.name, when }),
              /* The body carries the amount, so with an unparseable price there
                 is nothing useful to say and the title already says what renews
                 and when. Dropping the body beats printing NaN at somebody. */
              body: amount
                ? i18n.t("notifications.reminders.renewBody", { amount, date: formatDate(billing) })
                : undefined,
              data: { subscriptionId: sub.id },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.at, channelId: REMINDER_CHANNEL_ID },
          },
          myGeneration
        );
        // The session moved while that was in flight. Stop the whole run: the
        // trial reminder below belongs to the same account.
        if (!live) return;
        scheduled.push(`${sub.name} (${reminder.daysBefore}d)`);
      }

      // Trial end reminder
      if (sub.trialEndDate) {
        const trialEnd = parseLocalDate(String(sub.trialEndDate).slice(0, 10));
        const trialReminder = new Date(trialEnd);
        trialReminder.setDate(trialReminder.getDate() - 1);
        trialReminder.setHours(9, 0, 0, 0);
        if (trialReminder > now) {
          const live = await enqueue(
            {
              content: {
                title: i18n.t("notifications.reminders.trialTitle", { name: sub.name }),
                body: amount
                  ? i18n.t("notifications.reminders.trialBody", { amount })
                  : undefined,
                data: { subscriptionId: sub.id },
              },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: trialReminder, channelId: REMINDER_CHANNEL_ID },
            },
            myGeneration
          );
          if (!live) return;
        }
      }
    }

    /* Under the push switch like everything else here (the return above),
       and deliberately not under renewalAlerts: it is about this app's own
       Premium, not about a renewal. */
    const freeEnd = freePremiumEnd;
    if (freeEnd) {
      const reminder = reminderFor(parseLocalDate(freeEnd.slice(0, 10)), FREE_PREMIUM_LEAD_DAYS, now);
      if (reminder) {
        const id = await enqueue(
          {
            content: {
              title: i18n.t("notifications.reminders.freePremiumTitle", { count: reminder.daysBefore }),
              body: i18n.t("notifications.reminders.freePremiumBody"),
              // Read by lib/reminder-tap.ts, like subscriptionId above.
              data: { open: "upgrade" },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.at, channelId: REMINDER_CHANNEL_ID },
          },
          myGeneration
        );
        if (!id) return;
        // The account left free Premium while this was in flight.
        if (freePremiumEnd !== freeEnd) {
          Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
        } else {
          freePremiumNotificationId = id;
        }
      }
    }

    if (scheduled.length > 0) {
      console.log(`[Notifications] Scheduled ${scheduled.length} renewal reminders.`);
    }
  } catch (err) {
    console.warn("[Notifications] Could not schedule reminders:", err);
  }
}
