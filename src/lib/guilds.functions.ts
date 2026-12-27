import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export type GuildRow = {
  id: string;
  slug: string;
  name: string;
  kingdom: string;
  motto: string | null;
  emblem: string;
};

export type LeaderboardRow = {
  id: string;
  display_name: string;
  class_name: string | null;
  level: number;
  total_xp: number;
  streak: number;
};

export const getGuildsState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [guildsRes, statsRes, myRes, leaderRes] = await Promise.all([
      supabase.from("guilds").select("*").order("name"),
      supabase.from("guild_public_stats").select("*"),
      supabase.from("guild_members").select("guild_id").eq("user_id", userId).maybeSingle(),
      supabase
        .from("leaderboard_global")
        .select("*")
        .order("total_xp", { ascending: false })
        .limit(50),
    ]);
    for (const result of [guildsRes, statsRes, myRes, leaderRes]) {
      if (result.error) throw new Error("Impossible de charger les guildes. Réessaie.");
    }
    const stats = new Map((statsRes.data ?? []).map((row) => [row.guild_id, row]));
    const enrichedGuilds = ((guildsRes.data ?? []) as GuildRow[]).map((guild) => ({
      ...guild,
      member_count: stats.get(guild.id)?.member_count ?? 0,
      total_xp: stats.get(guild.id)?.total_xp ?? 0,
    }));
    const leaderboard = (leaderRes.data ?? []) as LeaderboardRow[];
    const myGuildId = myRes.data?.guild_id ?? null;
    const { data: myMembers, error: memberError } = myGuildId
      ? await supabase
          .from("leaderboard_global")
          .select("*")
          .eq("guild_id", myGuildId)
          .order("total_xp", { ascending: false })
      : { data: [], error: null };
    if (memberError) throw new Error("Impossible de charger ta guilde.");

    return {
      guilds: enrichedGuilds,
      myGuildId,
      myGuildLeaderboard: (myMembers ?? []) as LeaderboardRow[],
      leaderboard,
      currentUserId: userId,
    };
  });

export const joinGuild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ guildId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("guild_members")
      .upsert({ user_id: userId, guild_id: data.guildId }, { onConflict: "user_id" });
    if (error) throw new Error(error.message);
    const { evaluateAchievements } = await import("@/lib/achievements.functions");
    await evaluateAchievements(supabase, userId);
    return { ok: true };
  });

export const leaveGuild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    await supabase.from("guild_members").delete().eq("user_id", userId);
    return { ok: true };
  });
