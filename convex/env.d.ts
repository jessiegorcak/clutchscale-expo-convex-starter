// Convex functions run in the Convex runtime, which exposes `process.env`.
declare const process: { env: Record<string, string | undefined> };
