import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const leadStatus = v.union(
  v.literal("new"),
  v.literal("contacted"),
  v.literal("qualified"),
  v.literal("won"),
  v.literal("archived"),
);

export default defineSchema({
  leads: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    projectType: v.string(),
    budget: v.optional(v.string()),
    message: v.string(),
    status: leadStatus,
    notes: v.optional(v.string()),
    source: v.optional(v.string()),
    platform: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_created_at", ["createdAt"])
    .index("by_email", ["email"]),

  pushTokens: defineTable({
    token: v.string(),
    platform: v.string(),
    createdAt: v.number(),
  }).index("by_token", ["token"]),
});
