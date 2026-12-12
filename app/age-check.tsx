import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Linking } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../lib/auth-store";
import { outcomeFor } from "../lib/age-gate";
import { readAgeRange, askPlayForAge, storedAgeAnswer, saveAgeAnswer, useAgeGate } from "../lib/age-signals";
import { useTheme, AppColors, space, radius, type as typeScale } from "../lib/theme";

/* THE AGE CHECK, reached only where Google Play says sharing an age range is
   required, or on a phone already blocked (lib/age-gate.ts has the owner's
   nine answers). It comes before sign up and sign in, and once for somebody
   already signed in. Nothing it learns leaves the phone, and nothing here is
   tracked (Q7). The root layout moves on as soon as the gate opens. */

type Phase = "checking" | "parent" | "parentNo" | "under13";

export default function AgeCheckScreen() {
  const c = useTheme();
  const styles = makeStyles(c);
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>("checking");
  // Read once: whether an account was signed in when the block happened (Q6).
  const [wasSignedIn] = useState(() => useAuthStore.getState().isAuthenticated);

  const open = () => useAgeGate.getState().setGate(false);

  useEffect(() => {
    let live = true;
    (async () => {
      // A range already shared is read quietly; Play's prompt only without one.
      let outcome = outcomeFor(await readAgeRange());
      if (outcome === "unknown") {
        if ((await storedAgeAnswer()) === "under13") outcome = "under13";
        else {
          await askPlayForAge();
          outcome = outcomeFor(await readAgeRange());
        }
      }
      if (!live) return;
      if (outcome === "unknown") {
        // Declined, verification required, or Play could not answer (Q3).
        await saveAgeAnswer("declined");
        open();
      } else if (outcome === "allowed") {
        await saveAgeAnswer("allowed");
        open();
      } else if (outcome === "parent") {
        setPhase("parent");
      } else {
        // Saved first: logout() decides the gate again from it (Q4, Q6).
        await saveAgeAnswer("under13");
        if (useAuthStore.getState().isAuthenticated) await useAuthStore.getState().logout();
        if (live) setPhase("under13");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const parentAgrees = async () => {
    await saveAgeAnswer("parent_ok");
    open();
  };

  if (phase === "checking") {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={c.text} />
        <Text style={[styles.body, styles.checking]}>{t("ageCheck.checking")}</Text>
      </View>
    );
  }

  if (phase === "under13") {
    return (
      <View style={styles.container}>
        <MaterialCommunityIcons name="account-lock-outline" size={48} color={c.textSecondary} style={styles.icon} />
        <Text style={styles.title} accessibilityRole="header">{t("ageCheck.under13Title")}</Text>
        <Text style={styles.body}>{t("ageCheck.under13Body")}</Text>
        {wasSignedIn ? (
          <>
            <Text style={styles.body}>{t("ageCheck.signedOutNote")}</Text>
            <TouchableOpacity style={styles.secondary} accessibilityRole="link" onPress={() => Linking.openURL("https://www.subtrimio.com/delete-account").catch(() => {})}>
              <Text style={styles.secondaryText}>{t("ageCheck.deleteLink")}</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    );
  }

  if (phase === "parentNo") {
    return (
      <View style={styles.container}>
        <MaterialCommunityIcons name="account-supervisor-outline" size={48} color={c.textSecondary} style={styles.icon} />
        <Text style={styles.title} accessibilityRole="header">{t("ageCheck.stopTitle")}</Text>
        <Text style={styles.body}>{t("ageCheck.stopBody")}</Text>
        <TouchableOpacity style={styles.secondary} onPress={() => setPhase("parent")}>
          <Text style={styles.secondaryText}>{t("ageCheck.answerAgain")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name="account-supervisor-outline" size={48} color={c.textSecondary} style={styles.icon} />
      <Text style={styles.title} accessibilityRole="header">{t("ageCheck.parentTitle")}</Text>
      <Text style={styles.body}>{t("ageCheck.parentBody")}</Text>
      <TouchableOpacity style={styles.button} onPress={parentAgrees}>
        <Text style={styles.buttonText}>{t("ageCheck.parentYes")}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} onPress={() => setPhase("parentNo")}>
        <Text style={styles.secondaryText}>{t("ageCheck.parentNo")}</Text>
      </TouchableOpacity>
    </View>
  );
}

/* The scale from lib/theme.ts, the same as app/verify-email.tsx. */
function makeStyles(c: AppColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", paddingHorizontal: space.xl },
    icon: { marginBottom: space.xl },
    title: { ...typeScale.title, color: c.text, marginBottom: space.s, textAlign: "center" },
    body: { ...typeScale.body, color: c.textSecondary, textAlign: "center", marginBottom: space.xl },
    checking: { marginTop: space.l },
    button: {
      backgroundColor: c.text, borderRadius: radius.m, minHeight: 52,
      alignItems: "center", justifyContent: "center", width: "100%", marginBottom: space.m,
      paddingHorizontal: space.l,
    },
    buttonText: { ...typeScale.bodyStrong, color: c.bg, textAlign: "center" },
    secondary: { alignItems: "center", justifyContent: "center", minHeight: 48, paddingHorizontal: space.l },
    secondaryText: { ...typeScale.label, color: c.text, textAlign: "center" },
  });
}
