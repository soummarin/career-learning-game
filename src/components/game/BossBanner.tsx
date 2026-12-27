import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { Skull, Clock } from "lucide-react";
import { useBosses } from "@/lib/use-game";

/** The next boss to face: the easiest one not yet slain. Hidden once every boss is down. */
export function BossBanner() {
  const { t } = useTranslation();
  const { data } = useBosses();
  const slain = new Set(
    (data?.attempts ?? []).filter((a) => a.status === "victory").map((a) => a.boss_id),
  );
  const boss = (data?.bosses ?? []).find((b) => !slain.has(b.id));
  if (!data || !boss) return null;
  const locked = data.profile.level < boss.required_level;

  return (
    <section className="relative overflow-hidden rounded-xl glass-panel-strong p-6 sm:p-8 border-ember/30">
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-ember/20 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -right-20 size-64 rounded-full bg-rose-600/15 blur-3xl"
      />
      <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-ember px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-background">
              <Skull className="size-3" />
              {t("raid.next")}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
              <Clock className="size-3" />
              {locked
                ? t("skills.need_level", { level: boss.required_level })
                : t("raid.time_limit", { count: boss.time_limit_minutes })}
            </span>
          </div>
          <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-none tracking-wide text-foreground ember-text-glow">
            {boss.name.toUpperCase()}
          </h3>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ember">
            {boss.kingdom} · {t("quests.tier")} {boss.tier}
          </p>
          <p className="mt-3 max-w-xl text-sm text-foreground/65">
            {t(`catalog.bosses.${boss.slug}`, { defaultValue: boss.lore ?? "" })}
          </p>
          <div className="mt-3 inline-flex items-center gap-2 text-xs">
            <span className="text-foreground/50">{t("raid.reward")}</span>
            <span className="font-display text-xl leading-none text-gold tabular-nums">
              +{boss.xp_reward.toLocaleString()} XP
            </span>
            <span className="text-foreground/40">· +{boss.gold_reward.toLocaleString()} GP</span>
          </div>
        </div>
        <Link
          to="/boss-battles"
          className="shrink-0 rounded-md bg-ember px-6 py-3 font-display text-xl tracking-[0.18em] text-background ember-glow hover:brightness-110 transition-all"
        >
          {t("raid.prepare")}
        </Link>
      </div>
    </section>
  );
}
