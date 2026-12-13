// SOURCE: adapted as-is from adopt/cephalization-phoenix-jev-example/src/instrumentation.ts (MIT)
// Changes: env gate (no SDK load when Phoenix unconfigured), telemetry registration, globalThis guard.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const endpoint = process.env.PHOENIX_COLLECTOR_ENDPOINT || "";
  if (!endpoint) return;
  const g = globalThis as { __phoenixRegistered?: boolean };
  if (g.__phoenixRegistered) return;
  g.__phoenixRegistered = true;
  const [{ register: registerPhoenix }, { OpenTelemetry }, { registerTelemetry }] = await Promise.all([
    import("@arizeai/phoenix-otel"),
    import("@ai-sdk/otel"),
    import("ai"),
  ]);
  registerPhoenix({
    projectName: process.env.PHOENIX_PROJECT_NAME || "family-travel-copilot",
    url: endpoint,
    apiKey: process.env.PHOENIX_API_KEY || undefined,
    batch: true,
  });
  registerTelemetry(new OpenTelemetry({ agentSpanName: "functionId" }));
  const { startMonitorLoop } = await import("@/lib/server/agent/monitor");
  startMonitorLoop();
}
