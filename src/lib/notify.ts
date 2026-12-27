import type { SupabaseClient } from "@supabase/supabase-js";

/** Notification types the hero can switch off in settings. */
export const NOTIF_TYPES = ["level_up", "achievement", "boss", "chapter", "perk"] as const;
export type NotifType = (typeof NOTIF_TYPES)[number];

type Localized = { fr: string; en: string };

export function isNotifEnabled(prefs: unknown, type: NotifType) {
  return (prefs as Record<string, boolean> | null)?.[type] !== false;
}

/** Store a notification in the hero's language, unless they muted that type. */
export async function notify(
  supabase: SupabaseClient,
  userId: string,
  n: { type: NotifType; title: Localized; body: Localized; icon: string; link: string },
) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("locale,notif_prefs")
    .eq("id", userId)
    .maybeSingle();
  if (!isNotifEnabled(profile?.notif_prefs, n.type)) return;
  const lang = profile?.locale === "en" ? "en" : "fr";
  await supabase.from("notifications").insert({
    user_id: userId,
    type: n.type,
    title: n.title[lang],
    body: n.body[lang],
    icon: n.icon,
    link: n.link,
  });
}
