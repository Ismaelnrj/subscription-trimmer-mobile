import { create } from "zustand";
import { freePremiumUntil } from "./premium-status";
import * as SecureStore from "expo-secure-store";
import { identifyUser, resetAnalytics } from "./analytics";
import { resetQueryCache } from "./query-client";
import { forgetOfflineCache, restoreOfflineCache } from "./offline-cache";
import { forgetPending, loadPending } from "./pending-subscriptions";
import { useCurrencyStore } from "./currency-store";
import { isTransientFailure } from "./session-errors";

/* The last user /auth/me returned, kept so a launch without a reachable server
   can still open the app signed in. See restoreToken. */
const CACHED_USER_KEY = "auth_user";

// How long the splash waits for the server before the last known user opens the app.
const SLOW_SERVER_MS = 2500;

async function readCachedUser(): Promise<User | null> {
  try {
    const user = JSON.parse((await SecureStore.getItemAsync(CACHED_USER_KEY)) ?? "null");
    return user && typeof user === "object" ? user : null;
  } catch {
    return null;
  }
}

interface User {
  id: number;
  openId: string;
  email: string | null;
  name: string | null;
  role: "user" | "admin";
  isPaid: boolean;
  /** Sent since 2026-11-07; absent from an older server. See lib/premium-status.ts. */
  hasPaidPlan?: boolean;
  bonusPremiumUntil?: string | null;
  paidAt: string | null;
  isVerified: boolean;
  hasPassword: boolean;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null, restoring?: boolean) => void;
  setLoading: (loading: boolean) => void;
  logout: () => Promise<void>;
  restoreToken: () => Promise<void>;
  /** Asks the server for this account again, when somebody returns to the app. */
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user, restoring = false) => {
    /* Switching to a DIFFERENT user wipes the cache before anything renders.
       Logging out and back in as somebody else is the obvious route, but the
       401 refresh path can also swap the session without a logout in between,
       and every query key in this app is global: nothing carries a user id, so
       account B reads account A's data from exactly the keys it expects to own.
       Comparing ids rather than clearing unconditionally keeps the ordinary
       case (a profile refresh for the same person) from throwing away a warm
       cache on every launch. */
    /* Compare IDENTITY, treating signed-out as an identity of its own.

       This used to read `user && previous && previous.id !== user.id`, which
       skips the null transitions entirely: A to null clears nothing because
       `user` is null, and null to B clears nothing because `previous` is null.
       An expired session goes A -> null -> B through exactly that path, since
       clearSessionAndSignOut calls setUser(null) and login calls setUser(B), so
       account B could read account A's subscriptions out of the global query
       keys before its own fetch returned.

       The old comment argued for comparing ids rather than clearing
       unconditionally, to keep a profile refresh from throwing away a warm
       cache. That reasoning was right and is preserved: same id still means no
       reset. It just has to count null as a value rather than as a reason to
       skip the check. */
    const previousId = get().user?.id ?? null;
    const nextId = user?.id ?? null;
    if (previousId !== nextId) {
      /* Leaving an identity takes its saved offline copy with it. Arriving from
         signed out (every launch) does not: that is exactly when the copy is
         about to be restored, and it is stamped with the id it belongs to. */
      if (previousId !== null) {
        forgetOfflineCache();
        // Subscriptions waiting to be saved belong to the account that typed them.
        forgetPending();
        // So does the currency: the next account starts from its own.
        useCurrencyStore.getState().clearCurrencyChoice();
      }
      /* Not when a launch restores its own session (2026-12-30): everything asked
         so far used that same session, and clearing under a screen already open
         left it waiting for a list that never came. A sign in still clears. */
      if (!(restoring && previousId === null)) resetQueryCache();
      // Reminders belong to the session that scheduled them, so an identity
      // change has to clear the OS queue as well as the in-memory cache.
      import("./notification-scheduler")
        .then((m) => m.cancelAllReminders())
        .catch(() => {});
    }
    if (user) identifyUser(user.id);
    // Best effort either way: a failed write only costs the offline launch.
    if (user) {
      SecureStore.setItemAsync(CACHED_USER_KEY, JSON.stringify(user)).catch(() => {});
    } else {
      SecureStore.deleteItemAsync(CACHED_USER_KEY).catch(() => {});
    }
    set({
      user,
      isAuthenticated: !!user,
    });
    /* The free Premium reminder reads its date from the scheduler, which every
       scheduling run consults; see setFreePremiumEnd. Null on sign out, on a
       purchase and once it has ended, which also withdraws a queued one. */
    const freeEnd = freePremiumUntil(user);
    import("./notification-scheduler")
      .then((m) => m.setFreePremiumEnd(freeEnd))
      .catch(() => {});
  },

  setLoading: (isLoading) => {
    set({ isLoading });
  },

  logout: async () => {
    /* Telling the server is best effort and capped. Signing out is a local act:
       somebody who taps Log out is logged out whether or not the network
       agrees, and this used to await a call that, through the old unbounded
       retry loop, could never finish while offline.

       The local teardown also sits OUTSIDE the try. It used to be inside one,
       so anything that threw before it, the dynamic import included, jumped to
       the catch and left the person still signed in with a logged error. */
    try {
      const apiClient = (await import("./api")).default;
      // Names this device's session, so the server ends only this one and the
      // account stays signed in on the person's other devices.
      const tell = (refreshToken: string | null) =>
        Promise.race([
          apiClient.post("/auth/logout", refreshToken ? { refreshToken } : {}).catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      const sent = await SecureStore.getItemAsync("refresh_token").catch(() => null);
      await tell(sent);
      /* After an hour idle the access token has expired: the 401 handler then
         rotates the session and retries with the token read above, which by
         then names nothing, so the new session stayed live for 90 days (the
         2026-11-28 audit). If the stored token moved, end that one too. */
      const rotated = await SecureStore.getItemAsync("refresh_token").catch(() => null);
      if (sent && rotated && rotated !== sent) await tell(rotated);
    } catch (error) {
      console.error("Server logout failed, signing out locally anyway:", error);
    }
    await SecureStore.deleteItemAsync("auth_token").catch(() => {});
    await SecureStore.deleteItemAsync("refresh_token").catch(() => {});
    await SecureStore.deleteItemAsync(CACHED_USER_KEY).catch(() => {});
    await forgetOfflineCache();
    await forgetPending();
    await useCurrencyStore.getState().clearCurrencyChoice();
    resetAnalytics();
    /* Cancel the OS notification queue too. Nothing did, so account A's
       subscription names and amounts stayed scheduled to appear on the lock
       screen after sign-out. cancelAllReminders also bumps a generation
       counter, which stops a scheduler that was already running from re-adding
       them once this finishes. */
    await (await import("./notification-scheduler")).cancelAllReminders();
    // After the token is gone, so nothing in flight can write to the cache
    // with the old credentials still attached.
    await resetQueryCache();
    /* The age policy (lib/age-gate.ts): a declined answer ends with the
       session, and the age screen is decided before the sign in screen can
       show. Capped at GATE_WAIT_MS; a failure lets the person in. */
    const age = await import("./age-signals").catch(() => null);
    const ageGate = age ? await age.ageGateAfterSignOut().catch(() => false) : false;
    age?.useAgeGate.getState().setGate(ageGate);
    set({
      user: null,
      isAuthenticated: false,
    });
  },

  restoreToken: async () => {
    // Through setUser, not a bare set(), so restoring a session runs the same
    // identity check and analytics identify as every other path.
    const openWith = async (user: User) => {
      get().setUser(user, true);
      /* Before the splash lifts, so the first screen paints from the saved copy
         while its own fetch is still in flight. */
      if (user?.id != null) {
        await restoreOfflineCache(user.id);
        // After the copy, so waiting entries land on top of the saved list.
        await loadPending(user.id);
      }
    };
    let lastUser: User | null = null;
    try {
      const token = await SecureStore.getItemAsync("auth_token");
      if (token) {
        const apiClient = (await import("./api")).default;
        const answer: Promise<User> = apiClient.get("/auth/me").then((res) => res.data);
        answer.catch(() => {});
        lastUser = await readCachedUser();
        const opened = lastUser;
        /* A SERVER THAT ONLY HANGS DOES NOT HOLD THE LAUNCH (2026-12-27). The
           call has 20 seconds and two retries, so a dead connection kept the
           splash up for about a minute. The last known user opens the app
           after a moment, as it does offline, and the answer is applied when
           it comes, unless the session or its user changed in between. */
        let timer: ReturnType<typeof setTimeout> | undefined;
        const slow = opened !== null && await Promise.race([
          answer.then(() => false, () => false),
          new Promise<boolean>((resolve) => { timer = setTimeout(() => resolve(true), SLOW_SERVER_MS); }),
        ]);
        clearTimeout(timer);
        if (slow && opened) {
          await openWith(opened);
          applyWhenAnswered(answer, opened);
          return;
        }
        await openWith(await answer);
      }
    } catch (error) {
      /* Only a server that REFUSED the session ends it. This used to delete
         both tokens on any error at all, so launching offline, or during the
         minute a Railway deploy restarts the server, signed the person out.
         On a transient failure the tokens stay, and the last known user opens
         the app; screens then show their own offline errors, and the next
         launch with a connection refreshes the user properly. Without a usable
         copy it falls through to the login screen, tokens intact, so signing in
         again simply replaces them. */
      if (isTransientFailure(error)) {
        if (lastUser) await openWith(lastUser).catch(() => {});
      } else {
        await SecureStore.deleteItemAsync("auth_token").catch(() => {});
        await SecureStore.deleteItemAsync("refresh_token").catch(() => {});
        await SecureStore.deleteItemAsync(CACHED_USER_KEY).catch(() => {});
        await forgetOfflineCache();
        await forgetPending();
        set({ user: null, isAuthenticated: false });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  refreshUser: async () => {
    const { user } = get();
    if (!user) return;
    const apiClient = (await import("./api")).default;
    await applyWhenAnswered(apiClient.get("/auth/me").then((res) => res.data), user);
  },
}));

/* For an answer that comes while the app is already open. Only applied if the
   session still holds the very user it was asked for: a purchase confirmed
   meanwhile has written a newer one, and this must not undo it. */
function applyWhenAnswered(answer: Promise<User>, asked: User): Promise<void> {
  const current = () => useAuthStore.getState();
  return answer
    .then((user) => { if (current().user === asked) current().setUser(user); })
    // lib/api.ts signs out on a refused token; this is the deleted account.
    .catch((error) => { if (current().user === asked && !isTransientFailure(error)) return current().logout(); })
    .catch(() => {});
}
