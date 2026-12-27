import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateStructured } from "@/lib/structured-generation.server";

const KINGDOM_BY_GOAL: Record<string, string> = {
  "Fullstack Slayer": "Frontend Kingdom",
  "AI Engineer": "AI Empire",
  "Cybersecurity Sentinel": "Cybersecurity Realm",
  "Data Sage": "Data Continent",
  "Cloud Architect": "Cloud Kingdom",
  "Game Dev Artisan": "Game Dev Land",
};

const KINGDOMS = Object.values(KINGDOM_BY_GOAL) as [string, ...string[]];

const QuestSchema = z.object({
  title: z.string(),
  description: z.string(),
  kingdom: z.enum(KINGDOMS),
  tier: z.enum(["I", "II", "III", "IV", "V"]),
  xp_reward: z.number().int().min(50).max(3000),
  due_label: z.string(),
});

const RoadmapSchema = z.object({
  summary: z.string(),
  quests: z.array(QuestSchema).min(6).max(12),
});

export const generateRoadmap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ regenerate: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name,class_name,goal,dream_job,level,locale")
      .eq("id", userId)
      .maybeSingle();
    if (!profile?.goal) throw new Error("Set a goal first");

    const fallbackKingdom = KINGDOM_BY_GOAL[profile.goal] ?? "Frontend Kingdom";

    const roadmap = await generateStructured(
      RoadmapSchema,
      "You are the Oracle of CareerQuest, an AI career mentor who designs personalized RPG-style learning roadmaps. Each quest is a concrete real-world learning or building task. Return 8-10 quests. Mix tiers: ~3 tier I (warm-up daily), ~3 tier II (weekly), ~2 tier III (project), ~1 tier IV (capstone). Set xp_reward 100-2500 based on tier. due_label like 'Today', '2 days', 'This week'. kingdom should match the goal domain.",
      `Hero: ${profile.display_name ?? "Adventurer"} (Level ${profile.level}, class: ${profile.class_name ?? "Adventurer"}). Goal: become a ${profile.goal}. Dream job: ${profile.dream_job ?? "unspecified"}. Default kingdom: ${fallbackKingdom}. Design their next 8-10 quests, starting from where a Level ${profile.level} hero realistically is. Make titles dramatic and RPG-flavored but the task itself is real (e.g. "Forge a REST API of Whispers" = build a small CRUD API). Write every text in ${profile.locale === "en" ? "English" : "French"}.`,
    );

    if (data.regenerate) {
      const { error: deleteError } = await supabase
        .from("quests")
        .delete()
        .eq("user_id", userId)
        .eq("source", "ai")
        .eq("status", "active");
      if (deleteError) throw new Error(deleteError.message);
    }

    await supabase.from("roadmaps").insert({
      user_id: userId,
      goal: profile.goal,
      summary: roadmap.summary,
    });

    const rows = roadmap.quests.map((q, idx) => ({
      user_id: userId,
      title: q.title,
      description: q.description,
      kingdom: q.kingdom || fallbackKingdom,
      tier: q.tier,
      xp_reward: q.xp_reward,
      due_label: q.due_label,
      source: "ai",
      status: "active",
      progress: 0,
      order_idx: idx,
    }));
    const { error } = await supabase.from("quests").insert(rows);
    if (error) throw new Error(error.message);

    return { ok: true, count: rows.length, summary: roadmap.summary };
  });
