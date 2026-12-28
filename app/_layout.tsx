import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SecureStore from "expo-secure-store";
import * as Sentry from "@sentry/react-native";
import { useFonts } from "expo-font";
import { useEffect, useState, Component, ReactNode } from "react";
import { View, Text, TouchableOpacity, StyleSheet, AppState } from "react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../lib/query-client";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "../lib/auth-store";
import { useCurrencyStore } from "../lib/currency-store";
import { useThemeStore } from "../lib/theme-store";
import { prepareNotifications } from "../lib/notifications";
import { retryPendingPremiumSync, resumeStartedPurchase } from "../lib/iap";
import { initAnalytics, track } from "../lib/analytics";
import { canonicalCategory } from "../lib/category-label";
import { startOfflineCache } from "../lib/offline-cache";
import { startPendingSync } from "../lib/pending-subscriptions";
import { loadSetup, signUpWaiting } from "../lib/first-setup";
import { startResumeRefresh } from "../lib/app-resume";
import { useReminderTap } from "../lib/reminder-tap";
import apiClient from "../lib/api";
import { useTheme, useIsDark, STAGE, space, radius, LIGHT, type as typeScale } from "../lib/theme";
import { StatusBar } from "expo-status-bar";
import { useLanguageStore } from "../lib/language-store";
import { useTranslation } from "react-i18next";
import { AnimatedSplash, SPLASH_BACKGROUND_COLOR } from "../components/AnimatedSplash";
import { UpdateAvailableModal } from "../components/UpdateAvailableModal";
import { KeyboardSafe } from "../components/KeyboardSafe";
import { StageHeader } from "../components/ScreenStage";
import i18n from "../lib/i18n";
import { useAgeGate, ageGateOnLaunch } from "../lib/age-signals";

// Sentry DSNs are write-only ingest endpoints, not secrets — anyone with it
// can only submit error events, not read project data. Safe to ship in client code.
Sentry.init({
  dsn: "https://5b30942b14811df56225d1264a1841be@o4511377765367808.ingest.de.sentry.io/4511377795907664",
  debug: false,
});

initAnalytics();

/* Module level, so it is listening before the first query can succeed. The
   restore half runs inside restoreToken, once the user is known. */
startOfflineCache(() => useAuthStore.getState().user?.id ?? null);

/* Subscriptions added with no connection are sent from here once one is back:
   on any successful fetch, on returning to the app, and every 30 seconds while
   one is waiting. See lib/pending-subscriptions.ts. */
