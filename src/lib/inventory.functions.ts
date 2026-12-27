import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const toggleBoost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ itemId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: item, error } = await supabase
      .from("inventory_items")
      .select("id,is_boost,is_active")
      .eq("id", data.itemId)
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !item) throw new Error("Item not found");
    if (!item.is_boost) throw new Error("Not a boost");

    if (item.is_active) {
      const { error: uErr } = await supabase
        .from("inventory_items")
        .update({ is_active: false })
        .eq("id", item.id);
      if (uErr) throw new Error(uErr.message);
      return { active: false };
    }
    // Deactivate any other active boost first
    await supabase
      .from("inventory_items")
      .update({ is_active: false })
      .eq("user_id", userId)
      .eq("is_boost", true)
      .eq("is_active", true);
    const { error: aErr } = await supabase
      .from("inventory_items")
      .update({ is_active: true })
      .eq("id", item.id);
    if (aErr) throw new Error(aErr.message);
    return { active: true };
  });
