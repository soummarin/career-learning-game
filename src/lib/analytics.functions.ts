import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const since = new Date(Date.now() - 90 * 86400000).toISOString();
    const [evRes, profileRes, questsRes] = await Promise.all([
      supabase
        .from("xp_events")
        .select("created_at,xp_delta,gold_delta,kind,meta")
        .eq("user_id", userId)
        .gte("created_at", since)
        .order("created_at", { ascending: true }),
      supabase.from("profiles").select("level,total_xp,streak,gold").eq("id", userId).maybeSingle(),
      supabase.from("quests").select("kingdom,status,completed_at").eq("user_id", userId),
    ]);
    return {
      events: evRes.data ?? [],
      profile: profileRes.data,
      quests: questsRes.data ?? [],
    };
  });