startPendingSync({
  getUserId: () => useAuthStore.getState().user?.id ?? null,
  post: async (payload) => (await apiClient.post("/trpc/subscriptions.create", payload)).data.result.data,
  onSynced: () => {
    queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
    queryClient.invalidateQueries({ queryKey: ["alerts"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  },
  // The same event an online add sends, flagged so the funnel can tell them apart.
  onSaved: (saved: any) =>
    track("subscription_added", { billing_cycle: saved?.billingCycle, category: canonicalCategory(saved?.category), queued: true }),
  appState: AppState,
});

startResumeRefresh(AppState, () => {
  useAuthStore.getState().refreshUser().catch(() => {});
  useCurrencyStore.getState().fetchRates();
});

/* The error boundary is the last thing standing when everything else has
   failed, so it must never throw itself. It cannot use useTranslation (it is a
   class component) and it cannot assume i18n survived whatever crashed, so it
   reads the instance directly inside a try and falls back to English. An
   untranslated fallback is a small cost; a boundary that throws while
   rendering the crash screen leaves a white screen and no Sentry event. */
function safeT(key: string, fallback: string): string {
  try {
    const s = i18n.t(key);
    return typeof s === "string" && s && s !== key ? s : fallback;
  } catch {
    return fallback;
  }
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: string }> {
  state = { hasError: false, error: "" };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }

  componentDidCatch(error: Error) {
    Sentry.captureException(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={errStyles.container}>
          <Text style={errStyles.title}>{safeT("common.somethingWentWrong", "Something went wrong")}</Text>
          <Text style={errStyles.message}>{this.state.error}</Text>
          <TouchableOpacity style={errStyles.button} onPress={() => this.setState({ hasError: false, error: "" })} accessibilityRole="button">
            <Text style={errStyles.buttonText}>{safeT("common.tryAgain", "Try again")}</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

const errStyles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: space.xl, backgroundColor: LIGHT.bg },
  title: { ...typeScale.title, color: LIGHT.text, marginBottom: space.m },
  message: { ...typeScale.caption, color: LIGHT.textSecondary, textAlign: "center", marginBottom: space.xl },
  button: { backgroundColor: LIGHT.action, minHeight: 48, justifyContent: "center", paddingHorizontal: space.xxl, borderRadius: radius.m },
  buttonText: { ...typeScale.bodyStrong, color: LIGHT.onAction },
});

SplashScreen.preventAutoHideAsync();

// Left as soon as somebody is signed in.
const AUTH_SCREENS = ["login", "register", "onboarding", "forgot-password"];

/* Somebody who answered the questions and closed the app before signing up
   has no account yet, so they come back to sign up, where their answers wait,
   and not to a form for people who have one. */
const signedOutHome = (onboardingDone: boolean) =>
  !onboardingDone ? "/onboarding" : signUpWaiting() ? "/register" : "/login";

export default function RootLayout() {
  const { isAuthenticated, isLoading, restoreToken } = useAuthStore();
  const { loadCurrency, fetchRates } = useCurrencyStore();
  const { loadMode } = useThemeStore();
  const { loadLanguage } = useLanguageStore();
  const router = useRouter();
  const segments = useSegments();
  // Subscribes to language changes, so headers repaint on the toggle
  // rather than waiting for a remount.
  const { t } = useTranslation();
  const c = useTheme();
  const isDark = useIsDark();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  // The age policy (lib/age-gate.ts): true sends launch to app/age-check.tsx.
  const ageGate = useAgeGate((s) => s.gate);
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);
  const [fontsLoaded] = useFonts({
    "Montserrat-Regular": require("../assets/fonts/Montserrat-Regular.ttf"),
    "Montserrat-Medium": require("../assets/fonts/Montserrat-Medium.ttf"),
    "Montserrat-SemiBold": require("../assets/fonts/Montserrat-SemiBold.ttf"),
    "Montserrat-Bold": require("../assets/fonts/Montserrat-Bold.ttf"),
    "Montserrat-ExtraBold": require("../assets/fonts/Montserrat-ExtraBold.ttf"),
  });

  useEffect(() => {
    const init = async () => {
      try {
        /* LANGUAGE FIRST, before restoreToken. restoreToken calls /auth/me, and
           the server stores that request's Accept-Language as users.language,
           which is what the scheduled emails are written in. Loaded after it,
           the header carried the DEVICE language, so somebody on an English
           phone who chose German in Settings was re-recorded as English on
           every launch and got English reminder and win-back emails.
           Its failure is swallowed so it can never stop the session restore
           below, which would leave the app on its splash. */
        await loadLanguage().catch(() => {});
        const [, , done] = await Promise.all([
          restoreToken(),
          loadCurrency(),
          SecureStore.getItemAsync("onboarding_done"),
          loadMode(),
          loadSetup(),
          // Capped at GATE_WAIT_MS; any failure lets the person in.
          ageGateOnLaunch().then((g) => useAgeGate.getState().setGate(g), () => useAgeGate.getState().setGate(false)),
        ]);
        fetchRates();
        setOnboardingDone(done === "true");
        /* Sets up, never asks: the question waits for the first subscription,
           see lib/reminder-primer.ts. */
        prepareNotifications().catch(() => {});
        if (useAuthStore.getState().isAuthenticated) {
          /* APPLY WHAT COMES BACK. This path exists for a purchase that was
             CHARGED on a previous run and never reached the account, so a
             verdict arriving here is the whole point: without applying it the
             user stays unpaid on screen until something unrelated happens to
             refetch them, which on a launch that opens straight to the
             dashboard may be a long time.
             Fire and forget, and every failure swallowed, exactly as before: a
             launch must not be delayed or broken by this, and the RevenueCat
             webhook remains the other way in.
             The id is re-read at APPLY time rather than captured above,
             because this resolves after an await and the session can change
             underneath it. A mismatch means it is not ours to write. */
          const { openId } = useAuthStore.getState().user ?? {};
          retryPendingPremiumSync()
            .then((sync) => sync ?? resumeStartedPurchase(openId))
            .then((sync) => {
              if (!sync || sync.status !== "verified") return;
              const current = useAuthStore.getState().user;
              if (!current || current.id !== sync.user.id) return;
              useAuthStore.getState().setUser(sync.user as any);
            })
            .catch(() => {});
        }
      } catch {
        setOnboardingDone(false);
      } finally {
        // A failed launch above must not leave the splash waiting on the gate.
        if (useAgeGate.getState().gate === null) useAgeGate.getState().setGate(false);
        /* THE RETENTION EVENT, and the only one this app has. Nothing else
           fires on a plain launch, so without it acquisition and conversion are
           measurable and coming BACK is not, which for a renewal reminder app
           is the half that matters.
           IN `finally` ON PURPOSE: the app opened whether or not the restore
           above threw, and a failed restore is exactly the session worth
           seeing.
           AFTER the awaits rather than at the top of the effect, because
           `restoreToken` is what calls `identifyUser`, so firing earlier would
           attribute a returning user's launch to an anonymous device id.
           IT COUNTS COLD STARTS, not resumes: this effect runs once per JS
           context, and a warm resume from the background does not remount. That
           is the honest definition, and it is the one to remember before
           reading these numbers as "opens". */
        track("app_opened", { authenticated: useAuthStore.getState().isAuthenticated });
      }
    };
    init();
  }, []);

  // Hide the native (OS-level, icon-only) splash as soon as this tree has
  // mounted, rather than waiting on auth/data restoration — that network
  // call can take much longer than a splash screen should, especially on a
  // cold backend start. AnimatedSplash (rendered below) takes over
  // immediately underneath and owns its own "hold until ready" behavior, so
  // the user sees the fully-branded illustration for the actual wait
  // instead of the bare OS icon.
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    if (isLoading || onboardingDone === null || ageGate === null) return;

    /* The age screen comes before everything, signed in or not (Q2), and is
       left as soon as it has decided. */
    if (ageGate) {
      if (segments[0] !== "age-check") router.replace("/age-check");
      return;
    }
    if (segments[0] === "age-check") {
      router.replace(isAuthenticated ? "/(tabs)" : signedOutHome(onboardingDone));
      return;
    }

    const inAuthGroup = AUTH_SCREENS.includes(segments[0]);

    if (!isAuthenticated) {
      if (!inAuthGroup) {
        router.replace(signedOutHome(onboardingDone));
      }
    } else {
      if (inAuthGroup) router.replace("/(tabs)");
    }
  }, [isAuthenticated, isLoading, onboardingDone, segments, ageGate]);

  const here = segments[0] as string | undefined;
  const settled = !isLoading && onboardingDone !== null && ageGate === false && !!here && here !== "age-check";
  useReminderTap(!settled ? "wait" : !isAuthenticated ? "drop" : AUTH_SCREENS.includes(here!) ? "wait" : "open");

  /* The status bar takes the colour of whatever sits under it. Nothing set it
     before 2026-11-26, so Android drew the colour baked into the native build:
     a cream strip over the grey sign in screen on the owner's phone, and over
     every dark screen in dark mode. Since 2026-11-28 every screen but two opens
     on the navy stage, the same in both themes: sign in and sign up
     (components/AuthHeader.tsx), the tabs and every inner screen's title bar
     (components/ScreenStage.tsx). So the bar takes the stage's top edge and
     light icons, except on onboarding, forgot password and the age check, which show the page
     ground, and the launch screen, which brings its own. React Native sets this
     from JavaScript, so it reaches every build with an update. */
  // An unknown route (+not-found) and the instant before the first redirect
  // show the ground too.
  const onStage = !!segments[0] && !["onboarding", "forgot-password", "age-check", "+not-found"].includes(segments[0] as string);
  const statusBar = (
    <StatusBar
      style={showAnimatedSplash || (!isDark && !onStage) ? "dark" : "light"}
    />
  );
  // What the status bar's own background used to be, now painted by SystemBarFrame.
  const statusBarColor = showAnimatedSplash ? SPLASH_BACKGROUND_COLOR : onStage ? STAGE.top : c.bg;

  return (
    <SafeAreaProvider>
    {statusBar}
    <SystemBarFrame topColor={statusBarColor} groundColor={c.bg}>
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{
          headerShown: false,
          // Every inner screen's title bar is the navy stage, compact.
          header: (props) => <StageHeader {...props} />,
          contentStyle: { backgroundColor: c.bg },
        }}>
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="age-check" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="notification-preferences" options={{ headerShown: true, title: t("screenTitles.notificationPreferences") }} />
          <Stack.Screen name="account-settings" options={{ headerShown: true, title: t("screenTitles.accountSettings") }} />
          <Stack.Screen name="help-support" options={{ headerShown: true, title: t("screenTitles.helpSupport") }} />
          <Stack.Screen name="upgrade" options={{ headerShown: true, title: t("screenTitles.upgrade") }} />
          <Stack.Screen name="tip-jar" options={{ headerShown: true, title: t("screenTitles.tipJar") }} />
          <Stack.Screen name="refer-a-friend" options={{ headerShown: true, title: t("screenTitles.referAFriend") }} />
          <Stack.Screen name="verify-email" options={{ headerShown: true, title: t("screenTitles.verifyEmail") }} />
          <Stack.Screen name="insights" options={{ headerShown: true, title: t("screenTitles.insights") }} />
          <Stack.Screen name="cancelled" options={{ headerShown: true, title: t("screenTitles.cancelled") }} />
          <Stack.Screen name="terms-of-service" options={{ headerShown: true, title: t("screenTitles.termsOfService") }} />
          <Stack.Screen name="privacy-policy" options={{ headerShown: true, title: t("screenTitles.privacyPolicy") }} />
          <Stack.Screen name="alerts" options={{ headerShown: true, title: t("screenTitles.alerts") }} />
          <Stack.Screen name="notifications" options={{ headerShown: true, title: t("screenTitles.notifications") }} />
          <Stack.Screen name="cancel-guide" options={{ headerShown: true, title: t("screenTitles.cancelGuide") }} />
          {/* Its own stage carries the name and the price: subscription-details.tsx. */}
          <Stack.Screen name="subscription-details" options={{ title: t("screenTitles.subscriptionDetails") }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        {showAnimatedSplash ? (
          <AnimatedSplash
            ready={!isLoading && onboardingDone !== null && ageGate !== null && fontsLoaded}
            onFinish={() => setShowAnimatedSplash(false)}
          />
        ) : null}
        <UpdateAvailableModal ready={!showAnimatedSplash} />
      </QueryClientProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
    </SystemBarFrame>
    </SafeAreaProvider>
  );
}

/* EDGE TO EDGE, SDK 58. Android now always draws the app under the status bar
   and the navigation bar, and the status bar no longer takes a background
   colour. Only one screen read safe area insets, because before this every
   screen was laid out below an opaque bar. So the frame puts the old layout
   back: the app is padded by the system bars, a strip behind the status bar
   takes the colour the bar used to have (the stage's navy, the page ground,
   the launch screen's own), and a nested SafeAreaProvider reports zero insets
   to everything inside, so the four screens with a native header and the tab
   bar do not pad a second time. */
function SystemBarFrame({ topColor, groundColor, children }: { topColor: string; groundColor: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: groundColor, paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }}>
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: insets.top, backgroundColor: topColor }} />
      <KeyboardSafe>
        <SafeAreaProvider>{children}</SafeAreaProvider>
      </KeyboardSafe>
    </View>
  );
}
