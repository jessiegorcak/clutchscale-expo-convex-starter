/** GET /api/stats — Master Brain Live Ops Hub telemetry (optionally protected by MASTER_BRAIN_STATS_TOKEN). */
export async function GET(request: Request) {
  const expected = process.env.MASTER_BRAIN_STATS_TOKEN;
  if (expected && request.headers.get("authorization") !== `Bearer ${expected}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL ?? "";
  return Response.json({
    ok: true,
    stack: "expo-react-native-convex",
    convexConfigured: /^https:\/\//.test(convexUrl) && !convexUrl.includes("your-deployment"),
    timestamp: new Date().toISOString(),
  });
}
