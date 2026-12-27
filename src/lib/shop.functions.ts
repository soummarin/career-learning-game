import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Slugs of titles already bought. The purchase history is the only record of ownership. */
async function ownedTitleSlugs(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("xp_events")
    .select("meta")
    .eq("user_id", userId)
    .eq("kind", "shop_purchase");
  if (error) throw new Error(error.message);
  return (data ?? []).filter((e) => e.meta?.kind === "title").map((e) => String(e.meta.slug));
}

export const listShop = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [itemsRes, profileRes, ownedTitles] = await Promise.all([
      supabase.from("shop_items").select("*").eq("active", true).order("order_idx"),
      supabase.from("profiles").select("gold,equipped_title").eq("id", userId).maybeSingle(),
      ownedTitleSlugs(supabase, userId),
    ]);
    return {
      items: itemsRes.data ?? [],
      gold: profileRes.data?.gold ?? 0,
      ownedTitles,
      equippedTitle: profileRes.data?.equipped_title ?? null,
    };
  });

export const purchaseItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if ((await ownedTitleSlugs(supabase, userId)).includes(data.slug)) {
      throw new Error("Tu possèdes déjà ce titre.");
    }
    const { error } = await supabase.rpc("purchase_shop_item", { p_slug: data.slug });
    if (error) throw new Error(error.message);

    // Trigger achievement check (shopaholic)
    const { evaluateAchievements } = await import("@/lib/achievements.functions");
    await evaluateAchievements(supabase, userId);

    return { ok: true };
  });

export const equipTitle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ slug: z.string().nullable() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    let title: string | null = null;
    if (data.slug) {
      const owned = await ownedTitleSlugs(supabase, userId);
      const { data: item } = await supabase
        .from("shop_items")
        .select("payload")
        .eq("slug", data.slug)
        .maybeSingle();
      title = (item?.payload as { title?: string } | null)?.title ?? null;
      if (!title || !owned.includes(data.slug)) throw new Error("Titre non possédé.");
    }
    const { error } = await supabase
      .from("profiles")
      .update({ equipped_title: title })
      .eq("id", userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
