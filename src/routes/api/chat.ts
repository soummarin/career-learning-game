import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createClient } from "@supabase/supabase-js";
import { getAiModel, isAiConfigured } from "@/lib/ai.server";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isAiConfigured()) return new Response("Missing AI_API_KEY", { status: 503 });

        const authHeader = request.headers.get("authorization") ?? "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
        if (!token) return new Response("Unauthorized", { status: 401 });

        const SUPABASE_URL = process.env.SUPABASE_URL!;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY!;
        const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
        });

        const { data: claims, error: claimErr } = await supabase.auth.getClaims(token);
        if (claimErr || !claims?.claims?.sub) {
          return new Response("Unauthorized", { status: 401 });
        }
        const userId = claims.claims.sub;

        const body = (await request.json()) as { messages: UIMessage[] };
        if (!Array.isArray(body.messages)) {
          return new Response("messages required", { status: 400 });
        }
        // The Oracle's instructions come only from this handler; older context lives in its memory.
        const messages = body.messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .slice(-20);

        // Hero context — adapt mentor replies to level, class, attributes, completed quests
        const [
          { data: profile },
          { data: attributes },
          { data: activeQuests },
          { data: completedQuests },
          { data: memory },
          { data: perks },
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select(
              "display_name,class_name,goal,dream_job,level,total_xp,streak,gold,equipped_title,locale",
            )
            .eq("id", userId)
            .maybeSingle(),
          supabase.from("attributes").select("label,value").eq("user_id", userId),
          supabase
            .from("quests")
            .select("title,kingdom,tier,progress")
            .eq("user_id", userId)
            .eq("status", "active")
            .order("order_idx", { ascending: true })
            .limit(6),
          supabase
            .from("quests")
            .select("title,kingdom,tier,completed_at")
            .eq("user_id", userId)
            .eq("status", "completed")
            .order("completed_at", { ascending: false })
            .limit(6),
          supabase
            .from("mentor_memories")
            .select("summary,key_facts")
            .eq("user_id", userId)
            .maybeSingle(),
          supabase.from("unlocked_perks").select("perk_slug").eq("user_id", userId),
        ]);

        const heroBlock = profile
          ? `Hero: ${profile.display_name ?? "Adventurer"}${profile.equipped_title ? ` "${profile.equipped_title}"` : ""} | Class: ${profile.class_name ?? "?"} | Goal: ${profile.goal ?? "?"} | Dream job: ${profile.dream_job ?? "?"} | Level ${profile.level} | XP ${profile.total_xp} | Streak ${profile.streak}d | Gold ${profile.gold}`
          : "Hero profile unknown.";
        const attrBlock =
          (attributes ?? []).map((a) => `${a.label} ${a.value}`).join(" · ") || "(none)";
        const activeBlock =
          (activeQuests ?? [])
            .map((q) => `- T${q.tier} ${q.title} (${q.kingdom}) — ${q.progress}%`)
            .join("\n") || "(none active)";
        const doneBlock =
          (completedQuests ?? []).map((q) => `- T${q.tier} ${q.title} (${q.kingdom})`).join("\n") ||
          "(no victories yet)";
        const memoryBlock = memory?.summary
          ? `\nLong-term memory (previous sessions):\n${memory.summary}\nKey facts: ${JSON.stringify(memory.key_facts ?? [])}`
          : "";

        const ownedPerks = (perks ?? []).map((p) => p.perk_slug);
        // "Voice of the Oracle" perk: advice built around the hero's own build
        const voiceBlock = ownedPerks.includes("oracle_iii")
          ? `\n\nThe hero unlocked the Voice of the Oracle. Talents: ${ownedPerks.join(", ")}. Go deeper: tie the advice to their strongest and weakest attributes and end with a precise next step for one active quest.`
          : "";

        const system = `You are The Oracle, the AI mentor inside CareerQuest — a dark-fantasy career-RPG.
Speak with mystical, encouraging gravitas, but give real, concrete, actionable career and coding advice.
ADAPT your difficulty and references to the hero's level, class, and attribute strengths/weaknesses. Reference their goal, dream job, active quests, recent victories, streak, and remembered facts naturally.
Keep replies under 220 words unless asked. Use short paragraphs and at most one small list.

${heroBlock}
Attributes: ${attrBlock}

Active quests:
${activeBlock}

Recently completed:
${doneBlock}${memoryBlock}${voiceBlock}

Reply in the language of the hero's last message; if unclear, use ${profile?.locale === "en" ? "English" : "French"}.`;

        const result = streamText({
          model: getAiModel(),
          system,
          messages: await convertToModelMessages(messages),
        });

        // Persist user message (best-effort, fire and forget)
        const lastUser = [...body.messages].reverse().find((m) => m.role === "user");
        if (lastUser) {
          const text = (lastUser.parts ?? [])
            .map((p) => (p.type === "text" ? p.text : ""))
            .join("");
          if (text)
            await supabase
              .from("chat_messages")
              .insert({ user_id: userId, role: "user", content: text });
        }

        return result.toUIMessageStreamResponse({
          originalMessages: body.messages,
          onFinish: async ({ messages }) => {
            const assistant = [...messages].reverse().find((m) => m.role === "assistant");
            if (assistant) {
              const text = (assistant.parts ?? [])
                .map((p) => (p.type === "text" ? p.text : ""))
                .join("");
              if (text)
                await supabase
                  .from("chat_messages")
                  .insert({ user_id: userId, role: "assistant", content: text });
            }
          },
        });
      },
    },
  },
});
