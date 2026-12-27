import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { isAiConfigured } from "@/lib/ai.server";
import { generateStructured } from "@/lib/structured-generation.server";

const MemorySchema = z.object({ summary: z.string(), key_facts: z.array(z.string()) });
/** New messages needed before the Oracle rewrites its memory (three exchanges). */
const MEMORY_INTERVAL = 6;

export const summarizeMentorSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    if (!isAiConfigured()) return { updated: false };

    const [{ count }, { data: existing }] = await Promise.all([
      supabase
        .from("chat_messages")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId),
      supabase
        .from("mentor_memories")
        .select("summary,key_facts,message_count")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);
    const total = count ?? 0;
    if (total - (existing?.message_count ?? 0) < MEMORY_INTERVAL) return { updated: false };

    const { data: msgs } = await supabase
      .from("chat_messages")
      .select("role,content,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);
    const transcript = [...(msgs ?? [])]
      .reverse()
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n");

    const memory = await generateStructured(
      MemorySchema,
      "Tu es l'archiviste de l'Oracle. Résume la session mentor : summary (2 phrases max) et key_facts (3 à 5 faits clés à retenir : objectifs, blocages, préférences, technos). Écris dans la langue du héros.",
      `Mémoire existante:\n${existing?.summary ?? "(vide)"}\n\nFaits existants:\n${JSON.stringify(existing?.key_facts ?? [])}\n\nNouvelle session:\n${transcript}\n\nFusionne et renvoie la mémoire mise à jour.`,
    );

    const { error } = await supabase.from("mentor_memories").upsert({
      user_id: userId,
      summary: memory.summary.slice(0, 600),
      key_facts: memory.key_facts.slice(0, 8),
      message_count: total,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { updated: true };
  });

export const getChatHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("chat_messages")
      .select("id,role,content")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(40);
    if (error) throw new Error(error.message);
    return (data ?? []).reverse();
  });

export const clearMentorMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    for (const table of ["mentor_memories", "chat_messages"] as const) {
      const { error } = await context.supabase.from(table).delete().eq("user_id", context.userId);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const getMentorMemory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("mentor_memories")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();
    return data;
  });
