import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_MODEL = "gemini-3-flash-preview";

export function isAiConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

/** Chat model from any OpenAI-compatible provider. Env is read per request, not at import time. */
export function getAiModel() {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey)
    throw new Error("L’Oracle n’est pas configuré : la variable AI_API_KEY est absente.");
  const provider = createOpenAICompatible({
    name: "careerquest",
    baseURL: process.env.AI_BASE_URL || DEFAULT_BASE_URL,
    apiKey,
    supportsStructuredOutputs: true,
  });
  return provider(process.env.AI_MODEL || DEFAULT_MODEL);
}
