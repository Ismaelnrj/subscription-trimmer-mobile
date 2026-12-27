import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Stack } from "expo-router";
import { useTheme, AppColors, space, type as typeScale } from "../lib/theme";
import { useTranslation } from "react-i18next";
import legalDe from "../backend/legal-de.json";

/* Imported, not translated here and not copied here. See the note in
   app/terms-of-service.tsx: this is the same file backend/server.js serves at
   /de/datenschutz, so the app and the website cannot disagree about a legal
   document. The English SECTIONS below must keep their shape, because
   tools/check-legal-sync.py compares them against the served copy. */
const UPDATED_EN = "Effective date: April 27, 2025 · Last updated: December 14, 2026";
const INTRO_EN =
  'Thank you for choosing Trimio. This Privacy Policy explains how Trimio collects, uses, stores, protects, and shares your information when you use the Trimio mobile application and related services (the "Service"). By creating an account or using the Service, you acknowledge that you have read and understood this Privacy Policy.';

const SECTIONS = [
  { title: "1. Who We Are", body: "Trimio is operated by Ismael Naranjo, based in Vienna, Austria, who acts as the data controller under the General Data Protection Regulation (GDPR). You can reach us at Trimio@subtrimio.com." },
  { title: "2. Information We Collect", body: "We collect only what's necessary to operate Trimio: account information (email address, the name you give, encrypted password, account creation date, account identifier, and the language you use Trimio in: passwords are hashed using bcrypt and never stored in plain text); if you sign in with Google, the identifier, name and email address Google shares with us; if you invite friends or were invited, your referral code and whose code you used; the subscription data you manually enter (service name, billing amount and currency, billing cycle, renewal date, and category); premium subscription information from RevenueCat (subscription status, purchase and expiration dates, premium entitlement status, and anonymous customer identifiers: we never receive or store your payment card details, as all payments are processed by Google Play Billing); device and diagnostic information (device model, OS version, app version, crash reports, and anonymous performance metrics); and product usage analytics (which in-app actions you take, such as completing onboarding or adding a subscription, linked to an internal account identifier rather than your name or email) to help us maintain and improve the Service. Like any online service, our servers and the services listed in section 5 process your device's IP address to deliver each request and to limit abuse; we do not store it with your account." },
  { title: "3. How We Use Your Information", body: "We use your information to create and manage your account, authenticate your identity, deliver the core subscription tracking features, verify active Premium subscriptions, send renewal reminder emails and notifications where enabled, send one email if you cancel a Premium subscription (see section 4), improve application performance and stability, detect and prevent fraud or abuse, respond to support requests, and comply with legal obligations. We do not sell your personal information and do not use it for advertising purposes." },
  { title: "4. Legal Basis for Processing (GDPR)", body: "Account creation and authentication, storing the subscription data you enter, and verifying Premium subscription status are necessary for the performance of a contract (Art. 6(1)(b) GDPR). Sending renewal reminder emails relies on your consent (Art. 6(1)(a) GDPR), which you may withdraw at any time without affecting the lawfulness of prior processing. Crash reporting, diagnostics, product usage analytics, and fraud prevention rely on our legitimate interest in maintaining and improving a stable and secure service (Art. 6(1)(f) GDPR). Any processing required to comply with legal obligations relies on Art. 6(1)(c) GDPR. If you cancel a Premium subscription, we send you one email a few days later saying your access continues until the end of the period you paid for and how to keep Premium if the cancellation was a mistake; this relies on our legitimate interest in direct marketing to our customers (Art. 6(1)(f) GDPR), and you can object to it at any time (see section 11)." },
  { title: "5. Third-Party Service Providers", body: "Trimio uses a small number of trusted providers to operate the Service, each bound by appropriate data processing agreements: Railway (cloud hosting infrastructure, United States), RevenueCat (subscription management, United States), Google Play Billing (payment processing, United States), Sentry (crash reporting and diagnostics, United States), Expo (delivery of app updates, United States), PostHog (product usage analytics, European Union), and Brevo/Sendinblue (transactional and reminder emails, European Union). When the app updates its exchange rates, it asks Frankfurter (api.frankfurter.app), a free public exchange rate service, directly: that request carries your device's IP address, as every internet request does, and nothing from your account." },
  { title: "6. International Data Transfers", body: "Some of our service providers are located in the United States. When your personal data is transferred outside the European Economic Area (EEA), we ensure appropriate safeguards are in place in accordance with GDPR Chapter V. For transfers to US-based providers (Railway, RevenueCat, Google, Sentry, Expo) we rely on Standard Contractual Clauses (SCCs) approved by the European Commission, or an equivalent transfer mechanism where applicable. PostHog and Brevo/Sendinblue process data within the EEA, so no such transfer mechanism is needed for them." },
  { title: "7. Payments", body: "All purchases are handled by Google Play Billing, and subscription validation is performed using RevenueCat. Trimio never has access to your credit or debit card details, bank account information, or any other payment credentials." },
  { title: "8. Data Security", body: "We implement appropriate technical and organizational safeguards, including HTTPS encrypted communication, secure password hashing (bcrypt), restricted server access, secure cloud infrastructure (Railway), regular software updates, and access controls to protect personal information. No online service can guarantee absolute security. If you become aware of any security concern, contact us immediately at Trimio@subtrimio.com." },
  { title: "9. Data Retention", body: "We retain personal information only for as long as necessary to provide the Service, maintain your account, fulfill contractual obligations, comply with applicable laws, resolve disputes, and prevent fraud. When you delete your account, your personal information is permanently deleted within 30 days, unless a longer retention period is required by applicable law." },
  { title: "10. Account Deletion", body: "You may permanently delete your account at any time through the Account Settings screen inside the app. If you cannot access your account, contact us at Trimio@subtrimio.com. Once processed, your personal information will be permanently deleted within 30 days unless legal obligations require otherwise." },
  { title: "11. Your Privacy Rights", body: "Under the GDPR, you have the right to access a copy of the personal information we hold about you, rectify inaccurate or incomplete information, request erasure of your personal information, restrict how we process your information, object to processing based on legitimate interests, receive your data in a structured, commonly used, machine-readable format (available to all users regardless of subscription tier), and withdraw consent at any time where processing is based on consent. To exercise any of these rights, contact us at Trimio@subtrimio.com. We aim to respond within the timeframe required by applicable law, generally within 30 days. Right to object to direct marketing: you can object at any time, free of charge and without giving a reason, to the email we send after a Premium cancellation, by using the unsubscribe link in it or by writing to us, and we will stop." },
  { title: "12. Right to Lodge a Complaint", body: "If you believe we have not handled your personal information in accordance with applicable law, you have the right to lodge a complaint with the competent supervisory authority. For users in Austria, this is the Österreichische Datenschutzbehörde (DSB), Barichgasse 40-42, 1030 Vienna, Austria (www.dsb.gv.at, dsb@dsb.gv.at). We encourage you to contact us first so we can address your concern directly." },
  { title: "13. Data Sharing", body: "We do not sell, rent, lease, or trade your personal information. We share information only when necessary to operate the Service through our listed providers, process Premium subscriptions, provide customer support, detect fraud or abuse, comply with legal obligations, or protect the rights, safety, and security of our users or our business." },
  { title: "14. Children's Privacy", body: "Trimio is not intended for children under the age of 16. Article 8 of the GDPR lets each member state set its own digital consent age between 13 and 16: Austria sets it at 14, Germany at 16. Trimio applies 16 across every market it serves, which is the stricter of the two and matches the minimum age in our Terms of Service. We do not knowingly collect personal information from children under 16. If we become aware that personal information has been collected from a child under 16, we will promptly delete that information. On Android, where the law requires it, the app asks Google Play for your age range. It stays on your phone and is used only to apply the minimum age: if Google Play reports that you are under 16, Trimio cannot be used on that phone." },
  { title: "15. Cookies and Analytics", body: "Trimio does not use advertising cookies or advertising identifiers, and does not sell or share analytics data with advertisers. Crash and performance diagnostics are anonymous. Product usage analytics (via PostHog, hosted in the EU) are linked to an internal account identifier so we can see, for example, where people drop off during onboarding, but never to your name, email, or the specific subscriptions you track, session recording and automatic screen capture are both turned off. The Trimio website at subtrimio.com uses the same EU hosted PostHog to count page views and whether a visit led to an account being created. It sets no cookies and stores nothing on your device, it honours the Do Not Track setting in your browser, and it never sends anything you type into a form." },
  { title: "16. Business Transfers", body: "If Trimio is involved in a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction. Any successor will remain bound by the commitments in this Privacy Policy." },
  { title: "17. Changes to This Privacy Policy", body: "We may update this Privacy Policy periodically to reflect legal, technical, or operational changes. When significant updates are made, we will revise the \"Last Updated\" date and notify users within the application where appropriate. Continued use of the Service after an update constitutes acceptance of the revised Privacy Policy." },
  { title: "18. Contact Us", body: "For any questions, requests, or concerns regarding this Privacy Policy or our privacy practices, contact us at Trimio@subtrimio.com. We aim to respond to all privacy-related inquiries within 30 days." },
];

