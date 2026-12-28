import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, BackHandler } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { useTranslation } from "react-i18next";
import { useTheme, AppColors, space, radius, font, type as typeScale, tabular } from "../lib/theme";
import { track } from "../lib/analytics";
import { CURRENCIES, formatMoney } from "../lib/currencies";
import { useCurrencyStore } from "../lib/currency-store";
import { findTemplateByExactName, getRegionalPopularTemplates, prefersDachCatalogue } from "../lib/service-templates";
import { marksFirst } from "../lib/brand-marks";
import { guessCategory } from "../lib/categories";
import { hasCancellationGuide } from "../lib/cancellation-guides";
import { acceptReminderPrimer } from "../lib/reminder-primer";
import { newClientRef } from "../lib/pending-subscriptions";
import { dayFromToday, nextMonthlyDate, phoneCurrency, saveSetup, stepsFor, type Reason, type Step } from "../lib/first-setup";
import { amountForDisplay, parseLocalDate, sanitiseAmountInput } from "../lib/utils";
import { useDateFormat, dayMonthPattern } from "../lib/date-locale";
import { LogoImage } from "../components/LogoImage";
import { CountUpText, Rise } from "../components/Motion";

/* FOUR QUESTIONS, THEN THE PERSON'S OWN NUMBER (the owner, 2026-12-28).

   It was three slides about Trimio and a guess at how many subscriptions you
   have. Nobody's answer changed anything, and 29 of 41 accounts never added a
   subscription. Now each answer does something: the first decides the order
   and the offer, the services become the list, the trial gets its end date,
   and the last sets the real reminder. What happens with the answers once
   there is an account is lib/first-setup.ts. */

const REASONS: { key: Reason; icon: "timer-sand" | "sigma" | "content-cut"; title: string; sub: string }[] = [
  { key: "trial", icon: "timer-sand", title: "onboarding.reasonTrial", sub: "onboarding.reasonTrialSub" },
  { key: "total", icon: "sigma", title: "onboarding.reasonTotal", sub: "onboarding.reasonTotalSub" },
  { key: "cancel", icon: "content-cut", title: "onboarding.reasonCancel", sub: "onboarding.reasonCancelSub" },
];
const TITLES: Record<Step, string> = {
  reason: "onboarding.reasonTitle",
  services: "onboarding.servicesTitle",
  trial: "onboarding.trialTitle",
  which: "onboarding.whichTitle",
  warning: "onboarding.warningTitle",
};
const BODIES: Partial<Record<Step, string>> = {
  services: "onboarding.servicesBody",
  trial: "onboarding.trialBody",
  which: "onboarding.whichBody",
  warning: "onboarding.warningBody",
};
/* What the server accepts for renewalAlertDays. */
const LEAD_DAYS = [1, 3, 7];
const TRIAL_DAYS = [3, 7, 14, 30];
const MAX_TRIAL_DAYS = 365;

