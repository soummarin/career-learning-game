import { generateObject, NoObjectGeneratedError } from "ai";
import type { z } from "zod";
import { getAiModel } from "@/lib/ai.server";

/** Return only complete, schema-valid output, so callers never replace saved progress with a partial one. */
export async function generateStructured<T>(
  schema: z.ZodType<T>,
  system: string,
  prompt: string,
): Promise<T> {
  const model = getAiModel();
  try {
    const { object } = await generateObject({ model, schema, system, prompt });
    return object as T;
  } catch (error) {
    console.error("[ai] structured generation failed", error);
    throw new Error(
      NoObjectGeneratedError.isInstance(error)
        ? "La génération est incomplète. Ton parcours existant est conservé ; tu peux réessayer."
        : "L’Oracle est indisponible. Ton parcours existant est conservé ; réessaie dans un instant.",
    );
  }
}
