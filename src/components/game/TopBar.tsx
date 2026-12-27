import { useTranslation } from "react-i18next";
import { Flame, Coins, Swords, LogOut } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { HERO_AVATAR } from "@/lib/game-data";
import { useGame } from "@/lib/use-game";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { MobileNav } from "./MobileNav";
import { NotifBell } from "./NotifBell";

export function TopBar() {
  const { t } = useTranslation();
  const { data } = useGame();
  const profile = data?.profile;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const level = profile?.level ?? 1;
  const xpToNext = data?.xpToNext ?? 1000;
  const xp = profile?.xp ?? 0;
  const xpPct = Math.min(100, Math.round((xp / xpToNext) * 100));

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-gold/10 glass-panel px-4 py-3 sm:gap-6 sm:px-8">
      <div className="flex min-w-0 items-center gap-4 sm:gap-6">
        <MobileNav />
        <div className="hidden md:flex items-center gap-3">
          <div className="text-center shrink-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-foreground/50">
              {t("topbar.level")}
            </p>
            <p className="font-display text-3xl leading-none text-gold ember-text-glow">{level}</p>
          </div>
          <div className="h-10 w-px bg-gold/15" />
          <div className="w-48 lg:w-64">
            <div className="mb-1 flex items-end justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-gold">
                {t("topbar.xp_to_next")}
              </span>
              <span className="text-[10px] font-semibold tabular-nums text-foreground/70">
                {xp.toLocaleString()} / {xpToNext.toLocaleString()}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-abyss ring-1 ring-gold/15">
              <div
                className="h-full bg-gradient-to-r from-gold-soft to-gold transition-all"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </div>
        <Link
          to="/quests"
          className="hidden xl:inline-flex items-center gap-2 rounded-md border border-gold/15 px-3 py-2 text-sm text-foreground/60 hover:text-gold"
        >
          <Swords className="size-4" />
          {t("nav.quests")}
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden sm:flex items-center gap-2 rounded-md glass-panel-strong px-3 py-1.5 border-gold/15">
          <Coins className="size-3.5 text-gold" />
          <span className="font-display text-lg leading-none text-gold tabular-nums">
            {(profile?.gold ?? 0).toLocaleString()}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-widest text-foreground/40">
            GP
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-md glass-panel-strong px-3 py-1.5 border-ember/25">
          <Flame className="size-3.5 text-ember" />
          <span className="font-display text-lg leading-none text-ember tabular-nums">
            {profile?.streak ?? 0}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-widest text-foreground/40">
            {t("topbar.streak")}
          </span>
        </div>
        <NotifBell />
        <button
          onClick={signOut}
          className="grid size-9 shrink-0 place-items-center rounded-md glass-panel border-gold/15 text-foreground/60 hover:text-gold transition-colors"
          aria-label={t("topbar.sign_out")}
          title={t("topbar.sign_out")}
        >
          <LogOut className="size-4" />
        </button>
        <div className="grid size-10 shrink-0 place-items-center rounded-full glass-panel-strong border-gold/40 overflow-hidden p-0.5">
          <img
            src={HERO_AVATAR}
            alt={profile?.display_name ?? "Hero"}
            width={40}
            height={40}
            className="size-full rounded-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}
