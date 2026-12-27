import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import { gainXp } from "./progression";
import { notify } from "./notify";
import en from "@/locales/en.json";

// Shared evaluator — also used internally after game events
export async function evaluateAchievements(supabase: SupabaseClient, userId: string) {
  const [
    catRes,
    ownedRes,
    profileRes,
    questsRes,
    bossesRes,
    perksRes,
    guildRes,
    purchaseRes,
    chapterRes,
  ] = await Promise.all([
    supabase.from("achievements").select("*"),
    supabase.from("user_achievements").select("achievement_slug").eq("user_id", userId),
    supabase.from("profiles").select("level,streak,gold").eq("id", userId).maybeSingle(),
    supabase.from("quests").select("id,status").eq("user_id", userId).eq("status", "completed"),
    supabase
      .from("boss_attempts")
      .select("boss_id,status")
      .eq("user_id", userId)
      .eq("status", "victory"),
    supabase.from("unlocked_perks").select("perk_slug").eq("user_id", userId),
    supabase.from("guild_members").select("guild_id").eq("user_id", userId),
    supabase
      .from("xp_events")
      .select("id")
      .eq("user_id", userId)
      .eq("kind", "shop_purchase")
      .limit(1),
    supabase
      .from("story_chapters")
      .select("id")
      .eq("user_id", userId)
      .eq("order_idx", 0)
      .eq("status", "completed"),
  ]);

  const owned = new Set((ownedRes.data ?? []).map((r) => r.achievement_slug));
  const counts: Record<string, number> = {
    first_quest: questsRes.data?.length ?? 0,
    quests_10: questsRes.data?.length ?? 0,
    quests_50: questsRes.data?.length ?? 0,
    streak_7: profileRes.data?.streak ?? 0,
    streak_30: profileRes.data?.streak ?? 0,
    level_10: profileRes.data?.level ?? 0,
    level_25: profileRes.data?.level ?? 0,
    level_50: profileRes.data?.level ?? 0,
    boss_slayer: new Set((bossesRes.data ?? []).map((b) => b.boss_id)).size,
    boss_master: new Set((bossesRes.data ?? []).map((b) => b.boss_id)).size,
    chapter_1: chapterRes.data?.length ?? 0,
    guild_founder: guildRes.data?.length ?? 0,
    gold_hoarder: profileRes.data?.gold ?? 0,
    perk_master: perksRes.data?.length ?? 0,
    shopaholic: purchaseRes.data?.length ?? 0,
  };

  const newlyUnlocked: { slug: string; name: string; icon: string; xp: number; gold: number }[] =
    [];
  for (const a of catRes.data ?? []) {
    if (owned.has(a.slug)) continue;
    if ((counts[a.slug] ?? 0) >= a.threshold) {
      const { error } = await supabase
        .from("user_achievements")
        .insert({ user_id: userId, achievement_slug: a.slug });
      if (!error) {
        newlyUnlocked.push({
          slug: a.slug,
          name: a.name,
          icon: a.icon,
          xp: a.xp_reward,
          gold: a.gold_reward,
        });
        // award + notify
        if (a.xp_reward || a.gold_reward) {
          const { data: p } = await supabase
            .from("profiles")
            .select("total_xp,level,gold,skill_points")
            .eq("id", userId)
            .maybeSingle();
          if (p) {
            await supabase
              .from("profiles")
              .update({
                ...gainXp(p, a.xp_reward).fields,
                gold: p.gold + a.gold_reward,
              })
              .eq("id", userId);
          }
          await supabase.from("xp_events").insert({
            user_id: userId,
            kind: "achievement",
            title: `Succès : ${a.name}`,
            xp_delta: a.xp_reward,
            gold_delta: a.gold_reward,
            meta: { slug: a.slug },
          });
        }
        const english =
          en.catalog.achievements[a.slug as keyof typeof en.catalog.achievements] ?? a;
        await notify(supabase, userId, {
          type: "achievement",
          title: {
            fr: `🏆 Succès débloqué : ${a.name}`,
            en: `🏆 Achievement unlocked: ${english.name}`,
          },
          body: { fr: a.description, en: english.description },
          icon: a.icon,
          link: "/achievements",
        });
      }
    }
  }
  return newlyUnlocked;
}

export const listMyAchievements = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [catRes, ownedRes] = await Promise.all([
      supabase.from("achievements").select("*").order("order_idx"),
      supabase.from("user_achievements").select("*").eq("user_id", userId),
    ]);
    const ownedMap = new Map((ownedRes.data ?? []).map((r) => [r.achievement_slug, r.unlocked_at]));
    return (catRes.data ?? []).map((a) => ({
      ...a,
      unlocked_at: ownedMap.get(a.slug) ?? null,
    }));
  });

export const checkAchievements = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return evaluateAchievements(context.supabase, context.userId);
  });
