import { View, Text, StyleSheet, TouchableOpacity, Modal } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme, AppColors, space, radius, type as typeScale } from "../lib/theme";
import { ModalFrame } from "./KeyboardSafe";

/* THE SENTENCE BEFORE ANDROID'S QUESTION.

   Shown once a subscription has been added and only while Android would still
   show its own dialog (lib/reminder-primer.ts decides). It names the thing that
   was just added, so "allow notifications" stops being an abstract request and
   becomes "remind me before Netflix renews", which is the promise the app is
   built on. */

type Props = {
  name: string | null;
  onAccept: () => void;
  onDecline: () => void;
};

export function ReminderPrimer({ name, onAccept, onDecline }: Props) {
  const c = useTheme();
  const styles = makeStyles(c);
  const { t } = useTranslation();

  return (
    <Modal visible={name !== null} animationType="fade" transparent onRequestClose={onDecline}>
      <ModalFrame>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="bell-ring-outline" size={34} color={c.text} />
          </View>
          <Text style={styles.title}>{t("reminderPrimer.title", { name: name ?? "" })}</Text>
          <Text style={styles.body}>{t("reminderPrimer.body")}</Text>
          <TouchableOpacity style={styles.primary} onPress={onAccept} accessibilityRole="button">
            <Text style={styles.primaryText}>{t("reminderPrimer.accept")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondary} onPress={onDecline} accessibilityRole="button">
            <Text style={styles.secondaryText}>{t("reminderPrimer.decline")}</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ModalFrame>
    </Modal>
  );
}

/* Every number below comes from the scale in lib/theme.ts. */
function makeStyles(c: AppColors) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: c.overlay, justifyContent: "center", padding: space.xl },
    sheet: { backgroundColor: c.card, borderRadius: radius.l, padding: space.xl, alignItems: "center" },
    iconCircle: {
      width: 64, height: 64, borderRadius: radius.pill, backgroundColor: c.primaryLight,
      justifyContent: "center", alignItems: "center", marginBottom: space.l,
    },
    title: { ...typeScale.title, color: c.text, textAlign: "center", marginBottom: space.s },
    body: { ...typeScale.body, color: c.textSecondary, textAlign: "center", marginBottom: space.xl },
    primary: {
      alignSelf: "stretch", minHeight: 52, borderRadius: radius.m, backgroundColor: c.action,
      justifyContent: "center", alignItems: "center", paddingHorizontal: space.l,
    },
    primaryText: { ...typeScale.bodyStrong, color: c.onAction },
    secondary: { alignSelf: "stretch", minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: space.xs },
    secondaryText: { ...typeScale.bodyStrong, color: c.textSecondary },
  });
}
