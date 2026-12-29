import React, { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery } from "convex/react";

import { Brand, MaxContentWidth } from "@/constants/theme";
import { api, isConvexConfigured } from "@/lib/convex";
import {
  LEAD_STATUSES,
  computeStats,
  loadDemoLeads,
  removeDemoLead,
  setDemoLeadStatus,
  type Lead,
  type LeadStatus,
} from "@/lib/leads";

type Filter = LeadStatus | "all";

interface AdminData {
  leads: Lead[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  setStatus: (id: string, status: LeadStatus) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

function normalize(doc: Record<string, unknown>): Lead {
  return {
    id: String(doc._id),
    name: String(doc.name ?? ""),
    email: String(doc.email ?? ""),
    phone: doc.phone ? String(doc.phone) : undefined,
    company: doc.company ? String(doc.company) : undefined,
    projectType: String(doc.projectType ?? ""),
    budget: doc.budget ? String(doc.budget) : undefined,
    message: String(doc.message ?? ""),
    status: (doc.status as LeadStatus) ?? "new",
    createdAt: Number(doc.createdAt ?? 0),
  };
}

function useDemoAdmin(filter: Filter): AdminData {
  const [all, setAll] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(() => {
    loadDemoLeads()
      .then(setAll)
      .finally(() => setLoading(false));
  }, []);
  useEffect(refresh, [refresh]);
  return {
    leads: filter === "all" ? all : all.filter((l) => l.status === filter),
    loading,
    error: null,
    refresh,
    setStatus: async (id, status) => {
      await setDemoLeadStatus(id, status);
      refresh();
    },
    remove: async (id) => {
      await removeDemoLead(id);
      refresh();
    },
  };
}

function ConvexAdmin({ passcode, filter, children }: { passcode: string; filter: Filter; children: (d: AdminData) => React.ReactNode }) {
  const [tick, setTick] = useState(0);
  const result = useQuery(api.leads.listLeads, { passcode, status: filter }) as Record<string, unknown>[] | undefined;
  const update = useMutation(api.leads.updateLeadStatus);
  const del = useMutation(api.leads.deleteLead);
  const data: AdminData = {
    leads: (result ?? []).map(normalize),
    loading: result === undefined,
    error: null,
    refresh: () => setTick((t) => t + 1),
    setStatus: async (id, status) => {
      await update({ passcode, id, status });
    },
    remove: async (id) => {
      await del({ passcode, id });
    },
  };
  void tick;
  return <>{children(data)}</>;
}

function DemoAdmin({ filter, children }: { filter: Filter; children: (d: AdminData) => React.ReactNode }) {
  return <>{children(useDemoAdmin(filter))}</>;
}

class AdminErrorBoundary extends React.Component<{ children: React.ReactNode; onError: (m: string) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error.message.replace(/^.*Uncaught Error:\s*/, "").split("\n")[0]);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function AdminScreen() {
  const convexOn = isConvexConfigured();
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(!convexOn);
  const [filter, setFilter] = useState<Filter>("all");
  const [authError, setAuthError] = useState<string | null>(null);

  const renderBody = (d: AdminData) => {
    const stats = computeStats(d.leads);
    return (
      <>
        <View style={styles.kpis}>
          {[
            ["Shown", stats.total],
            ["Last 24h", stats.last24h],
            ["Qualified", stats.byStatus.qualified],
            ["Won", stats.byStatus.won],
          ].map(([label, value]) => (
            <View key={String(label)} style={styles.kpi}>
              <Text style={styles.kpiLabel}>{label}</Text>
              <Text style={styles.kpiValue}>{value}</Text>
            </View>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {(["all", ...LEAD_STATUSES] as const).map((s) => (
            <Pressable key={s} onPress={() => setFilter(s)} style={[styles.filter, filter === s && styles.filterActive]}>
              <Text style={[styles.filterText, filter === s && styles.filterTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
        {d.loading && <Text style={styles.muted}>Loading leads…</Text>}
        {!d.loading && d.leads.length === 0 && <Text style={styles.muted}>No leads yet. Submit the form on the Home tab.</Text>}
        {d.leads.map((lead) => (
          <View key={lead.id} style={styles.lead}>
            <View style={styles.leadHead}>
              <Text style={styles.leadName}>{lead.name}</Text>
              <Text style={styles.badge}>{lead.status}</Text>
            </View>
            <Text style={styles.leadMeta}>
              {lead.email}
              {lead.company ? ` · ${lead.company}` : ""}
              {lead.phone ? ` · ${lead.phone}` : ""}
            </Text>
            <Text style={styles.leadMeta}>
              {lead.projectType}
              {lead.budget ? ` · ${lead.budget}` : ""} · {new Date(lead.createdAt).toLocaleString()}
            </Text>
            <Text style={styles.leadMsg}>{lead.message}</Text>
            <View style={styles.actions}>
              {LEAD_STATUSES.filter((s) => s !== lead.status).map((s) => (
                <Pressable key={s} onPress={() => d.setStatus(lead.id, s)} style={styles.action}>
                  <Text style={styles.actionText}>→ {s}</Text>
                </Pressable>
              ))}
              <Pressable onPress={() => d.remove(lead.id)} style={[styles.action, styles.actionDanger]}>
                <Text style={[styles.actionText, { color: Brand.danger }]}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </>
    );
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.kicker}>CLUTCHSCALE ADMIN</Text>
          <Text style={styles.h1}>Leads Pipeline</Text>
          {!convexOn && <Text style={styles.notice}>Local demo mode — leads are stored on this device. Set EXPO_PUBLIC_CONVEX_URL for the shared Convex pipeline.</Text>}

          {convexOn && !unlocked ? (
            <View style={styles.login}>
              <Text style={styles.muted}>Enter the admin passcode (ADMIN_PASSCODE on your Convex deployment).</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="Admin passcode"
                placeholderTextColor={Brand.textSubtle}
                value={passcode}
                onChangeText={setPasscode}
              />
              {authError && <Text style={styles.error}>{authError}</Text>}
              <Pressable
                style={styles.button}
                onPress={() => {
                  setAuthError(null);
                  setUnlocked(true);
                }}>
                <Text style={styles.buttonText}>Unlock</Text>
              </Pressable>
            </View>
          ) : convexOn ? (
            <AdminErrorBoundary
              onError={(m) => {
                setAuthError(m);
                setUnlocked(false);
              }}>
              <ConvexAdmin passcode={passcode} filter={filter}>
                {renderBody}
              </ConvexAdmin>
            </AdminErrorBoundary>
          ) : (
            <DemoAdmin filter={filter}>{renderBody}</DemoAdmin>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.bg },
  safe: { flex: 1 },
  content: { padding: 20, paddingTop: Platform.OS === "web" ? 84 : 20, gap: 12, width: "100%", maxWidth: MaxContentWidth, alignSelf: "center" },
  kicker: { color: Brand.teal, fontSize: 12, letterSpacing: 1.2 },
  h1: { color: Brand.text, fontSize: 30, fontWeight: "800" },
  notice: { color: Brand.warning, backgroundColor: "rgba(252,211,77,0.1)", padding: 10, borderRadius: 10, fontSize: 13 },
  login: { backgroundColor: Brand.surface, borderColor: Brand.border, borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  input: { backgroundColor: Brand.bg, borderColor: Brand.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: Brand.text },
  error: { color: Brand.danger },
  button: { backgroundColor: Brand.lime, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  buttonText: { color: Brand.ink, fontWeight: "700" },
  kpis: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  kpi: { flexGrow: 1, flexBasis: 120, backgroundColor: Brand.surface, borderColor: Brand.border, borderWidth: 1, borderRadius: 14, padding: 12 },
  kpiLabel: { color: Brand.textSubtle, fontSize: 11, textTransform: "uppercase" },
  kpiValue: { color: Brand.text, fontSize: 26, fontWeight: "800" },
  filters: { gap: 8, paddingVertical: 4 },
  filter: { borderColor: Brand.border, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  filterActive: { borderColor: Brand.lime },
  filterText: { color: Brand.textMuted, textTransform: "capitalize" },
  filterTextActive: { color: Brand.lime },
  muted: { color: Brand.textMuted },
  lead: { backgroundColor: Brand.surface, borderColor: Brand.border, borderWidth: 1, borderRadius: 16, padding: 14, gap: 6 },
  leadHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  leadName: { color: Brand.text, fontWeight: "700", fontSize: 16 },
  badge: { color: Brand.teal, textTransform: "capitalize", fontSize: 12 },
  leadMeta: { color: Brand.textMuted, fontSize: 12 },
  leadMsg: { color: Brand.text, fontSize: 14 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  action: { borderColor: Brand.border, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  actionDanger: { borderColor: "rgba(251,113,133,0.4)" },
  actionText: { color: Brand.textMuted, fontSize: 12, textTransform: "capitalize" },
});
