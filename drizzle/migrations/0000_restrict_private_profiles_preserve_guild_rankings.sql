DROP POLICY IF EXISTS "Profiles readable by authenticated" ON public.profiles;
DROP POLICY IF EXISTS "Guild members readable" ON public.guild_members;
CREATE POLICY "Own membership read" ON public.guild_members FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE OR REPLACE VIEW public.leaderboard_global WITH (security_invoker = false, security_barrier = true) AS
SELECT p.id, COALESCE(p.display_name, 'Anonymous Hero'::text) AS display_name, p.class_name, p.level, p.total_xp, p.streak, gm.guild_id
FROM public.profiles p LEFT JOIN public.guild_members gm ON gm.user_id = p.id WHERE auth.uid() IS NOT NULL;
REVOKE ALL ON public.leaderboard_global FROM PUBLIC, anon;
GRANT SELECT ON public.leaderboard_global TO authenticated;
COMMENT ON VIEW public.leaderboard_global IS 'Limited authenticated ranking projection. Excludes goals, dream jobs, gold, language and notification preferences. Owner execution intentionally preserves rankings while profiles remain private.';
CREATE VIEW public.guild_public_stats WITH (security_invoker = false, security_barrier = true) AS
SELECT g.id AS guild_id, count(gm.user_id)::integer AS member_count, COALESCE(sum(p.total_xp),0)::bigint AS total_xp
FROM public.guilds g LEFT JOIN public.guild_members gm ON gm.guild_id = g.id LEFT JOIN public.profiles p ON p.id = gm.user_id
WHERE auth.uid() IS NOT NULL GROUP BY g.id;
REVOKE ALL ON public.guild_public_stats FROM PUBLIC, anon;
GRANT SELECT ON public.guild_public_stats TO authenticated;
COMMENT ON VIEW public.guild_public_stats IS 'Authenticated aggregate guild metrics only, without personal profile fields or membership lists.';