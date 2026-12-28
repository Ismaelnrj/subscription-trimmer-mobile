import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { track } from "./analytics";

/* A TAPPED REMINDER OPENS WHAT IT IS ABOUT (2026-12-28). Every reminder has
   carried its subscription since the first one, and nothing read it: a tap on
   "Netflix renews tomorrow" opened whatever screen was open last, at the one
   moment somebody wants the price, the date and the way to cancel. */

/** What a tap is about. Null for one that names nothing (the test reminder, one
 *  queued by an older version), which only opens the app, as before. */
export function targetOf(data: Record<string, unknown> | null | undefined): { kind: "subscription"; id: number } | { kind: "upgrade" } | null {
  if (data?.open === "upgrade") return { kind: "upgrade" };
  // Negative while the subscription still waits to be saved; the list knows it by that.
  const id = Number(data?.subscriptionId ?? NaN);
  return Number.isInteger(id) ? { kind: "subscription", id } : null;
}

/** `state` is what the launch knows: "wait" until it is settled, "open" on the
 *  app's own screens, "drop" when nobody is signed in, since the reminder
 *  belonged to the account that left. */
export function useReminderTap(state: "wait" | "open" | "drop"): void {
  const router = useRouter();
  const [tapped, setTapped] = useState<Notifications.NotificationResponse | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = Notifications.addNotificationResponseReceivedListener(setTapped);
    try {
      // The tap that started the app came before this listener.
      setTapped(Notifications.getLastNotificationResponse());
    } catch {
      // Runs above the error boundary: an answer it cannot read opens the app and no more.
    }
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!tapped || state === "wait") return;
    setTapped(null);
    // Kept by Android until cleared: the next launch would open it again.
    Notifications.clearLastNotificationResponse();
    const target = targetOf(tapped.notification?.request?.content?.data);
    if (state === "drop" || !target) return;
    track("reminder_opened", { kind: target.kind });
    // The routes stand here, so a notification can never name one (no-open-redirect.test.js).
    if (target.kind === "upgrade") router.push("/upgrade");
    else router.push({ pathname: "/subscription-details", params: { id: String(target.id) } });
  }, [tapped, state]);
}
