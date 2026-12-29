import { ConvexReactClient } from "convex/react";
import { anyApi } from "convex/server";

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL ?? "";

export function isConvexConfigured(): boolean {
  return /^https:\/\//.test(convexUrl) && !convexUrl.includes("your-deployment");
}

export const convex = isConvexConfigured() ? new ConvexReactClient(convexUrl, { unsavedChangesWarning: false }) : null;

/** Untyped function references so the app typechecks before `convex/_generated` exists. */
export const api = anyApi;
