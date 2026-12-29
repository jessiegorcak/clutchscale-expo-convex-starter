/**
 * GET /api/health — served by the Expo Router web/server build (EAS Hosting, or any Node host).
 * Reports whether the Convex backend is configured and reachable.
 */
export async function GET() {
  const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL ?? "";
  let database: "ready" | "unconfigured" | "error" = "unconfigured";
  if (/^https:\/\//.test(convexUrl) && !convexUrl.includes("your-deployment")) {
    try {
      const res = await fetch(`${convexUrl.replace(/\/$/, "")}/api/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: "health:ping", args: {}, format: "json" }),
      });
      const body = (await res.json().catch(() => ({}))) as { status?: string };
      database = res.ok && body.status === "success" ? "ready" : "error";
    } catch {
      database = "error";
    }
  }
  const ok = database !== "error";
  return Response.json(
    {
      ok,
      status: ok ? "healthy" : "degraded",
      stack: "expo-react-native-convex",
      database,
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
