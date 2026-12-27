import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import type { LucideIcon } from "lucide-react";
import { useHistory } from "@/lib/use-game";
import {
  Loader2,
  Sparkles,
  Trophy,
  Zap,
  Coins,
  Flame,
  Skull,
  Award,
  Network,
  ShoppingBag,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "Chronique — CareerQuest AI" },
      { name: "description", content: "Retrouve ton historique d’XP et de récompenses." },
      { property: "og:title", content: "Chronique — CareerQuest AI" },
      { property: "og:description", content: "Retrouve ton historique d’XP et de récompenses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

const KIND_META: Record<string, { icon: LucideIcon; label: string; color: string }> = {
  quest_complete: {
    icon: Trophy,
    label: "history.quest_claimed",
    color: "text-gold border-gold/30 bg-gold/10",
  },
  boss_victory: {
    icon: Skull,
    label: "history.boss_victory",
    color: "text-ember border-ember/40 bg-ember/15",
  },
  achievement: {
    icon: Award,
    label: "history.achievement",
    color: "text-gold border-gold/30 bg-gold/10",
  },
  perk_unlock: {
    icon: Network,
    label: "history.perk_unlock",
    color: "text-gold border-gold/30 bg-gold/10",
  },
  shop_purchase: {
    icon: ShoppingBag,
    label: "history.shop_purchase",
    color: "text-gold-soft border-gold/30 bg-gold/10",
  },
  level_up: {
    icon: Sparkles,
    label: "history.level_up",
    color: "text-ember border-ember/40 bg-ember/15",
  },
};

function fmtDate(d: string, locale: string) {
  const dt = new Date(d);
  return dt.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryPage() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useHistory();
  const events = data?.events ?? [];
  const profile = data?.profile;

  const totalXp = profile?.total_xp ?? 0;
  const claims = events.filter((e) => e.kind === "quest_complete").length;
  const levelUps = events.filter((e) => e.kind === "level_up").length;
  const totalGold = events.reduce((s, e) => s + e.gold_delta, 0);

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-8">
        <PageHeader
          eyebrow={t("history.eyebrow")}
          title={t("history.title")}
          description={t("history.subtitle")}
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat
            icon={Zap}
            label={t("history.total_xp")}
            value={totalXp.toLocaleString()}
            accent="text-gold"
          />
          <Stat icon={Trophy} label={t("history.claims")} value={claims} accent="text-gold" />
          <Stat icon={Sparkles} label={t("history.levels")} value={levelUps} accent="text-ember" />
          <Stat
            icon={Coins}
            label={t("history.gold")}
            value={totalGold.toLocaleString()}
            accent="text-gold-soft"
          />
        </div>

        <section className="rounded-xl glass-panel p-5">
          <div className="mb-4 flex items-center gap-2">
            <Flame className="size-4 text-ember" />
            <h3 className="font-display text-xl tracking-wider text-foreground">
              {t("history.chronicle")}
            </h3>
            <span className="ml-auto text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/40">
              {t("history.entries", { count: events.length })}
            </span>
          </div>

          {isLoading && (
            <div className="grid place-items-center py-12 text-foreground/40">
              <Loader2 className="size-5 animate-spin" />
            </div>
          )}

          {!isLoading && events.length === 0 && (
            <p className="text-sm text-foreground/45 italic py-6">{t("history.empty")}</p>
          )}

          <ol className="relative space-y-3 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-gold/15">
            {events.map((e) => {
              const meta = KIND_META[e.kind] ?? KIND_META.quest_complete;
              const Icon = meta.icon;
              return (
                <li key={e.id} className="relative pl-10">
                  <span
                    className={`absolute left-0 top-1 grid size-8 place-items-center rounded-full border ${meta.color}`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="rounded-lg glass-panel p-3 hover:border-gold/30 transition-colors">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-foreground/40">
                          {t(meta.label)} · {fmtDate(e.created_at, i18n.language)}
                        </p>
                        <p className="font-semibold text-sm text-foreground truncate mt-0.5">
                          {e.title}
                        </p>
                        {e.meta?.kingdom && (
                          <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/40 mt-0.5">
                            {e.meta.kingdom} · {t("quests.tier")} {e.meta.tier} ·{" "}
                            {t(`rarity.${e.meta.rarity}`, { defaultValue: e.meta.rarity })}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {e.xp_delta > 0 && (
                          <p className="font-display text-lg leading-none text-gold tabular-nums">
                            +{e.xp_delta} XP
                          </p>
                        )}
                        {e.gold_delta !== 0 && (
                          <p className="text-[10px] font-bold tabular-nums text-gold-soft">
                            {e.gold_delta > 0 ? "+" : ""}
                            {e.gold_delta} GP
                          </p>
                        )}
                        {e.meta?.streak && (
                          <p className="text-[9px] uppercase tracking-widest text-ember">
                            🔥 {e.meta.streak}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </AppShell>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <div className="rounded-xl glass-panel-strong p-4 border-gold/15">
      <div className="flex items-center gap-2 text-foreground/50">
        <Icon className={`size-3.5 ${accent}`} />
        <p className="text-[10px] font-bold uppercase tracking-[0.18em]">{label}</p>
      </div>
      <p className={`mt-2 font-display text-3xl tabular-nums ${accent}`}>{value}</p>
    </div>
  );
}
