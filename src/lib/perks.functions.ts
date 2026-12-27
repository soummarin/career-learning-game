import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { notify } from "./notify";
import { PERK_BY_SLUG } from "@/lib/perks";
import fr from "@/locales/fr.json";

const frenchPerks = fr.perks;

export const getPerkState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [profileRes, perksRes] = await Promise.all([
      supabase.from("profiles").select("level,skill_points").eq("id", userId).maybeSingle(),
      supabase.from("unlocked_perks").select("perk_slug,unlocked_at").eq("user_id", userId),
    ]);
    return {
      level: profileRes.data?.level ?? 1,
      skill_points: profileRes.data?.skill_points ?? 0,
      unlocked: (perksRes.data ?? []).map((r) => r.perk_slug),
    };
  });

export const unlockPerk = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ perkSlug: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const perk = PERK_BY_SLUG[data.perkSlug];
    if (!perk) throw new Error("Unknown perk");

    const { data: profile } = await supabase
      .from("profiles")
      .select("level,skill_points")
      .eq("id", userId)
      .maybeSingle();
    if (!profile) throw new Error("Profile missing");
    if (profile.level < perk.requiredLevel) throw new Error(`Requires Level ${perk.requiredLevel}`);
    if (profile.skill_points < perk.cost) throw new Error(`Needs ${perk.cost} skill point(s)`);

    if (perk.requires.length) {
      const { data: owned } = await supabase
        .from("unlocked_perks")
        .select("perk_slug")
        .eq("user_id", userId);
      const ownedSet = new Set((owned ?? []).map((r) => r.perk_slug));
      for (const req of perk.requires) {
        if (!ownedSet.has(req)) throw new Error(`Requires ${PERK_BY_SLUG[req]?.name ?? req}`);
      }
      if (ownedSet.has(perk.slug)) throw new Error("Already unlocked");
    }

    const { error: insErr } = await supabase
      .from("unlocked_perks")
      .insert({ user_id: userId, perk_slug: perk.slug });
    if (insErr) throw new Error(insErr.message);

    const { error: updErr } = await supabase
      .from("profiles")
      .update({ skill_points: profile.skill_points - perk.cost })
      .eq("id", userId);
    if (updErr) throw new Error(updErr.message);

    await supabase.from("xp_events").insert({
      user_id: userId,
      kind: "perk_unlock",
      title: `Unlocked ${perk.name}`,
      xp_delta: 0,
      gold_delta: 0,
      meta: { perk: perk.slug, branch: perk.branch, tier: perk.tier },
    });
    await notify(supabase, userId, {
      type: "perk",
      title: {
        fr: `🧙 Talent débloqué : ${frenchPerks[perk.slug as keyof typeof frenchPerks].name}`,
        en: `🧙 Perk unlocked: ${perk.name}`,
      },
      body: {
        fr: frenchPerks[perk.slug as keyof typeof frenchPerks].description,
        en: perk.description,
      },
      icon: "✨",
      link: "/skill-tree",
    });
    const { evaluateAchievements } = await import("@/lib/achievements.functions");
    await evaluateAchievements(supabase, userId);

    return { ok: true, remaining: profile.skill_points - perk.cost };
  });
