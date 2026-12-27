
-- Profiles: locale, equipped_title, notif_prefs
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'fr',
  ADD COLUMN IF NOT EXISTS equipped_title text,
  ADD COLUMN IF NOT EXISTS notif_prefs jsonb NOT NULL DEFAULT '{"level_up":true,"achievement":true,"boss":true,"chapter":true,"perk":true,"streak":true}'::jsonb;

-- 1. Mentor memories
CREATE TABLE IF NOT EXISTS public.mentor_memories (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  summary text NOT NULL DEFAULT '',
  key_facts jsonb NOT NULL DEFAULT '[]'::jsonb,
  message_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentor_memories TO authenticated;
GRANT ALL ON public.mentor_memories TO service_role;
ALTER TABLE public.mentor_memories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own mentor memory" ON public.mentor_memories
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2. Achievements catalog
CREATE TABLE IF NOT EXISTS public.achievements (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT '🏆',
  category text NOT NULL DEFAULT 'general',
  threshold integer NOT NULL DEFAULT 1,
  xp_reward integer NOT NULL DEFAULT 0,
  gold_reward integer NOT NULL DEFAULT 0,
  order_idx integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.achievements TO authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Achievements readable by authenticated" ON public.achievements
  FOR SELECT TO authenticated USING (true);

-- 3. User achievements
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_slug text NOT NULL REFERENCES public.achievements(slug) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, achievement_slug)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_achievements TO authenticated;
GRANT ALL ON public.user_achievements TO service_role;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own user_achievements" ON public.user_achievements
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 4. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  icon text NOT NULL DEFAULT '🔔',
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_created_idx
  ON public.notifications (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own notifications" ON public.notifications
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5. Shop items
CREATE TABLE IF NOT EXISTS public.shop_items (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT '✨',
  kind text NOT NULL,
  price_gold integer NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  order_idx integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.shop_items TO authenticated;
GRANT ALL ON public.shop_items TO service_role;
ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Shop readable by authenticated" ON public.shop_items
  FOR SELECT TO authenticated USING (active = true);

-- Seed achievements
INSERT INTO public.achievements (slug, name, description, icon, category, threshold, xp_reward, gold_reward, order_idx) VALUES
  ('first_quest',     'Premier Pas',       'Complète ta toute première quête',                 '🌱', 'quest',   1,    50,  20, 1),
  ('quests_10',       'Aventurier',        'Termine 10 quêtes',                                 '⚔️', 'quest',  10,   100,  50, 2),
  ('quests_50',       'Vétéran',           'Termine 50 quêtes',                                 '🛡️', 'quest',  50,   500, 200, 3),
  ('streak_7',        'Flamme Vive',       'Maintiens une série de 7 jours',                    '🔥', 'streak',  7,   150,  75, 4),
  ('streak_30',       'Brasier Éternel',   'Maintiens une série de 30 jours',                   '🔥', 'streak', 30,  1000, 500, 5),
  ('level_10',        'Niveau 10',         'Atteins le niveau 10',                              '⭐', 'level',  10,   200, 100, 6),
  ('level_25',        'Niveau 25',         'Atteins le niveau 25',                              '🌟', 'level',  25,   750, 300, 7),
  ('level_50',        'Niveau 50',         'Atteins le niveau 50 — le Maître',                  '👑', 'level',  50,  2000,1000, 8),
  ('boss_slayer',     'Tueur de Boss',     'Vaincs ton premier boss',                           '🐉', 'boss',    1,   300, 150, 9),
  ('boss_master',     'Maître des Boss',   'Vaincs 5 boss différents',                          '💀', 'boss',    5,  1000, 500,10),
  ('chapter_1',       'Premier Chapitre',  'Termine le chapitre I de ta saga',                  '📖', 'story',   1,   200, 100,11),
  ('guild_founder',   'Fondateur de Guilde','Crée ou rejoins une guilde',                       '🏰', 'social',  1,   100,  50,12),
  ('gold_hoarder',    'Trésorier',         'Accumule 1000 gold',                                '💰', 'economy',1000,  100, 100,13),
  ('perk_master',     'Maître des Arts',   'Débloque 3 perks',                                  '🧙', 'skill',   3,   250, 150,14),
  ('shopaholic',      'Marchand Curieux',  'Effectue ton premier achat à la boutique',          '🛒', 'economy', 1,    50,  25,15)
ON CONFLICT (slug) DO NOTHING;

-- Seed shop items
INSERT INTO public.shop_items (slug, name, description, icon, kind, price_gold, payload, order_idx) VALUES
  ('boost_xp_15',   'Élixir de Vision',     '+50% XP sur ta prochaine quête',           '🧪', 'boost', 150, '{"effect_type":"xp_mult","effect_value":1.5}'::jsonb, 1),
  ('boost_xp_30',   'Potion d''Illumination','+100% XP sur ta prochaine quête',         '⚗️', 'boost', 300, '{"effect_type":"xp_mult","effect_value":2.0}'::jsonb, 2),
  ('boost_gold_15', 'Sceau d''Or',          '+50% Gold sur ta prochaine quête',         '🪙', 'boost', 150, '{"effect_type":"gold_mult","effect_value":1.5}'::jsonb, 3),
  ('boost_gold_30', 'Bénédiction Aurique',  '+100% Gold sur ta prochaine quête',        '💎', 'boost', 300, '{"effect_type":"gold_mult","effect_value":2.0}'::jsonb, 4),
  ('title_forgeron','Titre : Le Forgeron',  'Affiche le titre "Le Forgeron" sous ton nom','🔨','title', 500, '{"title":"Le Forgeron"}'::jsonb, 10),
  ('title_oracle',  'Titre : L''Oracle Mineur','Affiche le titre "L''Oracle Mineur"',   '🔮', 'title', 500, '{"title":"L''Oracle Mineur"}'::jsonb, 11),
  ('title_shadow',  'Titre : Marcheur des Ombres','Affiche le titre "Marcheur des Ombres"','🌑','title',800,'{"title":"Marcheur des Ombres"}'::jsonb, 12),
  ('title_legend',  'Titre : Légende',      'Affiche le titre "Légende"',               '👑', 'title',2000, '{"title":"Légende"}'::jsonb, 13)
ON CONFLICT (slug) DO NOTHING;

-- Delete account RPC (security definer, only own account)
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  DELETE FROM auth.users WHERE id = uid;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_my_account() FROM public;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;
