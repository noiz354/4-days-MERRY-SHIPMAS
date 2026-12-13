// SOURCE: adapted as-is from adopt/devyanshyadav-librenote-ai/src/lib/ai/generate-structured-output.ts:30-90 (MIT)
// Dropped: retryAsync / extractJsonMiddleware / json-repair. Budget per functionId (B3-01 table).
import { generateText, Output, stepCountIs, type LanguageModelUsage, type ToolSet } from "ai";
import type { z } from "zod";
import { ApiError } from "@/lib/server/errors";
import { getTextModel, getVisionModel } from "@/lib/server/agent/model";

export type Budget = { timeout: { totalMs: number; stepMs: number; toolMs?: number }; maxOutputTokens: number; temperature: number };
export const BUDGETS: Record<string, Budget> = {
  "voice-setup": { timeout: { totalMs: 12000, stepMs: 12000 }, maxOutputTokens: 800, temperature: 0 },
  "voice-trip": { timeout: { totalMs: 20000, stepMs: 8000, toolMs: 4000 }, maxOutputTokens: 500, temperature: 0.3 },
  vision: { timeout: { totalMs: 20000, stepMs: 20000 }, maxOutputTokens: 800, temperature: 0 },
  planner: { timeout: { totalMs: 30000, stepMs: 15000 }, maxOutputTokens: 2000, temperature: 0 },
  flashback: { timeout: { totalMs: 15000, stepMs: 15000 }, maxOutputTokens: 1000, temperature: 0 },
  debrief: { timeout: { totalMs: 15000, stepMs: 15000 }, maxOutputTokens: 1000, temperature: 0 },
  "brain-dump": { timeout: { totalMs: 15000, stepMs: 15000 }, maxOutputTokens: 600, temperature: 0 },
};

export type AgentRun<O> = {
  functionId: string;
  schema: z.ZodType<O>;
  system: string;
  prompt: string;
  tools?: ToolSet;
  maxSteps?: number;
  vision?: boolean;
  hasMedia?: boolean;
};

export type AgentResult<O> = { output: O; actions: unknown[]; usage: LanguageModelUsage; toolNames: string[] };

export async function runAgent<O>(run: AgentRun<O>): Promise<AgentResult<O>> {
  const budget = BUDGETS[run.functionId] ?? BUDGETS["voice-trip"] as Budget;
  const started = Date.now();
  const model = run.vision ? getVisionModel() : getTextModel();
  const withFallback = Boolean(run.tools) || true; // ai-fallback internal: SDK retries off
  let result;
  try {
    result = await generateText({
      model: model as never,
      output: Output.object({ schema: run.schema }),
      system: run.system,
      prompt: run.prompt,
      tools: run.tools,
      stopWhen: stepCountIs(run.maxSteps ?? 5),
      maxRetries: withFallback ? 0 : 1,
      timeout: budget.timeout,
      maxOutputTokens: budget.maxOutputTokens,
      temperature: budget.temperature,
      ...(run.functionId === "voice-trip" ? { parallelToolCalls: true } : {}),
      telemetry: {
        functionId: run.functionId,
        isEnabled: true,
        recordInputs: !(run.vision || run.hasMedia),
        recordOutputs: true,
      },
    });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(502, "AI_BAD_OUTPUT", "Model tidak menghasilkan output terstruktur.");
  }
  if (result.output == null) {
    throw new ApiError(502, "AI_BAD_OUTPUT", "Model tidak menghasilkan output terstruktur.");
  }
  const toolNames = result.toolResults.map((t) => t.toolName);
  console.log(`[agent] ${run.functionId} ${Date.now() - started}ms finish=${result.finishReason} tools=${toolNames.join(",") || "-"}`);
  return {
    output: result.output as O,
    actions: result.toolResults,
    usage: result.usage,
    toolNames,
  };
}
