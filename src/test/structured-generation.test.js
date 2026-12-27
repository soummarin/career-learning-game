import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";
import { generateStructured } from "../lib/structured-generation.server.ts";

const schema = z.object({ quests: z.array(z.object({ title: z.string() })).min(1) });
const reply = (content) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content } }],
      }),
    ),
  );
const generate = () => generateStructured(schema, "Career mentor", "My next task");

beforeEach(() => {
  vi.stubEnv("AI_API_KEY", "test-key");
  vi.stubEnv("AI_BASE_URL", "https://ai.test/v1");
  vi.stubEnv("AI_MODEL", "test-model");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Validated career generation", () => {
  test("returns validated quests from the configured provider", async () => {
    reply('{"quests":[{"title":"Build an API"}]}');
    expect(await generate()).toEqual({ quests: [{ title: "Build an API" }] });
    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toBe("https://ai.test/v1/chat/completions");
    expect(JSON.parse(init.body)).toMatchObject({
      model: "test-model",
      response_format: { type: "json_schema" },
    });
  });
  test("rejects incomplete output instead of returning partial saved work", async () => {
    reply('{"quests":[');
    await expect(generate()).rejects.toThrow("Ton parcours existant est conservé");
  });
  test("rejects output without the required quests", async () => {
    reply('{"quests":[]}');
    await expect(generate()).rejects.toThrow("Ton parcours existant est conservé");
  });
  test("explains a missing API key", async () => {
    vi.stubEnv("AI_API_KEY", "");
    await expect(generate()).rejects.toThrow("AI_API_KEY");
  });
});
