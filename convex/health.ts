import { queryGeneric as query } from "convex/server";

/** Lightweight ping used by /api/health on the web build and Master Brain monitoring. */
export const ping = query({
  args: {},
  handler: async (ctx) => {
    const latest = await ctx.db.query("leads").order("desc").first();
    return { ok: true, latestLeadAt: latest?.createdAt ?? null, timestamp: Date.now() };
  },
});
