import { Image, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LeadsForm } from "@/components/leads-form";
import { Brand, MaxContentWidth } from "@/constants/theme";
import { isConvexConfigured } from "@/lib/convex";

export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <Image source={require("@/assets/images/icon.png")} style={styles.logo} />
            <Text style={styles.brand}>ClutchScale</Text>
          </View>
          <Text style={styles.kicker}>EXPO · REACT NATIVE · CONVEX</Text>
          <Text style={styles.h1}>
            Engineered to <Text style={{ color: Brand.lime }}>lock in scale.</Text>
          </Text>
          <Text style={styles.lead}>
            One codebase for iOS, Android and web, backed by Convex real-time data, EAS cloud builds and over-the-air
            updates.
          </Text>
          <View style={styles.features}>
            {[
              ["Real-time backend", isConvexConfigured() ? "Convex connected" : "Convex demo mode"],
              ["EAS builds", "development · preview · production"],
              ["Platform", Platform.OS],
            ].map(([t, s]) => (
              <View key={t} style={styles.feature}>
                <Text style={styles.featureTitle}>{t}</Text>
                <Text style={styles.featureSub}>{s}</Text>
              </View>
            ))}
          </View>
          <LeadsForm />
          <Text style={styles.footer}>© {new Date().getFullYear()} ClutchScale · clutchscale.com</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.bg },
  safe: { flex: 1 },
  content: { padding: 20, paddingTop: Platform.OS === "web" ? 84 : 20, gap: 14, width: "100%", maxWidth: MaxContentWidth, alignSelf: "center" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 8 },
  brand: { color: Brand.text, fontSize: 18, fontWeight: "700" },
  kicker: { color: Brand.teal, fontSize: 12, letterSpacing: 1.2, marginTop: 18 },
  h1: { color: Brand.text, fontSize: 36, fontWeight: "800", lineHeight: 42 },
  lead: { color: Brand.textMuted, fontSize: 15, lineHeight: 22 },
  features: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 6 },
  feature: { flexGrow: 1, flexBasis: 140, backgroundColor: Brand.surface, borderColor: Brand.border, borderWidth: 1, borderRadius: 14, padding: 12 },
  featureTitle: { color: Brand.text, fontWeight: "600", fontSize: 13 },
  featureSub: { color: Brand.textMuted, fontSize: 11, marginTop: 2 },
  footer: { color: Brand.textSubtle, fontSize: 12, textAlign: "center", marginVertical: 20 },
});
