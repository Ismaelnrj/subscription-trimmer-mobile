import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Animated, Easing } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useFocusEffect } from "expo-router";
import { useState, useEffect, useRef, useCallback } from "react";
import * as SecureStore from "expo-secure-store";
import apiClient from "../../lib/api";
import { fetchSubscriptionList } from "../../lib/subscription-list";
import { useToday } from "../../lib/app-resume";
import { livePlanned } from "../../lib/recurrence";
import { daysUntil, parseApiDate } from "../../lib/utils";
import { useDateFormat, dayMonthPattern } from "../../lib/date-locale";
import { useCurrencyStore, useFmt, useMixedTotalInBase, isMixedCurrency } from "../../lib/currency-store";
import { useAuthStore } from "../../lib/auth-store";
import { freePremiumUntil, freePremiumEnded, hasPaidPlan } from "../../lib/premium-status";
import { FirstRunCard } from "../../components/FirstRunCard";
import { scheduleRenewalReminders } from "../../lib/notification-scheduler";
import { useTheme, AppColors, space, radius, type as typeScale, tabular } from "../../lib/theme";
import { HeaderAdd } from "../../components/GlobalFab";
import { DashboardSkeleton } from "../../components/DashboardSkeleton";
import { ScreenStage } from "../../components/ScreenStage";
import { FillBar, Rise } from "../../components/Motion";
import { LogoImage } from "../../components/LogoImage";
import { buildTips, DEFAULT_SINGLE_SUB_THRESHOLD } from "../insights";
import { useCycleLabel } from "../../lib/cycle-label";
import { applySetup, useSetup, welcomeFor } from "../../lib/first-setup";
import { useTranslation } from "react-i18next";
import { OfflineNotice } from "../../components/OfflineNotice";
import { PendingNotice } from "../../components/PendingNotice";
import { PriceRiseCard } from "../../components/PriceRiseCard";
import { track } from "../../lib/analytics";

const RECO_BANNER_DISMISSED_UNTIL_KEY = "reco_banner_dismissed_until";
const INVITE_BANNER_DISMISSED_UNTIL_KEY = "invite_banner_dismissed_until";
/* THE FIRST THREE, 2026-11-12. One subscription on a money dashboard is a
   total that means nothing yet, and the first session is where people stop:
   20 of the first 30 accounts never added one. A goal with a visible end
   (three) and the next step on it is the cheapest nudge there is. Ink, not
   mint: progress is "chosen", and mint is kept for money kept. Dismissed for
   good, since somebody who really pays for two things should not be nagged. */
const FIRST_GOAL = 3;
const FIRST_GOAL_DISMISSED_KEY = "first_goal_dismissed";
const ENDED_SEEN_KEY = "free_premium_ended_seen";

