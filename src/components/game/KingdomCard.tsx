import { useTranslation } from "react-i18next";
import { Lock, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { Kingdom } from "@/lib/game-data";

export function KingdomCard({ kingdom, mastery }: { kingdom: Kingdom; mastery: number }) {
  const { t } = useTranslation();
  if (kingdom.locked) {
    return (
      <div className="group relative aspect-[4/3] overflow-hidden rounded-xl glass-panel border-dashed border-white/10 grid place-items-center text-center p-6">
        <div className="space-y-3">
          <div className="mx-auto grid size-12 place-items-center rounded-full border border-white/15 bg-white/[0.03]">
            <Lock className="size-5 text-foreground/30" />
          </div>
          <h3 className="font-display text-xl tracking-wide text-foreground/35">
            {t(`kingdoms.${kingdom.id}`, { defaultValue: kingdom.name })}
          </h3>
          <p className="text-[10px] uppercase tracking-[0.18em] text-foreground/25">
            {t("world.sealed", { level: kingdom.levelRequired })}
          </p>
        </div>
      </div>
    );
  }

  const completed = mastery >= 100;

  return (
    <Link
      to="/quests"
      className="group relative aspect-[4/3] block overflow-hidden rounded-xl glass-panel border-white/5 hover:border-ember/40 transition-all text-left"
    >
      <img
        src={kingdom.image}
        alt={t(`kingdoms.${kingdom.id}`, { defaultValue: kingdom.name })}
        width={800}
        height={600}
        loading="lazy"
        className="absolute inset-0 size-full object-cover opacity-55 group-hover:opacity-75 group-hover:scale-105 transition-all duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/30 to-transparent" />

      <div className="absolute right-3 top-3 rounded-sm bg-abyss/70 px-2 py-0.5 backdrop-blur-sm">
        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-ember">
          {t("world.domain", { number: kingdom.domain.split(" ")[1] })}
        </span>
      </div>

      {completed && (
        <div className="absolute left-3 top-3 rounded-sm bg-gold px-2 py-0.5 ember-glow">
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-background">
            {t("world.conquered")}
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5">
        <h3 className="font-display text-2xl leading-tight tracking-wide text-foreground drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
          {t(`kingdoms.${kingdom.id}`, { defaultValue: kingdom.name })}
        </h3>
        <p className="text-xs text-foreground/65 mb-3">
          {t(`kingdom_taglines.${kingdom.id}`, { defaultValue: kingdom.tagline })}
        </p>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-ember to-gold shadow-[0_0_8px_var(--color-ember)] transition-all"
            style={{ width: `${mastery}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.14em]">
          <span className="font-semibold text-foreground/55 tabular-nums">
            {t("world.mastery", { count: mastery })}
          </span>
          <span className="flex items-center gap-1 font-bold text-gold opacity-0 group-hover:opacity-100 transition-opacity">
            {t("world.enter")} <ArrowRight className="size-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}
