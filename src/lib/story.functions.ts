import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { TablesInsert } from "@/integrations/supabase/types";
import { z } from "zod";
import { generateStructured } from "@/lib/structured-generation.server";

const ChapterQuestSchema = z.object({
  title: z.string(),
  description: z.string(),
  tier: z.enum(["I", "II", "III", "IV", "V"]),
  xp_reward: z.number().int().min(80).max(3000),
  due_label: z.string(),
});

const ChapterSchema = z.object({
  title: z.string(),
  narrative: z.string(),
  quests: z.array(ChapterQuestSchema).min(2).max(5),
});

const StorySchema = z.object({
  saga_title: z.string(),
  chapters: z.array(ChapterSchema).min(3).max(7),
});

export type StoryChapterRow = {
  id: string;
  order_idx: number;
  title: string;
  narrative: string;
  status: string;
};

export const generateStory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ regenerate: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name,class_name,goal,dream_job,level,locale")
      .eq("id", userId)
      .maybeSingle();
    if (!profile?.goal) throw new Error("Set a career goal first");

    const { data: attrs } = await supabase
      .from("attributes")
      .select("key,value")
      .eq("user_id", userId);
    const attrStr = (attrs ?? []).map((a) => `${a.key}:${a.value}`).join(", ");

    const story = await generateStructured(
      StorySchema,
      "You are the Loremaster of CareerQuest. Craft a personalized RPG saga (3-7 chapters) that mirrors the hero's real-world career journey. Each chapter has dramatic title, 2-4 sentences of cinematic narrative tying real skills to the story, and 2-5 concrete quests (real learning/building tasks framed as RPG missions). Tiers escalate across chapters. Last chapter is the legendary capstone.",
      `Hero: ${profile.display_name ?? "Adventurer"} — class ${profile.class_name ?? "Adventurer"}, Level ${profile.level}. Career goal: ${profile.goal}. Dream job: ${profile.dream_job ?? "unspecified"}. Attributes: ${attrStr}. Design a saga whose chapters take this hero from current level to dream job. Write every text in ${profile.locale === "en" ? "English" : "French"}.`,
    );

    if (data.regenerate) {
      const { error: questError } = await supabase
        .from("quests")
        .delete()
        .eq("user_id", userId)
        .eq("source", "story")
        .eq("status", "active");
      if (questError) throw new Error(questError.message);
      const { error: chapterError } = await supabase
        .from("story_chapters")
        .delete()
        .eq("user_id", userId);
      if (chapterError) throw new Error(chapterError.message);
    }

    // Insert chapters first
    const chapterInserts = story.chapters.map((c, idx) => ({
      user_id: userId,
      order_idx: idx,
      title: c.title,
      narrative: c.narrative,
      status: idx === 0 ? "unlocked" : "locked",
    }));
    const { data: insertedChapters, error: cErr } = await supabase
      .from("story_chapters")
      .insert(chapterInserts)
      .select("id,order_idx");
    if (cErr) throw new Error(cErr.message);

    // Insert quests per chapter
    const allQuests: TablesInsert<"quests">[] = [];
    story.chapters.forEach((c, ci) => {
      const chapter = insertedChapters?.find((x) => x.order_idx === ci);
      c.quests.forEach((q, qi) => {
        allQuests.push({
          user_id: userId,
          title: q.title,
          description: q.description,
          kingdom: story.saga_title,
          tier: q.tier,
          xp_reward: q.xp_reward,
          due_label: q.due_label,
          source: "story",
          status: "active",
          progress: 0,
          order_idx: ci * 100 + qi,
          chapter_id: chapter?.id,
        });
      });
    });
    if (allQuests.length) {
      const { error: qErr } = await supabase.from("quests").insert(allQuests);
      if (qErr) throw new Error(qErr.message);
    }

    return { ok: true, sagaTitle: story.saga_title, chapters: story.chapters.length };
  });

export const getStoryState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [chRes, qRes] = await Promise.all([
      supabase
        .from("story_chapters")
        .select("*")
        .eq("user_id", userId)
        .order("order_idx", { ascending: true }),
      supabase
        .from("quests")
        .select("id,title,tier,xp_reward,progress,status,chapter_id,order_idx")
        .eq("user_id", userId)
        .eq("source", "story"),
    ]);
    return {
      chapters: chRes.data ?? [],
      quests: qRes.data ?? [],
    };
  });
