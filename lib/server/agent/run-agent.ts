// SOURCE: adapted as-is from adopt/devyanshyadav-librenote-ai/src/lib/ai/generate-structured-output.ts:30-90 (MIT)
// Extended: multimodal attachments (ImagePart / FilePart) + live telemetry recording for Demo Drawer.
import {
  generateText,
  Output,
  stepCountIs,
  type FilePart,
  type ImagePart,
  type LanguageModelUsage,
  type ModelMessage,
  type TextPart,
  type ToolSet,
} from "ai";
import type { z } from "zod";
import { ApiError } from "@/lib/server/errors";
import { getTextModel, getVisionModel, primaryProviderName } from "@/lib/server/agent/model";
import { recordAgentTrace } from "@/lib/server/agent/telemetry";

export type Budget = {
  timeout: { totalMs: number; stepMs: number; toolMs?: number };
  maxOutputTokens: number;
  temperature: number;
};

export const BUDGETS: Record<string, Budget> = {
  "voice-setup": { timeout: { totalMs: 18000, stepMs: 18000 }, maxOutputTokens: 900, temperature: 0 },
  "voice-trip": { timeout: { totalMs: 22000, stepMs: 10000, toolMs: 4000 }, maxOutputTokens: 600, temperature: 0.2 },
  vision: { timeout: { totalMs: 25000, stepMs: 25000 }, maxOutputTokens: 1000, temperature: 0 },
  planner: { timeout: { totalMs: 30000, stepMs: 15000 }, maxOutputTokens: 2000, temperature: 0 },
  flashback: { timeout: { totalMs: 15000, stepMs: 15000 }, maxOutputTokens: 1000, temperature: 0 },
  debrief: { timeout: { totalMs: 15000, stepMs: 15000 }, maxOutputTokens: 1000, temperature: 0 },
  "brain-dump": { timeout: { totalMs: 15000, stepMs: 15000 }, maxOutputTokens: 900, temperature: 0 },
  eval: { timeout: { totalMs: 12000, stepMs: 12000 }, maxOutputTokens: 200, temperature: 0 },
};

export type AgentAttachment =
  | { kind: "image"; data: string; mediaType: string }
  | { kind: "file"; data: string; mediaType: string };

export type AgentRun<O> = {
  functionId: string;
  schema: z.ZodType<O>;
  system: string;
  prompt: string;
  attachments?: AgentAttachment[];
  tools?: ToolSet;
  maxSteps?: number;
  vision?: boolean;
  hasMedia?: boolean;
};

export type AgentResult<O> = {
  output: O;
  actions: unknown[];
  usage: LanguageModelUsage;
  toolNames: string[];
  latencyMs: number;
  provider: string;
};

export function buildMultimodalMessages(
  prompt: string,
  attachments: AgentAttachment[],
): ModelMessage[] {
  const parts: Array<TextPart | ImagePart | FilePart> = [
    { type: "text", text: prompt },
  ];
  for (const att of attachments) {
    if (att.kind === "image") {
      parts.push({ type: "image", image: att.data, mediaType: att.mediaType });
    } else {
      parts.push({ type: "file", data: att.data, mediaType: att.mediaType });
    }
  }
  return [{ role: "user", content: parts }];
}

export async function runAgent<O>(run: AgentRun<O>): Promise<AgentResult<O>> {
  const budget = BUDGETS[run.functionId] ?? (BUDGETS["voice-trip"] as Budget);
  const started = Date.now();
  const provider = primaryProviderName();
  const hasAttachments = Boolean(run.attachments && run.attachments.length > 0);
  const hasMedia = Boolean(run.vision || run.hasMedia || hasAttachments);
  const model = run.vision ? getVisionModel() : getTextModel();
  const promptOrMessages =
    hasAttachments && run.attachments
      ? { messages: buildMultimodalMessages(run.prompt, run.attachments) }
      : { prompt: run.prompt };

  let result;
  try {
    result = await generateText({
      model: model as never,
      output: Output.object({ schema: run.schema }),
      system: run.system,
      ...promptOrMessages,
      tools: run.tools,
      stopWhen: stepCountIs(run.maxSteps ?? 5),
      maxRetries: 0,
      timeout: budget.timeout,
      maxOutputTokens: budget.maxOutputTokens,
      temperature: budget.temperature,
      ...(run.functionId === "voice-trip" ? { parallelToolCalls: true } : {}),
      telemetry: {
        functionId: run.functionId,
        isEnabled: true,
        recordInputs: !hasMedia,
        recordOutputs: true,
      },
    });
  } catch (err) {
    const latencyMs = Date.now() - started;
    recordAgentTrace({
      functionId: run.functionId,
      provider,
      mode: "live",
      latencyMs,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      toolNames: [],
      finishReason: "error",
      hasMedia,
      ok: false,
      note: err instanceof Error ? err.message.slice(0, 140) : "error",
    });
    if (err instanceof ApiError) throw err;
    throw new ApiError(502, "AI_BAD_OUTPUT", "Model tidak menghasilkan output terstruktur.");
  }

  const latencyMs = Date.now() - started;
  if (result.output == null) {
    recordAgentTrace({
      functionId: run.functionId,
      provider,
      mode: "live",
      latencyMs,
      inputTokens: result.usage?.inputTokens ?? 0,
      outputTokens: result.usage?.outputTokens ?? 0,
      totalTokens: result.usage?.totalTokens ?? 0,
      toolNames: result.toolResults.map((t) => t.toolName),
      finishReason: result.finishReason,
      hasMedia,
      ok: false,
      note: "null structured output",
    });
    throw new ApiError(502, "AI_BAD_OUTPUT", "Model tidak menghasilkan output terstruktur.");
  }

  const toolNames = result.toolResults.map((t) => t.toolName);
  const inputTokens = result.usage?.inputTokens ?? 0;
  const outputTokens = result.usage?.outputTokens ?? 0;
  const totalTokens = result.usage?.totalTokens ?? inputTokens + outputTokens;

  recordAgentTrace({
    functionId: run.functionId,
    provider,
    mode: "live",
    latencyMs,
    inputTokens,
    outputTokens,
    totalTokens,
    toolNames,
    finishReason: result.finishReason,
    hasMedia,
    ok: true,
  });

  console.log(
    `[agent] ${run.functionId} ${latencyMs}ms provider=${provider} tokens=${totalTokens} finish=${result.finishReason} tools=${toolNames.join(",") || "-"}`,
  );

  return {
    output: result.output as O,
    actions: result.toolResults,
    usage: result.usage,
    toolNames,
    latencyMs,
    provider,
  };
}
