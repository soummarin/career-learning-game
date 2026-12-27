
-- profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS dream_job TEXT;

-- quests
ALTER TABLE public.quests ADD COLUMN IF NOT EXISTS chapter_id UUID;

-- inventory_items
ALTER TABLE public.inventory_items ADD COLUMN IF NOT EXISTS is_boost BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.inventory_items ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.inventory_items ADD COLUMN IF NOT EXISTS effect_type TEXT;
ALTER TABLE public.inventory_items ADD COLUMN IF NOT EXISTS effect_value NUMERIC;
ALTER TABLE public.inventory_items ADD COLUMN IF NOT EXISTS description TEXT;

-- Only one active boost per user
CREATE UNIQUE INDEX IF NOT EXISTS inventory_items_one_active_boost
  ON public.inventory_items (user_id)
  WHERE is_active = true AND is_boost = true;

-- story_chapters
CREATE TABLE IF NOT EXISTS public.story_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_idx INTEGER NOT NULL,
  title TEXT NOT NULL,
  narrative TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'locked',
  boss_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.story_chapters TO authenticated;
GRANT ALL ON public.story_chapters TO service_role;

ALTER TABLE public.story_chapters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own chapters" ON public.story_chapters
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER story_chapters_touch_updated_at
  BEFORE UPDATE ON public.story_chapters
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX IF NOT EXISTS story_chapters_user_order_idx
  ON public.story_chapters(user_id, order_idx);

CREATE INDEX IF NOT EXISTS quests_chapter_idx ON public.quests(chapter_id);
