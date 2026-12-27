import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { assertQuestClaimable } from "./quest-rules";
import { gainXp, XP_PER_LEVEL } from "./progression";
import { notify } from "./notify";

// ----- Shared types -----
export type ProfileRow = {
  id: string;
  display_name: string | null;
  class_name: string | null;
  goal: string | null;
  dream_job: string | null;
  equipped_title: string | null;
  notif_prefs: Record<string, boolean> | null;
  onboarded: boolean;
  locale: "fr" | "en";
  level: number;
  xp: number;
  total_xp: number;
  gold: number;
  streak: number;
  last_active_date: string | null;
};

export type QuestRow = {
  id: string;
  title: string;
  description: string | null;
  kingdom: string;
  tier: string;
  xp_reward: number;
  progress: number;
  status: string;
  source: string;
  due_label: string | null;
  order_idx: number;
  chapter_id: string | null;
};

export type AttributeRow = { key: string; label: string; value: number };
export type InventoryRow = {
  id: string;
  name: string;
  rarity: string;
  icon: string;
  acquired_at: string;
  is_boost: boolean;
  is_active: boolean;
  effect_type: string | null;
  effect_value: number | null;
  description: string | null;
};

async function assertChapterUnlocked(supabase: SupabaseClient, chapterId: string | null) {
  if (!chapterId) return;
  const { data } = await supabase
    .from("story_chapters")
    .select("status")
    .eq("id", chapterId)
    .maybeSingle();
  if (data?.status === "locked") throw new Error("Termine d’abord le chapitre précédent.");
}

// ============================================================
// Get full dashboard payload
// ============================================================
export const getDashboardData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [profileRes, attrsRes, questsRes, invRes, lockedRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("attributes").select("key,label,value").eq("user_id", userId),
      supabase
        .from("quests")
        .select("*")
        .eq("user_id", userId)
        .order("order_idx", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("inventory_items")
        .select(
          "id,name,rarity,icon,acquired_at,is_boost,is_active,effect_type,effect_value,description",
        )
        .eq("user_id", userId)
        .order("is_active", { ascending: false })
        .order("acquired_at", { ascending: false })
        .limit(60),
      supabase.from("story_chapters").select("id").eq("user_id", userId).eq("status", "locked"),
    ]);

    for (const result of [profileRes, attrsRes, questsRes, invRes, lockedRes]) {
      if (result.error)
        throw new Error("Impossible de charger ton aventure. Réessaie dans un instant.");
    }
    // Quests of locked chapters are stored as active; only the chapter carries the lock.
    const lockedChapters = new Set((lockedRes.data ?? []).map((c) => c.id));
    const quests = ((questsRes.data ?? []) as QuestRow[]).map((q) =>
      q.chapter_id && lockedChapters.has(q.chapter_id) ? { ...q, status: "locked" } : q,
    );
    return {
      profile: (profileRes.data ?? null) as ProfileRow | null,
      attributes: (attrsRes.data ?? []) as AttributeRow[],
      quests,
      inventory: (invRes.data ?? []) as InventoryRow[],
      xpToNext: XP_PER_LEVEL,
    };
  });

// ============================================================
// Complete onboarding
// ============================================================
const OnboardingSchema = z.object({
  display_name: z.string().min(1).max(40),
  class_name: z.string().min(1).max(40),
  goal: z.string().min(1).max(60),
  dream_job: z.string().max(120).optional(),
  attributes: z.record(z.string(), z.number().min(5).max(38)),
});

export const completeOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => OnboardingSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error: pErr } = await supabase
      .from("profiles")
      .update({
        display_name: data.display_name,
        class_name: data.class_name,
        goal: data.goal,
        dream_job: data.dream_job ?? null,
        onboarded: true,
      })
      .eq("id", userId);
    if (pErr) throw new Error(pErr.message);

    const updates = Object.entries(data.attributes).map(([key, value]) =>
      supabase.from("attributes").update({ value }).eq("user_id", userId).eq("key", key),
    );
    await Promise.all(updates);

    return { ok: true };
  });

