import { useEffect, useRef, useState } from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, Linking } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useSegments } from "expo-router";
import { useAuthStore } from "../lib/auth-store";
import apiClient from "../lib/api";
import { nativeBuild } from "../lib/app-build";
import { readSnooze, shouldPromptUpdate, snoozeUpdatePrompt } from "../lib/update-prompt";
import { askPlayToUpdate } from "../lib/in-app-update";
import { track } from "../lib/analytics";
import { ANNOUNCEMENTS, installedAt, markSeen, readSeen, whatsNewFor, WhatsNew } from "../lib/whats-new";
import { useTheme, AppColors, space, radius, type as typeScale } from "../lib/theme";
import { ModalFrame } from "./KeyboardSafe";

/* Two notices, at most one per launch, never over the launch screen (`ready`):
   "a new version is on Google Play" (lib/update-prompt.ts), and otherwise,
   for somebody signed in and on the main screens, "what's new"
   (lib/whats-new.ts). The Play prompt wins: it asks for something.
   From build 44 Play's own update dialog comes first (lib/in-app-update.ts):
   a yes there downloads and installs with no further tap, so Trimio's prompt
   shows only where Play cannot ask (build 43 and older, no Play, an error). */
export function UpdateAvailableModal({ ready }: { ready: boolean }) {
  const { t } = useTranslation();
  const c = useTheme();
  const styles = makeStyles(c);
  const [visible, setVisible] = useState(false);
  const [minimum, setMinimum] = useState(0);
  const [versionKnown, setVersionKnown] = useState(false);
  const [checked, setChecked] = useState(false);
  const due = useRef<{ required: boolean; minimum: number }>({ required: false, minimum: 0 });
  const playAsked = useRef(false);
  const [news, setNews] = useState<WhatsNew | null>(null);
  const storeAsked = useRef(false);
  const newsDecided = useRef(false);
  const { isAuthenticated } = useAuthStore();
  const onMainScreens = useSegments()[0] === "(tabs)";
  const [updateUrl, setUpdateUrl] = useState("https://play.google.com/store/apps/details?id=com.trimio.app");

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/trpc/appVersion.check")
      .then(async ({ data }) => {
        if (cancelled) return;
        const min = Number(data?.minVersionCode);
        const snooze = await readSnooze();
        if (cancelled) return;
        // The INSTALLED build, not the update's app.json: see lib/app-build.ts.
        // "Later" holds for a few days per build number: lib/update-prompt.ts.
        if (shouldPromptUpdate(nativeBuild().versionCode, min, snooze, Date.now())) {
          if (data.updateUrl) setUpdateUrl(data.updateUrl);
          setMinimum(min);
          due.current = { required: true, minimum: min };
        }
      })
      .catch(() => {
        // Silently ignore — an outdated version check failing should never
        // block the app from being used.
      })
      .finally(() => {
        if (!cancelled) setVersionKnown(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Once the launch screen is gone: Play first, then Trimio's own prompt.
  useEffect(() => {
    if (!ready || !versionKnown || playAsked.current) return;
    playAsked.current = true;
    const { required, minimum: min } = due.current;
    askPlayToUpdate(required).then((outcome) => {
      if (outcome !== "not in this build" && outcome !== "not offered") {
        track("play_update_asked", { outcome, required });
      }
      if (outcome === "accepted" || outcome === "declined") {
        storeAsked.current = true;
        // A no to Play's dialog counts as "Later" on Trimio's prompt.
        if (outcome === "declined" && required) snoozeUpdatePrompt(min);
      } else if (required) {
        storeAsked.current = true;
        setVisible(true);
      }
      setChecked(true);
    });
  }, [ready, versionKnown]);

  // What's new: decided once per launch, after the version check has
  // settled, and only if the Play prompt did not ask this launch.
  useEffect(() => {
    if (!ready || !checked || storeAsked.current || newsDecided.current) return;
    if (!isAuthenticated || !onMainScreens || !ANNOUNCEMENTS.length) return;
    newsDecided.current = true;
    let cancelled = false;
    (async () => {
      const [seen, installed] = await Promise.all([readSeen(), installedAt()]);
      // Left the main screens before the answer came: decide again on return,
      // rather than lose the card for the whole launch.
      if (cancelled) { newsDecided.current = false; return; }
      if (seen === "unknown") return;
      // Everything this phone has not seen yet, as one card.
      setNews(whatsNewFor(ANNOUNCEMENTS, seen, installed, Date.now()));
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, checked, isAuthenticated, onMainScreens]);

  const gotIt = () => {
    if (news) markSeen(news.id);
    setNews(null);
  };

  const later = () => {
    setVisible(false);
    snoozeUpdatePrompt(minimum);
  };

  return (
    <>
    <Modal visible={visible && ready} transparent animationType="fade" onRequestClose={later}>
      <ModalFrame>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <MaterialCommunityIcons name="cellphone-arrow-down" size={40} color={c.text} />
          <Text style={styles.title}>{t("updateAvailable.title")}</Text>
          <Text style={styles.message}>{t("updateAvailable.message")}</Text>
          <TouchableOpacity style={styles.updateButton} onPress={() => Linking.openURL(updateUrl)} accessibilityRole="button">
            <Text style={styles.updateButtonText}>{t("updateAvailable.updateNow")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.laterButton} onPress={later} accessibilityRole="button">
            <Text style={styles.laterButtonText}>{t("updateAvailable.later")}</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ModalFrame>
    </Modal>
    <Modal visible={!!news && ready} transparent animationType="fade" onRequestClose={gotIt}>
      <ModalFrame>
      <View style={styles.overlay}>
        <View style={[styles.card, styles.newsCard]} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">{t("whatsNew.title")}</Text>
          <View style={styles.items}>
            {news?.items.map((item) => (
              <View key={item.key} style={styles.item}>
                <MaterialCommunityIcons name={item.icon as any} size={24} color={c.text} />
                <Text style={styles.itemText}>{t(item.key)}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity style={styles.updateButton} onPress={gotIt} accessibilityRole="button">
            <Text style={styles.updateButtonText}>{t("whatsNew.gotIt")}</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ModalFrame>
    </Modal>
    </>
  );
}

/* Every number below comes from the scale in lib/theme.ts. The button is ink:
   white on dark primary is 4.02:1, under the text floor. */
function makeStyles(c: AppColors) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: c.overlay, justifyContent: "center", alignItems: "center", padding: space.xl },
    card: {
      backgroundColor: c.card, borderRadius: radius.l, padding: space.xl, alignItems: "center", width: "100%", maxWidth: 340,
    },
    title: { ...typeScale.title, color: c.text, marginTop: space.m, marginBottom: space.s, textAlign: "center" },
    message: { ...typeScale.body, color: c.textSecondary, textAlign: "center", marginBottom: space.xl },
    updateButton: {
      backgroundColor: c.action, borderRadius: radius.m, minHeight: 52, width: "100%",
      alignItems: "center", justifyContent: "center",
    },
    updateButtonText: { ...typeScale.bodyStrong, color: c.onAction },
    laterButton: { marginTop: space.s, minHeight: 48, justifyContent: "center", paddingHorizontal: space.l },
    laterButtonText: { ...typeScale.bodyStrong, color: c.textSecondary },
    newsCard: { alignItems: "stretch" },
    items: { gap: space.l, marginTop: space.s, marginBottom: space.xl },
    item: { flexDirection: "row", alignItems: "flex-start", gap: space.m },
    itemText: { ...typeScale.body, color: c.text, flex: 1 },
  });
}
