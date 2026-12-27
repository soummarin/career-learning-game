
-- 1) Profile additions
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS skill_points integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tour_done boolean NOT NULL DEFAULT false;

-- 2) Bosses catalog
CREATE TABLE IF NOT EXISTS public.bosses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  kingdom text NOT NULL,
  tier text NOT NULL DEFAULT 'IV',
  hp integer NOT NULL DEFAULT 1000,
  xp_reward integer NOT NULL DEFAULT 2000,
  gold_reward integer NOT NULL DEFAULT 500,
  required_level integer NOT NULL DEFAULT 1,
  time_limit_minutes integer NOT NULL DEFAULT 30,
  lore text,
  art_emoji text NOT NULL DEFAULT '🐉',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.bosses TO authenticated;
GRANT ALL ON public.bosses TO service_role;
ALTER TABLE public.bosses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Bosses readable by authenticated" ON public.bosses
  FOR SELECT TO authenticated USING (true);

-- 3) Boss attempts
CREATE TABLE IF NOT EXISTS public.boss_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  boss_id uuid NOT NULL REFERENCES public.bosses(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in_progress',
  hp_remaining integer NOT NULL DEFAULT 0,
  damage_dealt integer NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  claimed boolean NOT NULL DEFAULT false
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.boss_attempts TO authenticated;
GRANT ALL ON public.boss_attempts TO service_role;
ALTER TABLE public.boss_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own boss attempts" ON public.boss_attempts
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS boss_attempts_user_boss_idx ON public.boss_attempts(user_id, boss_id);

-- 4) Unlocked perks
CREATE TABLE IF NOT EXISTS public.unlocked_perks (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  perk_slug text NOT NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, perk_slug)
);
GRANT SELECT, INSERT, DELETE ON public.unlocked_perks TO authenticated;
GRANT ALL ON public.unlocked_perks TO service_role;
ALTER TABLE public.unlocked_perks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own perks" ON public.unlocked_perks
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5) Guilds
CREATE TABLE IF NOT EXISTS public.guilds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  kingdom text NOT NULL,
  motto text,
  emblem text NOT NULL DEFAULT '🛡️',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.guilds TO authenticated;
GRANT ALL ON public.guilds TO service_role;
ALTER TABLE public.guilds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guilds readable" ON public.guilds
  FOR SELECT TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.guild_members (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  guild_id uuid NOT NULL REFERENCES public.guilds(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guild_members TO authenticated;
GRANT ALL ON public.guild_members TO service_role;
ALTER TABLE public.guild_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guild members readable" ON public.guild_members
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Join self" ON public.guild_members
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update self membership" ON public.guild_members
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Leave self" ON public.guild_members
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS guild_members_guild_idx ON public.guild_members(guild_id);

-- 6) Leaderboard view (safe columns only)
CREATE OR REPLACE VIEW public.leaderboard_global
WITH (security_invoker = true) AS
SELECT
  p.id,
  COALESCE(p.display_name, 'Anonymous Hero') AS display_name,
  p.class_name,
  p.level,
  p.total_xp,
  p.streak
FROM public.profiles p;

GRANT SELECT ON public.leaderboard_global TO authenticated;

-- Allow members to read each other's safe profile columns for leaderboards
DROP POLICY IF EXISTS "Profiles readable by authenticated" ON public.profiles;
CREATE POLICY "Profiles readable by authenticated" ON public.profiles
  FOR SELECT TO authenticated USING (true);

-- 7) Seeds
INSERT INTO public.bosses (slug, name, kingdom, tier, hp, xp_reward, gold_reward, required_level, time_limit_minutes, lore, art_emoji) VALUES
  ('bug-hydra', 'The Bug Hydra', 'Frontend Kingdom', 'IV', 1200, 2000, 500, 2, 30, 'A serpent of stale state and infinite re-renders. Cut one bug, two more emerge.', '🐉'),
  ('null-wraith', 'Null Wraith of the Void', 'AI Empire', 'IV', 1500, 2500, 700, 3, 30, 'It whispers undefined into your model outputs. Banish it with type-safe wards.', '👻'),
  ('cipher-lich', 'Cipher Lich', 'Cybersecurity Realm', 'V', 2000, 3500, 1000, 5, 45, 'Master of forgotten exploits. Defeat him to claim the Crown of Zero-Days.', '💀'),
  ('schema-titan', 'Schema Titan', 'Data Continent', 'V', 2200, 3800, 1100, 5, 45, 'Eight-armed colossus that hurls migration boulders. Tame him with normalized forms.', '🗿'),
  ('region-leviathan', 'Region Leviathan', 'Cloud Kingdom', 'IV', 1800, 3000, 900, 4, 40, 'Awakens when latency spikes. Each tentacle is a misconfigured AZ.', '🌊'),
  ('lag-demon', 'Lag Demon', 'Game Dev Land', 'III', 900, 1500, 400, 2, 25, 'Devours frames. Defeat by mastering the loop of 60fps.', '👹')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.guilds (slug, name, kingdom, motto, emblem) VALUES
  ('frontend-forge', 'The Frontend Forge', 'Frontend Kingdom', 'Pixel-perfect or perish.', '🎨'),
  ('oracle-circle', 'Circle of the Oracle', 'AI Empire', 'We teach the silicon to dream.', '🔮'),
  ('shadow-watch', 'The Shadow Watch', 'Cybersecurity Realm', 'Trust no packet.', '🗝️'),
  ('data-cartographers', 'Data Cartographers', 'Data Continent', 'Map every truth.', '🗺️'),
  ('cloud-wardens', 'Cloud Wardens', 'Cloud Kingdom', 'Scale without falling.', '☁️'),
  ('pixel-bards', 'Pixel Bards', 'Game Dev Land', 'Sixty frames of glory.', '🎮')
ON CONFLICT (slug) DO NOTHING;
