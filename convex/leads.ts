import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";
import { leadStatus } from "./schema";

const STATUSES = ["new", "contacted", "qualified", "won", "archived"] as const;
type LeadStatus = (typeof STATUSES)[number];

/** Public: called from the mobile / web lead form. */
export const submitLead = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    projectType: v.string(),
    budget: v.optional(v.string()),
    message: v.string(),
    source: v.optional(v.string()),
    platform: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    const message = args.message.trim();
    if (name.length < 2) throw new Error("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Please enter a valid email address.");
    if (message.length < 5) throw new Error("Please tell us a little about your project.");
    const now = Date.now();
    const id = await ctx.db.insert("leads", {
      name,
      email,
      phone: args.phone?.trim() || undefined,
      company: args.company?.trim() || undefined,
      projectType: args.projectType.trim() || "General Inquiry",
      budget: args.budget?.trim() || undefined,
      message,
      status: "new",
      notes: "",
      source: args.source || "mobile-app",
      platform: args.platform,
      createdAt: now,
      updatedAt: now,
    });
    return { id, status: "new" as const };
  },
});

/**
 * Admin gate: the admin screen sends ADMIN_PASSCODE, which must match the
 * ADMIN_PASSCODE environment variable set on the Convex deployment
 * (`npx convex env set ADMIN_PASSCODE ...`). If unset, admin reads are allowed
 * only while ALLOW_OPEN_ADMIN=true (local development).
 */
function assertAdmin(passcode: string | undefined) {
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected) {
    if (process.env.ALLOW_OPEN_ADMIN === "true") return;
    throw new Error("Admin is locked: set ADMIN_PASSCODE on the Convex deployment.");
  }
  if (!passcode || passcode !== expected) throw new Error("Invalid admin passcode.");
}

export const listLeads = query({
  args: {
    passcode: v.optional(v.string()),
    status: v.optional(v.union(v.literal("all"), leadStatus)),
  },
  handler: async (ctx, args) => {
    assertAdmin(args.passcode);
    if (args.status && args.status !== "all") {
      const status = args.status as LeadStatus;
      return await ctx.db
        .query("leads")
        .withIndex("by_status", (q) => q.eq("status", status))
        .order("desc")
        .collect();
    }
    return await ctx.db.query("leads").withIndex("by_created_at").order("desc").collect();
  },
});

export const updateLeadStatus = mutation({
  args: {
    passcode: v.optional(v.string()),
    id: v.id("leads"),
    status: leadStatus,
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    assertAdmin(args.passcode);
    await ctx.db.patch(args.id, {
      status: args.status,
      ...(args.notes !== undefined ? { notes: args.notes } : {}),
      updatedAt: Date.now(),
    });
    return { ok: true };
  },
});

export const deleteLead = mutation({
  args: { passcode: v.optional(v.string()), id: v.id("leads") },
  handler: async (ctx, args) => {
    assertAdmin(args.passcode);
    await ctx.db.delete(args.id);
    return { ok: true };
  },
});

export const getLeadStats = query({
  args: { passcode: v.optional(v.string()) },
  handler: async (ctx, args) => {
    assertAdmin(args.passcode);
    const all = await ctx.db.query("leads").collect();
    const byStatus: Record<LeadStatus, number> = { new: 0, contacted: 0, qualified: 0, won: 0, archived: 0 };
    const dayAgo = Date.now() - 86400000;
    let last24h = 0;
    for (const lead of all) {
      byStatus[lead.status as LeadStatus] += 1;
      if (lead.createdAt >= dayAgo) last24h += 1;
    }
    return { total: all.length, last24h, byStatus };
  },
});
