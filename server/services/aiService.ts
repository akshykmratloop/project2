import OpenAI from "openai";
import { AIUsageLog } from "@shared/schema.js";
import { recordUsage } from "./usageService.ts";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const MODEL_PRICING: Record<string, number> = {
  "gpt-4o": 0.0000025,
  "gpt-4o-mini": 0.00000015,
  "gpt-4.1": 0.000002,
  "gpt-4.1-mini": 0.0000004,
  "gpt-4.1-nano": 0.0000001,
  "gpt-5.1": 0.000005,
  "o3-mini": 0.0000011,
};

export async function callAI(tenantId: string, model: string, messages: any[], options: any = {}) {
  const response = await openai.chat.completions.create({
    model,
    messages,
    ...options,
  });

  const tokens = response.usage?.total_tokens || 0;
  const cost = tokens * (MODEL_PRICING[model] || 0.000002);

  await AIUsageLog.create({
    tenantId,
    modelUsed: model,
    tokensUsed: tokens,
    estimatedCost: cost,
    conversationId: options.conversationId || null,
  }).catch(() => {});

  await recordUsage(tenantId, "AI_CALL", 1).catch(() => {});

  return response;
}

export async function callAIStream(tenantId: string, model: string, messages: any[], options: any = {}) {
  const stream = await openai.chat.completions.create({
    model,
    messages,
    stream: true,
    stream_options: { include_usage: true },
    ...options,
  });

  let totalTokens = 0;
  const conversationId = options.conversationId || null;

  const wrappedStream = (async function* () {
    for await (const chunk of stream) {
      if (chunk.usage) {
        totalTokens = chunk.usage.total_tokens || 0;
      }
      yield chunk;
    }

    const cost = totalTokens * (MODEL_PRICING[model] || 0.000002);

    await AIUsageLog.create({
      tenantId,
      modelUsed: model,
      tokensUsed: totalTokens,
      estimatedCost: cost,
      conversationId,
    }).catch(() => {});

    await recordUsage(tenantId, "AI_CALL", 1).catch(() => {});
  })();

  return wrappedStream;
}