// ============================================================
// Tick quest progress (demo +25%)
// ============================================================
export const tickQuest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ questId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: q, error } = await supabase
      .from("quests")
      .select("progress,status,chapter_id")
      .eq("id", data.questId)
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !q) throw new Error("Quest not found");
    if (q.status !== "active") return { progress: q.progress };
    await assertChapterUnlocked(supabase, q.chapter_id);
    const next = Math.min(100, q.progress + 25);
    const { error: uErr } = await supabase
      .from("quests")
      .update({ progress: next })
      .eq("id", data.questId)
      .eq("user_id", userId);
    if (uErr) throw new Error(uErr.message);
    return { progress: next };
  });

// ============================================================
// Complete quest → XP, level, streak, loot
// ============================================================
const RARITY_BY_TIER: Record<string, string> = {
  I: "common",
  II: "rare",
  III: "rare",
  IV: "epic",
  V: "legendary",
};
const ICON_BY_RARITY: Record<string, string> = {
  common: "⚔️",
  rare: "🛡️",
  epic: "✨",
  legendary: "👑",
};

export const completeQuest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ questId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: quest, error: qErr } = await supabase
      .from("quests")
      .select("*")
      .eq("id", data.questId)
      .eq("user_id", userId)
      .maybeSingle();
    if (qErr || !quest) throw new Error("Quest not found");
    assertQuestClaimable(quest);
    await assertChapterUnlocked(supabase, quest.chapter_id);

    const { data: profile, error: pErr } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (pErr || !profile) throw new Error("Profile not found");

    // Resolve perk multipliers (server-side source of truth)
    const { data: perkRows } = await supabase
      .from("unlocked_perks")
      .select("perk_slug")
      .eq("user_id", userId);
    const { PERK_BY_SLUG } = await import("@/lib/perks");
    let xpMult = 1;
    let goldMult = 1;
    for (const row of perkRows ?? []) {
      const p = PERK_BY_SLUG[row.perk_slug];
      if (!p) continue;
      if (p.xpMultiplier) xpMult = Math.max(xpMult, p.xpMultiplier);
      if (p.goldMultiplier) goldMult = Math.max(goldMult, p.goldMultiplier);
    }

    // Apply active boost
    const { data: activeBoost } = await supabase
      .from("inventory_items")
      .select("id,effect_type,effect_value")
      .eq("user_id", userId)
      .eq("is_boost", true)
      .eq("is_active", true)
      .maybeSingle();
    if (activeBoost?.effect_type && activeBoost.effect_value) {
      if (activeBoost.effect_type === "xp_mult") xpMult *= Number(activeBoost.effect_value);
      else if (activeBoost.effect_type === "gold_mult")
        goldMult *= Number(activeBoost.effect_value);
    }

    // Streak math
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let nextStreak = profile.streak ?? 0;
    if (profile.last_active_date === today) {
      // same day
    } else if (profile.last_active_date === yesterday) {
      nextStreak = nextStreak + 1;
    } else {
      nextStreak = 1;
    }

    const xpAward = Math.round(quest.xp_reward * xpMult);
    const gain = gainXp(profile, xpAward);
    const { leveledUp, skillPointsGained } = gain;
    const newLevel = gain.fields.level;
    const goldAward = Math.round(xpAward * 0.4 * goldMult);

    const { data: claimed, error: claimError } = await supabase
      .from("quests")
      .update({ status: "completed", progress: 100, completed_at: new Date().toISOString() })
      .eq("id", quest.id)
      .eq("user_id", userId)
      .eq("status", "active")
      .gte("progress", 100)
      .select("id")
      .maybeSingle();
    if (claimError || !claimed) throw new Error("Récompense déjà récupérée ou quête indisponible.");

    // If quest belongs to a story chapter, unlock next chapter when all done
    if (quest.chapter_id) {
      const chapterId = quest.chapter_id;
      const { data: siblings } = await supabase
        .from("quests")
        .select("id,status")
        .eq("user_id", userId)
        .eq("chapter_id", chapterId);
      const allDone = (siblings ?? []).every((s) => s.status === "completed");
      if (allDone) {
        await supabase
          .from("story_chapters")
          .update({ status: "completed" })
          .eq("id", chapterId)
          .eq("user_id", userId);
        const { data: thisCh } = await supabase
          .from("story_chapters")
          .select("order_idx,title")
          .eq("id", chapterId)
          .maybeSingle();
        if (thisCh) {
          await supabase
            .from("story_chapters")
            .update({ status: "unlocked" })
            .eq("user_id", userId)
            .eq("order_idx", thisCh.order_idx + 1);
          await notify(supabase, userId, {
            type: "chapter",
            title: { fr: "📖 Chapitre terminé", en: "📖 Chapter completed" },
            body: { fr: thisCh.title, en: thisCh.title },
            icon: "📖",
            link: "/story",
          });
        }
      }
    }

    // Boosts apply to a single quest: remove the item, or it could be activated again
    if (activeBoost?.id) {
      const { error: boostError } = await supabase
        .from("inventory_items")
        .delete()
        .eq("id", activeBoost.id);
      if (boostError) console.error("[quest] boost not consumed", boostError);
    }

    await supabase
      .from("profiles")
      .update({
        ...gain.fields,
        gold: profile.gold + goldAward,
        streak: nextStreak,
        last_active_date: today,
      })
      .eq("id", userId);

    const rarity = RARITY_BY_TIER[quest.tier] ?? "common";
    await supabase.from("inventory_items").insert({
      user_id: userId,
      name: `Trophy of ${quest.title}`,
      rarity,
      icon: ICON_BY_RARITY[rarity],
      source_quest_id: quest.id,
    });

    // ~25% chance to drop a boost potion (higher tier = better)
    if (Math.random() < 0.25) {
      const isGold = Math.random() < 0.5;
      const tierBoost = ["I", "II"].includes(quest.tier)
        ? 1.25
        : ["III", "IV"].includes(quest.tier)
          ? 1.5
          : 2;
      await supabase.from("inventory_items").insert({
        user_id: userId,
        name: isGold ? `Elixir of Avarice ×${tierBoost}` : `Phial of Insight ×${tierBoost}`,
        rarity: tierBoost >= 2 ? "epic" : tierBoost >= 1.5 ? "rare" : "common",
        icon: isGold ? "💰" : "🧪",
        is_boost: true,
        is_active: false,
        effect_type: isGold ? "gold_mult" : "xp_mult",
        effect_value: tierBoost,
        description: `Multiplies next quest ${isGold ? "Gold" : "XP"} by ${tierBoost}× while active.`,
        source_quest_id: quest.id,
      });
    }

    await supabase.from("xp_events").insert({
      user_id: userId,
      kind: "quest_complete",
      title: quest.title,
      xp_delta: xpAward,
      gold_delta: goldAward,
      meta: {
        tier: quest.tier,
        kingdom: quest.kingdom,
        rarity,
        streak: nextStreak,
        xpMult,
        goldMult,
      },
    });
    if (leveledUp) {
      await supabase.from("xp_events").insert({
        user_id: userId,
        kind: "level_up",
        title: `Reached Level ${newLevel}`,
        xp_delta: 0,
        gold_delta: 0,
        meta: { from: profile.level, to: newLevel, skillPointsGained },
      });
      await notify(supabase, userId, {
        type: "level_up",
        title: { fr: `⚡ Niveau ${newLevel} atteint !`, en: `⚡ Level ${newLevel} reached!` },
        body: {
          fr: `Tu gagnes ${skillPointsGained} point(s) de compétence.`,
          en: `You earn ${skillPointsGained} skill point(s).`,
        },
        icon: "⚡",
        link: "/skill-tree",
      });
    }

    // Achievement evaluation
    const { evaluateAchievements } = await import("@/lib/achievements.functions");
    const newAch = await evaluateAchievements(supabase, userId);

    return {
      ok: true,
      xpAward,
      goldAward,
      leveledUp,
      newLevel,
      newStreak: nextStreak,
      rarity,
      skillPointsGained,
      achievements: newAch,
    };
  });

// ============================================================
// XP / Rewards history
// ============================================================
export type XpEventRow = {
  id: string;
  kind: string;
  title: string;
  xp_delta: number;
  gold_delta: number;
  meta: { kingdom?: string; tier?: string; rarity?: string; streak?: number };
  created_at: string;
};

export const getHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [eventsRes, profileRes] = await Promise.all([
      supabase
        .from("xp_events")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("profiles").select("total_xp,level,streak,gold").eq("id", userId).maybeSingle(),
    ]);
    return {
      events: (eventsRes.data ?? []) as XpEventRow[],
      profile: profileRes.data ?? null,
    };
  });
