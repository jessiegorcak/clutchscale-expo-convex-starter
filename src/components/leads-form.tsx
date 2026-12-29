import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useMutation } from "convex/react";

import { Brand } from "@/constants/theme";
import { api, convex, isConvexConfigured } from "@/lib/convex";
import { addDemoLead, validateLeadInput, type LeadInput } from "@/lib/leads";

const PROJECT_TYPES = ["Mobile App", "Signature 3D Website", "Full-Stack SaaS App", "Client Portal & Dashboard"];
const BUDGETS = ["$5k - $15k", "$15k - $30k", "$30k - $75k", "$75k+"];

function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.chipActive]}>
          <Text style={[styles.chipText, value === o && styles.chipTextActive]}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function LeadsForm() {
  const submitLead = useMutation(api.leads.submitLead);
  const [form, setForm] = useState<LeadInput>({
    name: "",
    email: "",
    phone: "",
    company: "",
    projectType: PROJECT_TYPES[0],
    budget: BUDGETS[1],
    message: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof LeadInput) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit() {
    setError(null);
    const problem = validateLeadInput(form);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      if (isConvexConfigured() && convex) {
        await submitLead({ ...form, source: "mobile-app", platform: Platform.OS });
      } else {
        await addDemoLead(form);
      }
      setDone(true);
      setForm((f) => ({ ...f, name: "", email: "", phone: "", company: "", message: "" }));
    } catch (e) {
      setError(e instanceof Error ? e.message.replace(/^.*Uncaught Error:\s*/, "").split("\n")[0] : "Could not submit.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Start Your Project</Text>
      <Text style={styles.sub}>
        {isConvexConfigured() ? "Saved in real time to Convex" : "Local demo mode — set EXPO_PUBLIC_CONVEX_URL to sync with Convex"}
      </Text>
      {done && <Text style={styles.success}>Inquiry received! Open the Admin tab to manage it.</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      <TextInput style={styles.input} placeholder="Full name *" placeholderTextColor={Brand.textSubtle} value={form.name} onChangeText={set("name")} />
      <TextInput
        style={styles.input}
        placeholder="Work email *"
        placeholderTextColor={Brand.textSubtle}
        autoCapitalize="none"
        keyboardType="email-address"
        value={form.email}
        onChangeText={set("email")}
      />
      <View style={styles.row}>
        <TextInput style={[styles.input, styles.flex]} placeholder="Company" placeholderTextColor={Brand.textSubtle} value={form.company} onChangeText={set("company")} />
        <TextInput style={[styles.input, styles.flex]} placeholder="Phone" placeholderTextColor={Brand.textSubtle} keyboardType="phone-pad" value={form.phone} onChangeText={set("phone")} />
      </View>
      <Text style={styles.label}>Project type</Text>
      <Chips options={PROJECT_TYPES} value={form.projectType} onChange={set("projectType")} />
      <Text style={styles.label}>Budget</Text>
      <Chips options={BUDGETS} value={form.budget ?? ""} onChange={set("budget")} />
      <TextInput
        style={[styles.input, styles.textarea]}
        placeholder="Project goals *"
        placeholderTextColor={Brand.textSubtle}
        multiline
        value={form.message}
        onChangeText={set("message")}
      />
      <Pressable style={[styles.button, busy && styles.buttonBusy]} onPress={onSubmit} disabled={busy}>
        {busy ? <ActivityIndicator color={Brand.ink} /> : <Text style={styles.buttonText}>Submit Inquiry →</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Brand.surface, borderColor: Brand.border, borderWidth: 1, borderRadius: 20, padding: 20, gap: 12 },
  title: { color: Brand.text, fontSize: 20, fontWeight: "700" },
  sub: { color: Brand.textMuted, fontSize: 13 },
  success: { color: Brand.emerald, backgroundColor: "rgba(16,185,129,0.12)", padding: 10, borderRadius: 10 },
  error: { color: Brand.danger, backgroundColor: "rgba(251,113,133,0.12)", padding: 10, borderRadius: 10 },
  input: { backgroundColor: Brand.bg, borderColor: Brand.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: Brand.text },
  textarea: { minHeight: 96, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
  label: { color: Brand.textMuted, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderColor: Brand.border, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { borderColor: Brand.teal, backgroundColor: "rgba(20,241,201,0.12)" },
  chipText: { color: Brand.textMuted, fontSize: 13 },
  chipTextActive: { color: Brand.teal },
  button: { backgroundColor: Brand.lime, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 4 },
  buttonBusy: { opacity: 0.7 },
  buttonText: { color: Brand.ink, fontWeight: "700", fontSize: 15 },
});