export default function PrivacyPolicyScreen() {
  const { t, i18n } = useTranslation();
  const c = useTheme();
  const styles = makeStyles(c);

  const isDe = i18n.language?.startsWith("de") ?? false;
  const sections = isDe
    ? legalDe.privacy.map(([title, body]) => ({ title, body }))
    : SECTIONS;
  const updated = isDe ? legalDe.meta.privacyUpdated : UPDATED_EN;
  const intro = isDe ? legalDe.meta.privacyIntro : INTRO_EN;

  return (
    <>
      <Stack.Screen options={{ title: t("screenTitles.privacyPolicy"), headerShown: true }} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.updated}>{updated}</Text>
          <Text style={styles.intro}>{intro}</Text>
          {sections.map((s) => (
            <View key={s.title} style={styles.section}>
              <Text style={styles.sectionTitle} accessibilityRole="header">{s.title}</Text>
              <Text style={styles.sectionBody}>{s.body}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </>
  );
}

/* Every number below comes from the scale in lib/theme.ts. Long legal text
   wants the body size with generous leading, and no italics: an italic
   paragraph in Montserrat reads as decoration, not as the terms. */
function makeStyles(c: AppColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    content: { paddingHorizontal: space.l, paddingTop: space.xl, paddingBottom: 48 },
    updated: { ...typeScale.caption, color: c.textSecondary, marginBottom: space.m },
    intro: { ...typeScale.body, lineHeight: 23, color: c.text, marginBottom: space.xl },
    section: { marginBottom: space.xl },
    sectionTitle: { ...typeScale.heading, color: c.text, marginBottom: space.s },
    sectionBody: { ...typeScale.body, lineHeight: 23, color: c.textSecondary },
  });
}
