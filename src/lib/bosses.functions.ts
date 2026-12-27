import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { gainXp } from "./progression";
import { notify } from "./notify";

export type BossRow = {
  id: string;
  slug: string;
  name: string;
  kingdom: string;
  tier: string;
  hp: number;
  xp_reward: number;
  gold_reward: number;
  required_level: number;
  time_limit_minutes: number;
  lore: string | null;
  art_emoji: string;
};

export type BossAttemptRow = {
  id: string;
  boss_id: string;
  status: string;
  hp_remaining: number;
  damage_dealt: number;
  started_at: string;
  ended_at: string | null;
  claimed: boolean;
};

export const getBossesState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [bossesRes, profileRes, attemptsRes] = await Promise.all([
      supabase.from("bosses").select("*").order("required_level", { ascending: true }),
      supabase.from("profiles").select("level,streak").eq("id", userId).maybeSingle(),
      supabase
        .from("boss_attempts")
        .select("*")
        .eq("user_id", userId)
        .order("started_at", { ascending: false }),
    ]);
    return {
      bosses: (bossesRes.data ?? []) as BossRow[],
      profile: profileRes.data ?? { level: 1, streak: 0 },
      attempts: (attemptsRes.data ?? []) as BossAttemptRow[],
    };
  });

export const startBossBattle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ bossId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: boss } = await supabase
      .from("bosses")
      .select("*")
      .eq("id", data.bossId)
      .maybeSingle();
    if (!boss) throw new Error("Boss not found");

    const { data: profile } = await supabase
      .from("profiles")
      .select("level")
      .eq("id", userId)
      .maybeSingle();
    if (!profile || profile.level < boss.required_level)
      throw new Error(`Requires Level ${boss.required_level}`);

    // Close any in-progress attempt for this boss
    await supabase
      .from("boss_attempts")
      .update({ status: "defeat", ended_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("boss_id", boss.id)
      .eq("status", "in_progress");

    const { data: attempt, error } = await supabase
      .from("boss_attempts")
      .insert({
        user_id: userId,
        boss_id: boss.id,
        status: "in_progress",
        hp_remaining: boss.hp,
        damage_dealt: 0,
      })
      .select("*")
      .maybeSingle();
    if (error || !attempt) throw new Error(error?.message ?? "Failed");
    return { attempt: attempt as BossAttemptRow };
  });

export const attackBoss = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ attemptId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: attempt } = await supabase
      .from("boss_attempts")
      .select("*, bosses(*)")
      .eq("id", data.attemptId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!attempt) throw new Error("Attempt not found");
    if (attempt.status !== "in_progress") throw new Error("Battle ended");

    const boss = attempt.bosses as BossRow;
    const startedAt = new Date(attempt.started_at).getTime();
    const limitMs = boss.time_limit_minutes * 60_000;
    if (Date.now() - startedAt > limitMs) {
      await supabase
        .from("boss_attempts")
        .update({ status: "defeat", ended_at: new Date().toISOString() })
        .eq("id", attempt.id);
      throw new Error("Time expired — the boss fled into the void");
    }

    // Damage formula: Coding + Problem Solving + 1d40 + streak bonus
    const [{ data: attrs }, { data: profile }] = await Promise.all([
      supabase.from("attributes").select("key,value").eq("user_id", userId),
      supabase.from("profiles").select("streak,level").eq("id", userId).maybeSingle(),
    ]);
    const attrMap = new Map((attrs ?? []).map((a) => [a.key, a.value]));
    const coding = attrMap.get("coding") ?? 10;
    const problem = attrMap.get("problem") ?? 10;
    const streak = profile?.streak ?? 0;
    const roll = Math.floor(Math.random() * 40) + 1;
    const damage = coding + problem + roll + Math.min(20, streak);

    const newHp = Math.max(0, attempt.hp_remaining - damage);
    const newDmg = attempt.damage_dealt + damage;
    const victory = newHp <= 0;

    if (!victory) {
      await supabase
        .from("boss_attempts")
        .update({ hp_remaining: newHp, damage_dealt: newDmg })
        .eq("id", attempt.id);
      return { damage, hp_remaining: newHp, status: "in_progress" as const, victory: false };
    }

    // Victory — award rewards
    const xpAward = boss.xp_reward;
    const goldAward = boss.gold_reward;
    const { data: p2 } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (!p2) throw new Error("Profile missing");

    const gain = gainXp(p2, xpAward);
    const { skillPointsGained, leveledUp } = gain;
    const newLevel = gain.fields.level;

    // Only the strike that closes the fight is rewarded, even if two land together
    const { data: won, error: wonError } = await supabase
      .from("boss_attempts")
      .update({
        hp_remaining: 0,
        damage_dealt: newDmg,
        status: "victory",
        ended_at: new Date().toISOString(),
        claimed: true,
      })
      .eq("id", attempt.id)
      .eq("status", "in_progress")
      .select("id")
      .maybeSingle();
    if (wonError || !won) throw new Error("Battle ended");

    await supabase
      .from("profiles")
      .update({
        ...gain.fields,
        gold: p2.gold + goldAward,
      })
      .eq("id", userId);

    await supabase.from("inventory_items").insert({
      user_id: userId,
      name: `Crown of ${boss.name}`,
      rarity: "legendary",
      icon: boss.art_emoji,
    });

    // Phantom perk: bosses also drop a boost
    const { data: phantom } = await supabase
      .from("unlocked_perks")
      .select("perk_slug")
      .eq("user_id", userId)
      .eq("perk_slug", "shadow_iii")
      .maybeSingle();
    if (phantom) {
      await supabase.from("inventory_items").insert({
        user_id: userId,
        name: "Phial of Insight ×2",
        rarity: "epic",
        icon: "🧪",
        is_boost: true,
        effect_type: "xp_mult",
        effect_value: 2,
        description: "Multiplies next quest XP by 2× while active.",
      });
    }

    await supabase.from("xp_events").insert({
      user_id: userId,
      kind: "boss_victory",
      title: `Slew ${boss.name}`,
      xp_delta: xpAward,
      gold_delta: goldAward,
      meta: { boss: boss.slug, damage: newDmg, skillPointsGained },
    });

    await notify(supabase, userId, {
      type: "boss",
      title: { fr: `🐉 ${boss.name} vaincu !`, en: `🐉 ${boss.name} defeated!` },
      body: {
        fr: `+${xpAward} XP · +${goldAward} GP · Trophée légendaire acquis`,
        en: `+${xpAward} XP · +${goldAward} GP · Legendary trophy acquired`,
      },
      icon: boss.art_emoji,
      link: "/inventory",
    });

    const { evaluateAchievements } = await import("@/lib/achievements.functions");
    await evaluateAchievements(supabase, userId);

    return {
      damage,
      hp_remaining: 0,
      status: "victory" as const,
      victory: true,
      xpAward,
      goldAward,
      leveledUp,
      newLevel,
    };
  });

export const fleeBoss = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ attemptId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await supabase
      .from("boss_attempts")
      .update({ status: "defeat", ended_at: new Date().toISOString() })
      .eq("id", data.attemptId)
      .eq("user_id", userId);
    return { ok: true };
  });
