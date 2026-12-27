import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const ProfileUpdate = z.object({
  display_name: z.string().min(1).max(40).optional(),
  goal: z.string().max(120).optional().nullable(),
  dream_job: z.string().max(120).optional().nullable(),
  class_name: z.string().max(40).optional().nullable(),
  locale: z.enum(["fr", "en"]).optional(),
  notif_prefs: z.record(z.string(), z.boolean()).optional(),
});

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ProfileUpdate.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").update(data).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase.rpc("delete_my_account");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