export default function OnboardingScreen() {
  const router = useRouter();
  const c = useTheme();
  const styles = makeStyles(c);
  const { t, i18n } = useTranslation();
  const fmtD = useDateFormat();

  const [at, setAt] = useState(0);
  const [reason, setReason] = useState<Reason | null>(null);
  const [picks, setPicks] = useState<string[]>([]);
  const [none, setNone] = useState(false);
  const [hasTrial, setHasTrial] = useState<boolean | null>(null);
  const [trialName, setTrialName] = useState("");
  const [trialDays, setTrialDays] = useState(7);
  const [which, setWhich] = useState<string | null>(null);
  const [leadDays, setLeadDays] = useState<number | null>(null);
  const [code, setCode] = useState(() => {
    const { storedChoice, currency } = useCurrencyStore.getState();
    return storedChoice && CURRENCIES.some((x) => x.code === currency.code) ? currency.code : phoneCurrency();
  });
  const [choosingCurrency, setChoosingCurrency] = useState(false);
  // Only what the person typed; everything else comes from the catalogue.
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [days, setDays] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const popular = marksFirst(getRegionalPopularTemplates(prefersDachCatalogue(code, i18n.language)));
  const trial = hasTrial ? trialName.trim() : "";
  // Asked after the trial, "which do you pay for" leaves the trial out: it is free for now.
  const offered = reason === "trial" ? popular.filter((s) => s.name.toLowerCase() !== trial.toLowerCase()) : popular;
  // Three to a row: the last one is left out rather than stand alone below the others.
  const services = offered.length % 3 === 1 ? offered.slice(0, -1) : offered;
  const cancellable = picks.filter(hasCancellationGuide);
  const steps = stepsFor(reason, cancellable.length);
  const step: Step | "result" = at < steps.length ? steps[at] : "result";

  const symbol = CURRENCIES.find((x) => x.code === code)!.symbol;
  const money = (n: number, decimals = code === "JPY" ? 0 : 2) => formatMoney(n, symbol, decimals, i18n.language);

  /* One line per service: the picks, and the trial, which may be one of them.
     A catalogue price is used only in the currency it is a price in, and only
     when it is a price for a month, which is what every row here is. */
  const names = [...picks.filter((p) => p.toLowerCase() !== trial.toLowerCase()), ...(trial ? [trial] : [])];
  const list = names.map((name) => {
    const tpl = findTemplateByExactName(name, code);
    const text = prices[name] ?? (tpl?.currency === code && tpl.billingCycle === "monthly" ? tpl.defaultPrice.toFixed(2) : "");
    const price = Number(text);
    return { name, category: tpl?.category ?? guessCategory(name), text, price: price > 0 && price <= 99999 ? price : 0, isTrial: name === trial };
  });
  const paid = list.filter((r) => !r.isTrial && r.price > 0);
  const yearly = paid.reduce((sum, r) => sum + r.price * 12, 0);
  const trialRow = list.find((r) => r.isTrial && r.price > 0);

  useEffect(() => {
    track("onboarding_started");
  }, []);
  // Which question people stop at. Never what they chose in it but the reason.
  useEffect(() => {
    track("onboarding_step_viewed", { step, reason });
  }, [step]);

  const back = () => setAt((n) => Math.max(0, n - 1));
  useEffect(() => {
    if (at === 0) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [at]);

  const finish = async (keepList: boolean) => {
    if (busy) return;
    setBusy(true);
    const rows = !keepList ? [] : list.filter((r) => r.price > 0).map((r) => ({
      name: r.name, price: r.price, billingCycle: "monthly", category: r.category, currency: code, force: false,
      trialEndDate: r.isTrial ? dayFromToday(trialDays) : null,
      nextBillingDate: r.isTrial ? undefined : nextMonthlyDate(Number(days[r.name])) ?? undefined,
      billingDay: r.isTrial ? undefined : Number(days[r.name]) || undefined,
      clientRef: newClientRef(),
    }));
    const cancelFirst = reason === "cancel" ? which ?? cancellable[0] ?? null : null;
    track("onboarding_completed", { reason, step_reached: at, saved: rows.length, trial: rows.some((r) => r.trialEndDate), lead_days: leadDays });
    await saveSetup({ reason, currency: rows.length ? code : null, leadDays, cancelFirst, rows });
    await SecureStore.setItemAsync("onboarding_done", "true").catch(() => {});
    /* REGISTER, NOT LOGIN. Somebody who has just finished onboarding has no
       account, by definition: `onboarding_done` was unset a moment ago, which
       is the only reason this screen ran at all. Sending them to the sign-in
       form made them read the wrong form, notice a link, and tap again before
       reaching the one they needed.
       `_layout.tsx` still sends people to /login when `onboarding_done` is
       already true, which is correct: that IS a returning user. */
    router.replace("/register");
  };

  // Skipping the questions still shows the total of what was already picked.
  const skip = () => (step !== "result" && names.length > 0 ? setAt(steps.length) : finish(false));

  const answered =
    step === "reason" ? reason !== null
    : step === "services" ? none || picks.length > 0
    : step === "trial" ? hasTrial === false || trial !== ""
    : step === "which" ? which !== null
    : step === "warning" ? leadDays !== null
    : list.some((r) => r.price > 0);

  const next = async () => {
    if (!answered || busy) return;
    if (step === "result") return finish(true);
    if (step === "warning") {
      if (names.length === 0) return finish(false);
      /* Asked here because this is where a notification means something, and
         the rows saved below never pass the add form that asks otherwise. */
      setBusy(true);
      const granted = await acceptReminderPrimer();
      setBusy(false);
      track("reminder_permission", { result: granted ? "granted" : "denied" });
    }
    setAt(at + 1);
  };

  const toggle = (name: string) => {
    setNone(false);
    if (which === name) setWhich(null);
    setPicks(picks.includes(name) ? picks.filter((p) => p !== name) : [...picks, name]);
  };

  const radio = (key: string, on: boolean, title: string, onPress: () => void, sub?: string, lead?: React.ReactNode) => (
    <TouchableOpacity key={key} style={[styles.option, on && styles.optionOn]} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }}>
      {lead}
      <View style={styles.optionText}>
        <Text style={styles.optionTitle}>{title}</Text>
        {sub ? <Text style={styles.optionSub}>{sub}</Text> : null}
      </View>
      <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
    </TouchableOpacity>
  );
  const chip = (key: string, on: boolean, label: string, onPress: () => void) => (
    <TouchableOpacity key={key} style={[styles.chip, on && styles.chipActive]} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }}>
      <Text style={[styles.chipText, on && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const trialEnd = parseLocalDate(dayFromToday(trialDays));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {at > 0 ? (
          <TouchableOpacity style={styles.back} onPress={back} accessibilityRole="button" accessibilityLabel={t("common.a11yBack")}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={c.text} />
          </TouchableOpacity>
        ) : null}
        <View
          style={styles.progress}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t("onboarding.progress", { current: Math.min(at + 1, steps.length), total: steps.length })}
        >
          {steps.map((s, i) => <View key={s} style={[styles.segment, i <= at && styles.segmentOn]} />)}
        </View>
        <TouchableOpacity style={styles.skip} onPress={skip} disabled={busy} accessibilityRole="button">
          <Text style={styles.skipText}>{t("onboarding.skip")}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView key={step} style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {step !== "result" ? (
          <>
            <Text style={styles.title} accessibilityRole="header">{t(TITLES[step])}</Text>
            {BODIES[step] ? <Text style={styles.body}>{t(BODIES[step]!)}</Text> : null}
          </>
        ) : null}

        {step === "reason" ? (
          <View style={styles.options} accessibilityRole="radiogroup">
            {REASONS.map((r) => radio(r.key, reason === r.key, t(r.title), () => setReason(r.key), t(r.sub),
              <MaterialCommunityIcons name={r.icon} size={24} color={c.text} />))}
          </View>
        ) : null}

        {step === "services" ? (
          <>
            <View style={styles.grid}>
              {services.map((s) => {
                const on = picks.includes(s.name);
                return (
                  <TouchableOpacity key={s.id} style={[styles.tile, on && styles.tileOn]} onPress={() => toggle(s.name)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={s.name}>
                    <LogoImage name={s.name} category={s.category} size={40} />
                    <Text style={styles.tileName} numberOfLines={2}>{s.name}</Text>
                    {on ? <MaterialCommunityIcons name="check-circle" size={20} color={c.text} style={styles.tick} /> : null}
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={[styles.none, none && styles.tileOn]} onPress={() => { setPicks([]); setWhich(null); setNone(true); }} accessibilityRole="checkbox" accessibilityState={{ checked: none }}>
              <Text style={styles.optionTitle}>{t("onboarding.servicesNone")}</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === "trial" ? (
          <>
            <View style={styles.options} accessibilityRole="radiogroup">
              {radio("yes", hasTrial === true, t("onboarding.trialYes"), () => setHasTrial(true))}
              {radio("no", hasTrial === false, t("onboarding.trialNo"), () => setHasTrial(false))}
            </View>
            {hasTrial ? (
              <>
                <Text style={styles.label}>{t("onboarding.trialWhich")}</Text>
                <View style={styles.chips} accessibilityRole="radiogroup">
                  {(reason !== "trial" && picks.length > 0 ? picks : popular.slice(0, 6).map((s) => s.name)).map((name) =>
                    chip(name, trial.toLowerCase() === name.toLowerCase(), name, () => setTrialName(name)))}
                </View>
                <TextInput
                  style={styles.input}
                  value={trialName}
                  onChangeText={setTrialName}
                  placeholder={t("onboarding.trialPlaceholder")}
                  placeholderTextColor={c.placeholder}
                  accessibilityLabel={t("onboarding.trialWhich")}
                  autoCapitalize="words"
                  maxLength={100}
                />
                <Text style={styles.label}>{t("onboarding.trialEnds")}</Text>
                <View style={styles.chips} accessibilityRole="radiogroup">
                  {TRIAL_DAYS.map((n) => chip(String(n), trialDays === n, t("onboarding.days", { count: n }), () => setTrialDays(n)))}
                </View>
                <View style={styles.stepper}>
                  <TouchableOpacity style={styles.stepButton} onPress={() => setTrialDays(Math.max(1, trialDays - 1))} accessibilityRole="button" accessibilityLabel={t("onboarding.trialEarlier")}>
                    <MaterialCommunityIcons name="minus" size={22} color={c.text} />
                  </TouchableOpacity>
                  <Text style={styles.stepDate} accessibilityLiveRegion="polite">{fmtD(trialEnd, dayMonthPattern(i18n.language, { weekday: true }))}</Text>
                  <TouchableOpacity style={styles.stepButton} onPress={() => setTrialDays(Math.min(MAX_TRIAL_DAYS, trialDays + 1))} accessibilityRole="button" accessibilityLabel={t("onboarding.trialLater")}>
                    <MaterialCommunityIcons name="plus" size={22} color={c.text} />
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </>
        ) : null}

        {step === "which" ? (
          <View style={styles.options} accessibilityRole="radiogroup">
            {cancellable.map((name) => radio(name, which === name, name, () => setWhich(name), undefined,
              <LogoImage name={name} category={guessCategory(name)} size={36} />))}
          </View>
        ) : null}

        {step === "warning" ? (
          <View style={styles.options} accessibilityRole="radiogroup">
            {LEAD_DAYS.map((n) => radio(String(n), leadDays === n, t("onboarding.days", { count: n }), () => setLeadDays(n), t(`onboarding.warning${n}Sub`)))}
          </View>
        ) : null}

        {step === "result" ? (
          <>
            {yearly > 0 || trialRow ? (
              <Rise style={styles.total}>
                <Text style={styles.body}>{t(yearly > 0 ? "onboarding.resultLabel" : "onboarding.resultTrialLabel")}</Text>
                <CountUpText style={styles.figure} text={money(yearly || trialRow!.price * 12, 0)} />
                <Text style={styles.body}>{yearly > 0 ? t("onboarding.resultYear", { count: paid.length }) : t("onboarding.resultTrialYear")}</Text>
                {yearly > 0 && trialRow ? (
                  <Text style={styles.extra}>{t("onboarding.resultTrialExtra", { amount: money(trialRow.price * 12, 0), name: trialRow.name })}</Text>
                ) : null}
              </Rise>
            ) : null}
            <Text style={styles.note}>{t("onboarding.resultNote")}</Text>
            <TouchableOpacity style={styles.currency} onPress={() => setChoosingCurrency(!choosingCurrency)} accessibilityRole="button" accessibilityState={{ expanded: choosingCurrency }}>
              <Text style={styles.currencyText}>{t("onboarding.pricesIn", { code })}</Text>
              <MaterialCommunityIcons name={choosingCurrency ? "chevron-up" : "chevron-down"} size={20} color={c.text} />
            </TouchableOpacity>
            {choosingCurrency ? (
              <View style={styles.chips} accessibilityRole="radiogroup">
                {CURRENCIES.map((x) => chip(x.code, x.code === code, x.code, () => { setCode(x.code); setChoosingCurrency(false); }))}
              </View>
            ) : null}
            <View style={styles.card}>
              {list.map((r, i) => (
                <View key={r.name} style={[styles.row, i > 0 && styles.rowDivider]}>
                  <View style={styles.rowHead}>
                    <LogoImage name={r.name} category={r.category} size={32} />
                    <View style={styles.optionText}>
                      <Text style={styles.optionTitle}>{r.name}</Text>
                      {r.isTrial ? <Text style={styles.optionSub}>{t("onboarding.freeUntil", { date: fmtD(trialEnd, dayMonthPattern(i18n.language, { long: true })) })}</Text> : null}
                    </View>
                  </View>
                  <View style={styles.fields}>
                    <View style={styles.priceField}>
                      <Text style={styles.fieldLabel}>{t("onboarding.price", { symbol })}</Text>
                      <TextInput
                        style={styles.field}
                        value={amountForDisplay(r.text, i18n.language)}
                        onChangeText={(v) => setPrices({ ...prices, [r.name]: sanitiseAmountInput(v) })}
                        keyboardType="decimal-pad"
                        selectTextOnFocus
                        accessibilityLabel={t("onboarding.priceA11y", { name: r.name })}
                      />
                    </View>
                    {r.isTrial ? null : (
                      <View style={styles.dayField}>
                        <Text style={styles.fieldLabel}>{t("onboarding.day")}</Text>
                        <TextInput
                          style={styles.field}
                          value={days[r.name] ?? ""}
                          onChangeText={(v) => {
                            const day = v.replace(/\D/g, "").slice(0, 2);
                            if (Number(day) <= 31) setDays({ ...days, [r.name]: day });
                          }}
                          keyboardType="number-pad"
                          placeholder={t("onboarding.dayPlaceholder")}
                          placeholderTextColor={c.placeholder}
                          accessibilityLabel={t("onboarding.dayA11y", { name: r.name })}
                        />
                      </View>
                    )}
                  </View>
                  {r.price > 0 ? null : <Text style={styles.needsPrice}>{t("onboarding.needsPrice")}</Text>}
                </View>
              ))}
            </View>
            <Text style={styles.note}>{t("onboarding.dayNote")}</Text>
          </>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, !answered && styles.buttonWaiting]}
          onPress={next}
          disabled={!answered || busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: !answered || busy }}
        >
          <Text style={[styles.buttonText, !answered && styles.buttonTextWaiting]}>{t(step === "result" ? "onboarding.save" : "onboarding.next")}</Text>
        </TouchableOpacity>
        {step === "result" ? <Text style={styles.footNote}>{t("onboarding.saveNote")}</Text> : null}
      </View>
    </View>
  );
}

/* Every number below comes from the scale in lib/theme.ts. */
function makeStyles(c: AppColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: { flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 56, paddingHorizontal: space.xl },
    back: { width: 48, height: 48, marginLeft: -space.m, alignItems: "center", justifyContent: "center" },
    progress: { flex: 1, flexDirection: "row", gap: space.xs },
    segment: { flex: 1, height: 4, borderRadius: radius.pill, backgroundColor: c.border },
    segmentOn: { backgroundColor: c.text },
    skip: { minHeight: 48, minWidth: 48, alignItems: "flex-end", justifyContent: "center" },
    skipText: { ...typeScale.label, color: c.textSecondary },
    scroll: { flex: 1 },
    content: { paddingHorizontal: space.xl, paddingTop: space.l, paddingBottom: space.xl },
    title: { ...typeScale.headline, color: c.text },
    body: { ...typeScale.reading, color: c.textSecondary, marginTop: space.s },
    options: { gap: space.s, marginTop: space.xl },
    /* Chosen is an ink outline and a filled radio, as on the purchase screen. */
    option: {
      flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 64, padding: space.l,
      borderRadius: radius.m, backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    optionOn: { borderWidth: 2, borderColor: c.text, padding: space.l - 1 },
    optionText: { flex: 1 },
    optionTitle: { ...typeScale.bodyStrong, color: c.text },
    optionSub: { ...typeScale.caption, color: c.textSecondary, marginTop: space.xxs },
    radio: {
      width: 22, height: 22, borderRadius: radius.pill, borderWidth: 2, borderColor: c.textSecondary,
      alignItems: "center", justifyContent: "center",
    },
    radioOn: { borderColor: c.text },
    radioDot: { width: 10, height: 10, borderRadius: radius.pill, backgroundColor: c.text },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: space.s, marginTop: space.xl },
    tile: {
      flexGrow: 1, flexBasis: "30%", maxWidth: "48%", minHeight: 104, alignItems: "center", justifyContent: "center", gap: space.s,
      padding: space.s, borderRadius: radius.m, backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    tileOn: { borderWidth: 2, borderColor: c.text, padding: space.s - 1 },
    tileName: { ...typeScale.label, color: c.text, textAlign: "center" },
    tick: { position: "absolute", top: space.xs, right: space.xs },
    none: {
      minHeight: 52, alignItems: "center", justifyContent: "center", marginTop: space.s, padding: space.s,
      borderRadius: radius.m, backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    label: { ...typeScale.heading, color: c.text, marginTop: space.xl },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: space.s, marginTop: space.m },
    chip: {
      minHeight: 48, paddingHorizontal: space.l, borderRadius: radius.pill, justifyContent: "center",
      backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    chipActive: { backgroundColor: c.text, borderColor: c.text },
    chipText: { ...typeScale.label, color: c.text },
    chipTextActive: { color: c.bg },
    input: {
      ...typeScale.body, color: c.text, backgroundColor: c.inputBg, minHeight: 48, marginTop: space.m,
      borderWidth: 1, borderColor: c.border, borderRadius: radius.m, paddingHorizontal: space.m,
    },
    stepper: { flexDirection: "row", alignItems: "center", gap: space.m, marginTop: space.m },
    stepButton: {
      width: 48, height: 48, borderRadius: radius.pill, alignItems: "center", justifyContent: "center",
      backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    stepDate: { ...typeScale.bodyStrong, color: c.text, flex: 1, textAlign: "center" },
    total: { marginBottom: space.l },
    figure: { ...typeScale.display, ...tabular, color: c.text, marginTop: space.xs },
    extra: { ...typeScale.bodyStrong, color: c.text, marginTop: space.s },
    note: { ...typeScale.caption, color: c.textSecondary, marginTop: space.s },
    currency: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: space.xs, minHeight: 48 },
    currencyText: { ...typeScale.bodyStrong, color: c.text },
    card: {
      backgroundColor: c.card, borderRadius: radius.l, paddingHorizontal: space.l, marginTop: space.s, marginBottom: space.s,
      borderWidth: StyleSheet.hairlineWidth, borderColor: c.cardBorder,
    },
    row: { paddingVertical: space.l },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
    rowHead: { flexDirection: "row", alignItems: "center", gap: space.m },
    // Bottom aligned, so a label on two lines keeps the two boxes level.
    fields: { flexDirection: "row", alignItems: "flex-end", gap: space.m, marginTop: space.m },
    priceField: { flex: 3 },
    dayField: { flex: 2 },
    fieldLabel: { ...typeScale.caption, color: c.textSecondary, marginBottom: space.xs },
    field: {
      ...typeScale.body, ...tabular, color: c.text, backgroundColor: c.inputBg, minHeight: 48,
      borderWidth: 1, borderColor: c.border, borderRadius: radius.m, paddingHorizontal: space.m,
    },
    needsPrice: { ...typeScale.caption, color: c.warning, marginTop: space.s },
    footer: { paddingHorizontal: space.xl, paddingTop: space.m, paddingBottom: space.l },
    button: {
      backgroundColor: c.action, borderRadius: radius.m, minHeight: 56,
      alignItems: "center", justifyContent: "center",
    },
    buttonWaiting: { backgroundColor: c.card, borderWidth: 1, borderColor: c.border },
    buttonText: { ...typeScale.bodyStrong, fontFamily: font.semibold, color: c.onAction },
    buttonTextWaiting: { color: c.textSecondary },
    footNote: { ...typeScale.caption, color: c.textSecondary, textAlign: "center", marginTop: space.s },
  });
}
