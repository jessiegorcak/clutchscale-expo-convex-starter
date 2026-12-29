import AsyncStorage from "@react-native-async-storage/async-storage";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "archived"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  projectType: string;
  budget?: string;
  message: string;
  status: LeadStatus;
  createdAt: number;
}

export interface LeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  projectType: string;
  budget?: string;
  message: string;
}

export function validateLeadInput(input: LeadInput): string | null {
  if (input.name.trim().length < 2) return "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return "Please enter a valid email address.";
  if (input.message.trim().length < 5) return "Please tell us a little about your project.";
  return null;
}

/** Local demo store used when EXPO_PUBLIC_CONVEX_URL is not configured. */
const KEY = "clutchscale_expo_demo_leads";

export async function loadDemoLeads(): Promise<Lead[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Lead[]) : [];
  } catch {
    return [];
  }
}

async function saveDemoLeads(leads: Lead[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(leads));
}

export async function addDemoLead(input: LeadInput): Promise<Lead> {
  const lead: Lead = {
    id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...input,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    status: "new",
    createdAt: Date.now(),
  };
  const all = await loadDemoLeads();
  all.unshift(lead);
  await saveDemoLeads(all);
  return lead;
}

export async function setDemoLeadStatus(id: string, status: LeadStatus) {
  const all = await loadDemoLeads();
  await saveDemoLeads(all.map((l) => (l.id === id ? { ...l, status } : l)));
}

export async function removeDemoLead(id: string) {
  const all = await loadDemoLeads();
  await saveDemoLeads(all.filter((l) => l.id !== id));
}

export function computeStats(leads: Lead[]) {
  const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  for (const l of leads) byStatus[l.status] += 1;
  const dayAgo = Date.now() - 86400000;
  return { total: leads.length, last24h: leads.filter((l) => l.createdAt >= dayAgo).length, byStatus };
}