export default function DashboardScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [recoBannerDismissed, setRecoBannerDismissed] = useState(true);
  const [inviteBannerDismissed, setInviteBannerDismissed] = useState(true);
  const [goalDismissed, setGoalDismissed] = useState(true);
  const { currency, baseCurrencyCode, rates } = useCurrencyStore();
  const fmtC = useFmt();
  const c = useTheme();
  const fmtD = useDateFormat();
  const styles = makeStyles(c);
  const { t, i18n } = useTranslation();
  useToday();

  const cycleLabel = useCycleLabel();
  /* isLoadingError, not isError: a refetch that fails (offline, or the server
     restarting) keeps the data it already had, the saved offline copy included,
     and that data should stay on screen rather than be replaced by an error. */
  const { data: summary, isLoading: summaryLoading, isLoadingError: summaryError, refetch: refetchSummary } = useQuery({
    queryKey: ["analytics", "summary"],
    queryFn: async () => (await apiClient.get("/trpc/analytics.summary")).data.result.data,
  });

  /* The scheduler needs these, so the dashboard fetches them. They used not to
     be passed at all, which meant every switch on the notification preferences
     screen wrote a database row and changed nothing on the device.

     Same cache key the preferences screen uses, so this is usually a cache read
     rather than a second request. */
  const { data: notifPrefs } = useQuery({
    queryKey: ["notifications", "preferences"],
    queryFn: async () => (await apiClient.get("/trpc/notifications.getPreferences")).data.result.data,
  });

  const { data: subscriptions = [], isLoading: subsLoading, isLoadingError: subsError, isRefetchError: subsStale, isSuccess: subsLoaded, isFetching: subsFetching, refetch: refetchSubs } = useQuery({
    queryKey: ["subscriptions", "list"],
    queryFn: fetchSubscriptionList,
    /* `notifPrefs ?? {}` was the bug here, and it is the SAME one
       lib/language-store.ts already carries a long comment about. The
       scheduler reads an absent preference as ON, with a three day lead,
       which is the right default FOR THE SCHEDULER (dropping reminders
       because a query was slow is the failure this product cannot afford)
       and the wrong one for a caller: the two queries race, so on any cold
       start where preferences lose, this re-enabled reminders somebody had
       explicitly turned off and silently replaced a seven day choice with
       three.

       Not loaded means DO NOTHING. Nothing is lost by skipping: the effect
       below fires the moment preferences arrive and schedules with the real
       values. language-store.ts fixed exactly this and the fix was never
       applied to this caller. */
    onSuccess: (data: any[]) => {
      if (!notifPrefs) return;
      scheduleRenewalReminders(data, currency.symbol, notifPrefs);
    },
  });

  /* Reschedule when the preferences themselves change, not only when the
     subscription list refetches. Without this, turning renewal alerts off left
     the existing queue in place until something unrelated happened to refetch
     subscriptions. An EMPTY list still counts once it has loaded: the "free
     Premium ends" reminder needs no subscription, and a new account whose list
     answered before its preferences used to get none. */
  useEffect(() => {
    if (!notifPrefs || (!subsLoaded && !subscriptions.length)) return;
    scheduleRenewalReminders(subscriptions as any[], currency.symbol, notifPrefs);
  }, [notifPrefs?.pushEnabled, notifPrefs?.renewalAlerts, notifPrefs?.renewalAlertDays]);

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await apiClient.get("/trpc/settings.get")).data.result.data,
  });

  // A phone with no currency of its own takes the account's (see
  // applyAccountCurrency): a reinstall or a new phone no longer saves rows in USD.
  useEffect(() => {
    useCurrencyStore.getState().applyAccountCurrency(settings?.currency);
  }, [settings?.currency]);

  const { data: alerts = [], refetch: refetchAlerts } = useQuery({
    queryKey: ["alerts", "list"],
    queryFn: async () => (await apiClient.get("/trpc/alerts.list")).data.result.data,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchSubs(), refetchAlerts()]).catch(() => {});
    setRefreshing(false);
  };

  const { user } = useAuthStore();
  const mixedTotalInBase = useMixedTotalInBase();
  const isPremium = user?.isPaid ?? false;

  /* THE ANSWERS GIVEN BEFORE THE ACCOUNT EXISTED (lib/first-setup.ts) are
     applied here, the first screen that knows whether the account is empty.
     Then the offer opens over the dashboard, so Android's back button is
     "continue" too, and somebody who came to cancel gets their guide next. */
  const setup = useSetup((s) => s.setup);
  const settingUp = !!setup && setup.userId === undefined && !subsError;
  const guideNext = useRef<string | null>(null);
  const openGuide = (name: string) => router.push({ pathname: "/cancel-guide", params: { name } });
  useEffect(() => {
    if (!setup || !user || !subsLoaded || subsFetching) return;
    applySetup(user.id, subscriptions.length === 0).then((done) => {
      if (!done) return;
      if (hasPaidPlan(user)) {
        if (done.cancelFirst) openGuide(done.cancelFirst);
        return;
      }
      guideNext.current = done.cancelFirst;
      useSetup.setState({ welcome: welcomeFor(done, i18n.language) });
      router.push("/upgrade");
    });
  }, [setup, user?.id, subsLoaded, subsFetching]);
  useFocusEffect(useCallback(() => {
    const name = guideNext.current;
    guideNext.current = null;
    if (name) openGuide(name);
  }, []));

  /* THE DAY FREE PREMIUM ENDS IS SAID, ONCE (2026-12-28). It used to end in
     silence: the row above the list vanished, and the next thing somebody met
     was a lock. This is the moment they know what they would be paying for, so
     the plans open over the dashboard, with the way on for free always in view.
     Only for somebody with a list, and only while they are looking at it: a
     tapped reminder that opens something else goes first. */
  const ended = subsLoaded && subscriptions.length > 0 && !setup ? freePremiumEnded(user) : null;
  // Beside the stored one, or a phone that cannot store it would never get past the plans.
  const endedSaid = useRef<string | null>(null);
  useFocusEffect(useCallback(() => {
    if (!ended) return;
    let here = true;
    SecureStore.getItemAsync(ENDED_SEEN_KEY).then((seen) => {
      if (!here || seen === ended || endedSaid.current === ended) return;
      endedSaid.current = ended;
      SecureStore.setItemAsync(ENDED_SEEN_KEY, ended).catch(() => {});
      useSetup.setState({ welcome: { reason: null, yearly: null, ended: true } });
      router.push("/upgrade");
    }).catch(() => {});
    return () => { here = false; };
  }, [ended]));

  const isLoading = summaryLoading || subsLoading || settingUp;
  const isError = summaryError || subsError;

  const budgetGoal = settings?.budgetGoal;
  /* `summary.monthlyTotal` ADDS RAW NUMBERS ACROSS CURRENCIES, so a 10 EUR row
     and a 10 USD row arrive here as 20, and fmtC then converts that 20 as
     though it were already base currency. Load examples used to seed USD rows
     for every user, so this was the default first run for anyone outside the
     US. monthlyByCurrency carries the parts; this converts each once into the
     base currency, which is what every consumer below already assumes:
     fmtC converts base to display, and budgetGoal is a bare number with no
     currency column, so the percentage and the remaining amount are
     base-currency comparisons too. The old field is the fallback, so an older
     server keeps the previous behaviour rather than rendering nothing. */
  const monthlyTotal = mixedTotalInBase(summary?.monthlyByCurrency, summary?.monthlyTotal ?? 0);

  /* fmtC adds the `~` when the BASE differs from the display currency, which
     is the right rule for a total whose parts were all priced in the base. It
     is not enough here: a US reader with one euro row has base and display
     both USD, so fmtC sees no difference and prints an exact-looking figure
     for a number that moved through an exchange rate. Marking it whenever any
     PART was priced in something else is the honest test, and it is the
     difference between a figure that will appear on a statement and one that
     will not. */
  const totalIsEstimate = isMixedCurrency(summary?.monthlyByCurrency, currency.code);
  const fmtTotal = (n: number) => {
    const text = fmtC(n);
    return totalIsEstimate && !text.startsWith("~") ? `~${text}` : text;
  };
  const budgetRaw = budgetGoal ? (monthlyTotal / budgetGoal) * 100 : 0;
  const budgetPct = Math.min(budgetRaw, 100);
  /* The colour and the words change at the same points, the ones Account
     settings promises ("a warning ... when you reach 80% of this limit"). */
  const budgetColor = budgetRaw >= 80 ? c.danger : c.success;
  const budgetStatus = budgetRaw >= 100 ? t("dashboard.overBudget") : budgetRaw >= 80 ? t("dashboard.gettingClose") : t("dashboard.onTrack");

  const activeSubIds = new Set((subscriptions as any[]).map((s) => s.id));
  const activeAlertCount = (alerts as any[]).filter(
    (a) => !a.subscriptionId || activeSubIds.has(a.subscriptionId)
  ).length;

  /* Derived from the corrected monthly figure rather than read from the
     server's `yearlyTotal`, which is the mixed-currency monthlyTotal * 12 and
     therefore wrong in exactly the same way, twelve times over. */
  const yearlyTotal = monthlyTotal * 12;
  const yearlyAnim = useRef(new Animated.Value(yearlyTotal)).current;
  const [displayYearly, setDisplayYearly] = useState(yearlyTotal);
  const prevSubsCount = useRef<number | null>(null);

  useEffect(() => {
    const id = yearlyAnim.addListener(({ value }) => setDisplayYearly(value));
    return () => yearlyAnim.removeListener(id);
  }, [yearlyAnim]);

  useEffect(() => {
    if (prevSubsCount.current === null) {
      prevSubsCount.current = subscriptions.length;
      yearlyAnim.setValue(yearlyTotal);
      setDisplayYearly(yearlyTotal);
      return;
    }
    const subscriptionAdded = subscriptions.length > prevSubsCount.current;
    prevSubsCount.current = subscriptions.length;
    if (subscriptionAdded) {
      Animated.timing(yearlyAnim, {
        toValue: yearlyTotal,
        duration: 1200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      yearlyAnim.setValue(yearlyTotal);
      setDisplayYearly(yearlyTotal);
    }
  }, [yearlyTotal, subscriptions.length]);

  /* Paused rows carry no planned charge, so they raise no trial warning and
     are not your next payment. This matches the SERVER exactly: alerts.list
     filters `is_active = TRUE` before it generates a trial_alert, so without
     this the phone warned about a trial the backend had already decided was
     not live. */
  const planned = livePlanned(subscriptions as any[]);

  const trialsSoon = planned.filter((s) => {
    if (!s.trialEndDate) return false;
    const days = daysUntil(s.trialEndDate);
    return days != null && days >= 0 && days <= 14;
  }).sort((a, b) =>
    new Date(a.trialEndDate).getTime() - new Date(b.trialEndDate).getTime()
  );

  useEffect(() => {
    (async () => {
      const dismissedUntil = await SecureStore.getItemAsync(RECO_BANNER_DISMISSED_UNTIL_KEY);
      setRecoBannerDismissed(!!dismissedUntil && new Date(dismissedUntil) > new Date());
    })();
  }, []);

  useEffect(() => {
    SecureStore.getItemAsync(FIRST_GOAL_DISMISSED_KEY)
      .then((v) => setGoalDismissed(v === "true"))
      .catch(() => setGoalDismissed(false));
  }, []);

  useEffect(() => {
    (async () => {
      const dismissedUntil = await SecureStore.getItemAsync(INVITE_BANNER_DISMISSED_UNTIL_KEY);
      setInviteBannerDismissed(!!dismissedUntil && new Date(dismissedUntil) > new Date());
    })();
  }, []);

  const singleSubThreshold = isPremium ? (settings?.alertThreshold ?? DEFAULT_SINGLE_SUB_THRESHOLD) : DEFAULT_SINGLE_SUB_THRESHOLD;
  const allRecoTips = subscriptions.length >= 2
    ? buildTips(subscriptions as any, fmtC, t, singleSubThreshold, { baseCurrencyCode, rates })
    : [];
  const recoTips = isPremium ? allRecoTips : allRecoTips.slice(0, 2);
  const showRecoBanner = !recoBannerDismissed && recoTips.length > 0;

  const dismissRecoBanner = async () => {
    setRecoBannerDismissed(true);
    const dismissedUntil = new Date(Date.now() + 7 * 86400000).toISOString();
    await SecureStore.setItemAsync(RECO_BANNER_DISMISSED_UNTIL_KEY, dismissedUntil);
  };

  // Only once someone has real use of the app to point back to, not on a
  // near-empty list where the invite would feel premature.
  const showInviteBanner = !inviteBannerDismissed && subscriptions.length >= 2;

  const dismissInviteBanner = async () => {
    setInviteBannerDismissed(true);
    const dismissedUntil = new Date(Date.now() + 14 * 86400000).toISOString();
    await SecureStore.setItemAsync(INVITE_BANNER_DISMISSED_UNTIL_KEY, dismissedUntil);
  };

  const showGoal = !goalDismissed && subscriptions.length >= 1 && subscriptions.length < FIRST_GOAL;
  const dismissGoal = () => {
    setGoalDismissed(true);
    SecureStore.setItemAsync(FIRST_GOAL_DISMISSED_KEY, "true").catch(() => {});
  };

  const handleInviteBannerPress = () => {
    track("referral_invite_tapped", { source: "dashboard_banner" });
    router.push("/refer-a-friend");
  };

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? t("dashboard.goodMorning") : greetingHour < 18 ? t("dashboard.goodAfternoon") : t("dashboard.goodEvening");
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const greetingLine = `${greeting}${firstName ? `, ${firstName}` : ""}`;

  /* The next charges in date order. Paused rows are already out (`planned`),
     and a row whose date cannot be read is left out rather than shown with a
     wrong one. parseApiDate, never new Date(): the day must not move west of
     UTC (see lib/utils.ts). */
  const upcoming = planned
    .map((sub) => ({ sub, date: parseApiDate(sub.nextBillingDate), days: daysUntil(sub.nextBillingDate) }))
    .filter((x): x is { sub: any; date: Date; days: number } => x.date != null && x.days != null)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 4);
  const dueText = (days: number) =>
    days <= 0 ? t("dashboard.dueToday") : days === 1 ? t("dashboard.dueTomorrow") : t("dashboard.dueInDays", { count: days });
  const dayMonth = dayMonthPattern(i18n.language);

  /* While free Premium runs (the reverse trial, a referral bonus), one quiet
     row says until when, leading to the plans. Only inside its last 30 days,
     so a referral balance of months does not sit there all season. */
  const freeUntil = freePremiumUntil(user);
  const freeDays = freeUntil ? daysUntil(freeUntil) : null;
  const freePremiumRow: MoreRow | null =
    freeUntil && freeDays != null && freeDays <= 30
      ? {
          key: "freePremium",
          icon: "crown-outline",
          title: t("dashboard.freePremiumUntil", { date: fmtD(parseApiDate(freeUntil)!, "PP") }),
          meta: freeDays <= 0 ? t("dashboard.freePremiumEndsToday") : t("dashboard.freePremiumDaysLeft", { count: freeDays }),
          onPress: () => router.push("/upgrade"),
        }
      : null;
  const moreRows: MoreRow[] = [
    ...(freePremiumRow ? [freePremiumRow] : []),
    ...(activeAlertCount > 0
      ? [{ key: "alerts", icon: "bell-outline", title: t("dashboard.alertsCount", { count: activeAlertCount }), tone: c.danger, onPress: () => router.push("/alerts") }]
      : []),
    ...(showRecoBanner
      ? [{ key: "tips", icon: "lightbulb-on-outline", title: t("dashboard.waysToSave", { count: recoTips.length }), onPress: () => router.push("/insights"), onDismiss: dismissRecoBanner }]
      : []),
    ...(!isPremium
      ? [{ key: "budget", icon: "target", title: t("dashboard.budgetUpsell"), tag: t("upgrade.premium"), onPress: () => router.push("/upgrade") }]
      /* DURING FREE PREMIUM THE SAME ROW LEADS TO THE SETTING ITSELF. A reverse
         trial only sells what somebody actually tries, and the budget was the
         one Premium feature nothing pointed a trial user at: the row above is
         for the free tier, and the budget bar only draws once a goal exists.
         Not shown to paying users, who chose not to set one. Waits for the
         settings query, so it does not flash before a saved goal arrives. */
      : freeUntil && settings && settings.budgetGoal == null
        ? [{ key: "budget", icon: "target", title: t("dashboard.budgetUpsell"), onPress: () => router.push("/account-settings") }]
        : []),
    ...(showInviteBanner
      ? [{ key: "invite", icon: "account-plus-outline", title: t("dashboard.inviteBannerCta"), meta: t("dashboard.inviteBannerText"), onPress: handleInviteBannerPress, onDismiss: dismissInviteBanner }]
      : []),
  ];


  if (isLoading) {
    return (
      <View style={styles.container}>
        <ScreenStage lead={greetingLine} action={<HeaderAdd />} />
        <DashboardSkeleton />
      </View>
    );
  }

  const isFirstRun = subscriptions.length === 0;
  const verifyBanner = user && !user.isVerified ? (
    <TouchableOpacity style={styles.verifyBanner} onPress={() => router.push("/verify-email")} accessibilityRole="button">
      <MaterialCommunityIcons name="email-alert" size={20} color={c.text} />
      <Text style={styles.verifyBannerText}>{t("dashboard.verifyEmail")}</Text>
      <Text style={styles.verifyBannerLink}>{t("dashboard.verifyLink")}</Text>
      <MaterialCommunityIcons name="chevron-right" size={18} color={c.textSecondary} />
    </TouchableOpacity>
  ) : null;

  if (isError) {
    return (
      <View style={styles.container}>
        <ScreenStage lead={greetingLine} action={<HeaderAdd />} />
        <View style={styles.loadingContainer}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color={c.border} style={{ marginBottom: space.m }} />
          <Text style={styles.emptyStateText}>{t("dashboard.couldntLoad")}</Text>
          <TouchableOpacity style={[styles.actionButton, { marginTop: space.l, paddingHorizontal: space.xl }]} onPress={onRefresh} accessibilityRole="button">
            <Text style={styles.actionButtonText}>{t("dashboard.tryAgain")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}
    >
      {/* THE MONEY LEADS, on the stage. Redone 2026-11-07: the total used to
          be the fourth card down, under a Premium upsell and behind a
          monthly/yearly toggle, so the one number this app exists for was the
          least visible thing on its first screen. Both figures show at once
          and nothing sits above them; since 2026-11-28 they sit on the navy
          stage. A first run has no total yet, so the stage only greets. */}
      <ScreenStage
        lead={greetingLine}
        label={isFirstRun ? undefined : t("dashboard.thisMonth")}
        figure={isFirstRun ? undefined : fmtTotal(monthlyTotal)}
        meta={isFirstRun ? undefined : t("dashboard.yearAndActive", { amount: fmtTotal(displayYearly), count: summary?.activeSubscriptions ?? 0 })}
        action={<HeaderAdd />}
      />
      {/* Under the stage, once: rises into place while the figure counts
          (components/Motion.tsx). */}
      <Rise index={2} style={styles.scrollContent}>
        {subsStale && <OfflineNotice />}
        <PendingNotice />

        {/* NOTHING ADDED YET: one focused card instead of a dashboard of zeros,
            an upsell and a warning. See components/FirstRunCard.tsx for the
            measurement behind it. The ordinary dashboard returns with the
            first subscription. */}
        {isFirstRun && <FirstRunCard verifyBanner={verifyBanner} />}
        {/* FREE PREMIUM IS SAID ON THE FIRST RUN TOO. The store listing and the
            site promise 14 days of Premium, and the quiet card that says it
            only exists once a subscription is added, so somebody who installed
            for that promise met no sign of it on the screen they land on. */}
        {isFirstRun && freePremiumRow && (
          <View style={[styles.card, styles.cardAfter]}>
            <QuietRow r={freePremiumRow} divider={false} styles={styles} c={c} dismissLabel={t("common.a11yDismiss")} />
          </View>
        )}

        {!isFirstRun && (<>
        {/* Trials first, right under the summary: a charge that is coming beats
            a price that might need correcting. The amount and the deadline carry
            the weight, side by side. */}
        {trialsSoon.length > 0 && (
          <View style={styles.trials}>
            <Text style={[styles.sectionTitle, styles.sectionFirst]} accessibilityRole="header">{t("dashboard.trialsEndingSoon")}</Text>
            <View style={styles.card}>
              {trialsSoon.map((sub: any, i: number) => {
                // trialsSoon already filtered these to a readable date in range.
                const days = daysUntil(sub.trialEndDate) ?? 0;
                return (
                  <TouchableOpacity key={sub.id} style={[styles.row, i > 0 && styles.rowDivider]} onPress={() => router.push(`/subscription-details?id=${sub.id}`)} accessibilityRole="button">
                    <LogoImage name={sub.name} category={sub.category} size={36} />
                    <View style={styles.rowText}>
                      <Text style={styles.rowTitle} numberOfLines={1}>{sub.name}</Text>
                      <View style={styles.trialFacts}>
                        <Text style={styles.trialAmount}>
                          {t("dashboard.amountPerCycle", { amount: fmtC(sub.price, sub.currency), cycle: cycleLabel(sub.billingCycle) })}
                        </Text>
                        <Text style={[styles.trialDeadline, days <= 3 && styles.trialClose]}>
                          {days === 0 ? t("dashboard.today") : t("dashboard.daysLeft", { count: days })}
                        </Text>
                      </View>
                      <Text style={styles.rowMeta}>{t("dashboard.chargedOnExpiry")}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* The budget sits under the stage, on the ground: its colours (on
            track, close, over) were measured against the theme, not the navy. */}
        {isPremium && budgetGoal != null && (
          <View style={[styles.card, styles.budget]}>
            <View style={styles.progressTrack}>
              <FillBar pct={budgetPct} style={[styles.progressFill, { backgroundColor: budgetColor }]} />
            </View>
            <View style={styles.budgetFooter}>
              <Text style={[styles.budgetStatus, { color: budgetColor }]}>{budgetStatus}</Text>
              <Text style={styles.budgetRemaining}>
                {budgetRaw >= 100
                  ? t("dashboard.overLimit", { amount: fmtTotal(monthlyTotal - budgetGoal) })
                  : t("dashboard.remainingOf", { amount: fmtTotal(budgetGoal - monthlyTotal), goal: fmtC(budgetGoal) })}
              </Text>
            </View>
          </View>
        )}

        {/* A tracked price that differs from the service's checked public price:
            a suggestion, so it stays under the trials.
            components/PriceRiseCard.tsx and lib/price-watch.ts. */}
        <PriceRiseCard subscriptions={subscriptions as any} />

        {showGoal && (
          <View style={[styles.card, styles.goal]}>
            <View style={styles.goalHead}>
              <Text style={styles.goalTitle}>
                {t("dashboard.goalProgress", { count: subscriptions.length, total: FIRST_GOAL })}
              </Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={t("common.a11yDismiss")} onPress={dismissGoal} style={styles.dismiss}>
                <MaterialCommunityIcons name="close" size={18} color={c.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.goalSegments} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {Array.from({ length: FIRST_GOAL }, (_, i) => (
                <View key={i} style={[styles.goalSegment, { backgroundColor: i < subscriptions.length ? c.text : c.border }]} />
              ))}
            </View>
            <Text style={styles.goalBody}>{t("dashboard.goalBody")}</Text>
            <TouchableOpacity
              style={styles.goalButton}
              accessibilityRole="button"
              onPress={() => {
                track("first_run_action", { action: "another" });
                router.push({ pathname: "/(tabs)/subscriptions", params: { from: "fab" } });
              }}
            >
              <MaterialCommunityIcons name="plus" size={18} color={c.text} />
              <Text style={styles.goalButtonText}>{t("dashboard.goalAdd")}</Text>
            </TouchableOpacity>
          </View>
        )}

        {verifyBanner}

        {/* The next charges in date order, in the calendar timeline's row: logo,
            name, when, and the amount in the row's own currency on the right. */}
        <Text style={styles.sectionTitle} accessibilityRole="header">{t("dashboard.upcoming")}</Text>
        <View style={styles.card}>
          {upcoming.length === 0 && (
            <View style={styles.row}>
              <Text style={styles.rowMeta}>{t("dashboard.noUpcomingPayments")}</Text>
            </View>
          )}
          {upcoming.map(({ sub, date, days }, i) => (
            <TouchableOpacity key={sub.id} style={[styles.row, i > 0 && styles.rowDivider]} onPress={() => router.push(`/subscription-details?id=${sub.id}`)} accessibilityRole="button">
              <LogoImage name={sub.name} category={sub.category} size={36} />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle} numberOfLines={1}>{sub.name}</Text>
                <Text style={styles.rowMeta}>{dueText(days)}, {fmtD(date, dayMonth)}</Text>
              </View>
              <Text style={styles.rowAmount}>{fmtC(sub.price, sub.currency)}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={[styles.row, styles.rowDivider]} onPress={() => router.push("/(tabs)/subscriptions")} accessibilityRole="button">
            <Text style={styles.rowLink}>{t("dashboard.viewAllSubscriptions")}</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color={c.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Everything that is a suggestion rather than a fact, together and
            quiet, after the facts. These were five differently coloured
            banners and an amber upsell card stacked above the total. */}
        {moreRows.length > 0 && (
          <View style={[styles.card, styles.cardAfter]}>
            {moreRows.map((r, i) => (
              <QuietRow key={r.key} r={r} divider={i > 0} styles={styles} c={c} dismissLabel={t("common.a11yDismiss")} />
            ))}
          </View>
        )}
        </>)}
      </Rise>
    </ScrollView>
  );
}

/* One quiet row of the dashboard's suggestions card. A component rather than a
   render function, so the handlers it carries are props of a child and plainly
   not called while rendering. */
type MoreRow = {
  key: string;
  icon: string;
  title: string;
  meta?: string;
  tag?: string;
  tone?: string;
  onPress: () => void;
  onDismiss?: () => void;
};

function QuietRow({ r, divider, styles, c, dismissLabel }: {
  r: MoreRow; divider: boolean; styles: ReturnType<typeof makeStyles>; c: AppColors; dismissLabel: string;
}) {
  return (
    <TouchableOpacity style={[styles.row, divider && styles.rowDivider]} onPress={r.onPress} activeOpacity={0.7} accessibilityRole="button">
      <MaterialCommunityIcons name={r.icon as any} size={22} color={r.tone ?? c.textSecondary} />
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, r.tone ? { color: r.tone } : null]}>{r.title}</Text>
        {r.meta ? <Text style={styles.rowMeta}>{r.meta}</Text> : null}
      </View>
      {r.tag ? (
        <View style={styles.tag}>
          <Text style={styles.tagText}>{r.tag}</Text>
        </View>
      ) : null}
      {r.onDismiss ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={dismissLabel}
          onPress={(e) => { e.stopPropagation(); r.onDismiss?.(); }}
          style={styles.dismiss}
        >
          <MaterialCommunityIcons name="close" size={18} color={c.textMuted} />
        </TouchableOpacity>
      ) : (
        <MaterialCommunityIcons name="chevron-right" size={20} color={c.textMuted} />
      )}
    </TouchableOpacity>
  );
}

/* Every number below comes from the scale in lib/theme.ts. */
function makeStyles(c: AppColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    scrollContent: { paddingHorizontal: space.l, paddingTop: space.xl, paddingBottom: space.xxl },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: space.xxxl },

    budget: { paddingVertical: space.l, marginBottom: space.l },
    progressTrack: { height: 6, borderRadius: radius.pill, backgroundColor: c.border, overflow: "hidden" },
    progressFill: { height: 6, borderRadius: radius.pill },
    budgetFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: space.s },
    budgetStatus: { ...typeScale.label },
    budgetRemaining: { ...typeScale.caption, ...tabular, color: c.textSecondary },

    sectionTitle: { ...typeScale.heading, color: c.text, marginTop: space.xl, marginBottom: space.s },
    sectionFirst: { marginTop: 0 },
    card: {
      backgroundColor: c.card, borderRadius: radius.m, borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.cardBorder, paddingHorizontal: space.l,
    },
    cardAfter: { marginTop: space.xl },
    row: { flexDirection: "row", alignItems: "center", minHeight: 64, paddingVertical: space.m, gap: space.m },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
    rowText: { flex: 1 },
    rowTitle: { ...typeScale.bodyStrong, color: c.text },
    rowMeta: { ...typeScale.caption, color: c.textSecondary, marginTop: space.xxs },
    rowAmount: { ...typeScale.bodyStrong, ...tabular, color: c.text },
    trials: { marginBottom: space.l },
    trialFacts: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: space.m, marginTop: space.xxs },
    trialAmount: { ...typeScale.heading, ...tabular, color: c.text },
    trialDeadline: { ...typeScale.heading, color: c.text },
    // Coral once it is close, plain before: nine days left is not an alarm.
    trialClose: { color: c.danger, backgroundColor: c.dangerLight, borderRadius: radius.pill, overflow: "hidden", paddingHorizontal: space.m, paddingVertical: space.xxs },
    rowLink: { ...typeScale.bodyStrong, color: c.text, flex: 1 },
    // 48 to press; the negative margin keeps the row the height it was.
    dismiss: { width: 48, height: 48, alignItems: "center", justifyContent: "center", marginVertical: -space.m, marginRight: -space.m },
    tag: { backgroundColor: c.primaryLight, borderRadius: radius.pill, paddingHorizontal: space.s, paddingVertical: space.xxs },
    // c.text, not c.primary: dark primary on primaryLight is 3.35:1, under 4.5.
    tagText: { ...typeScale.small, color: c.text },

    goal: { paddingVertical: space.l, marginBottom: space.l },
    goalHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m },
    goalTitle: { ...typeScale.heading, ...tabular, color: c.text, flex: 1 },
    goalSegments: { flexDirection: "row", gap: space.xs, marginTop: space.m },
    goalSegment: { flex: 1, height: 6, borderRadius: radius.pill },
    goalBody: { ...typeScale.caption, color: c.textSecondary, marginTop: space.m },
    goalButton: {
      flexDirection: "row", alignItems: "center", gap: space.s, alignSelf: "flex-start",
      minHeight: 48, marginTop: space.s,
    },
    goalButtonText: { ...typeScale.label, color: c.text },

    verifyBanner: {
      flexDirection: "row", alignItems: "center", gap: space.s, backgroundColor: c.primaryLight,
      borderRadius: radius.m, padding: space.m, marginBottom: space.l,
    },
    verifyBannerText: { ...typeScale.caption, color: c.text, flex: 1 },
    verifyBannerLink: { ...typeScale.label, color: c.text },

    emptyStateText: { ...typeScale.body, color: c.textSecondary, textAlign: "center" },
    actionButton: { backgroundColor: c.action, borderRadius: radius.m, minHeight: 48, alignItems: "center", justifyContent: "center" },
    actionButtonText: { ...typeScale.bodyStrong, color: c.onAction },
  });
}
