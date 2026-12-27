import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { QuestsList } from "@/components/game/QuestsList";
import {
  useGame,
  useGenerateRoadmap,
  useCompleteQuest,
  usePerks,
  useTickQuest,
} from "@/lib/use-game";
import type { QuestRow } from "@/lib/game.functions";
import { PERK_BY_SLUG } from "@/lib/perks";
import { KINGDOMS } from "@/lib/game-data";
import { Sparkles, Loader2, Target, CheckCircle2, Plus, Trophy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/quests")({
  head: () => ({
    meta: [
      { title: "Tableau des quêtes — CareerQuest AI" },
      { name: "description", content: "Accepte tes missions et suis ton parcours de carrière." },
      { property: "og:title", content: "Tableau des quêtes — CareerQuest AI" },
      {
        property: "og:description",
        content: "Accepte tes missions et suis ton parcours de carrière.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QuestsPage,
});

function QuestsPage() {
  const { t } = useTranslation();
  const { data } = useGame();
  const quests = data?.quests ?? [];
  const activeQuests = quests.filter((q) => q.status === "active");
  const completed = quests.filter((q) => q.status === "completed");
  const claimReady = activeQuests.filter((q) => q.progress >= 100);
  const total = quests.length || 1;
  const overallPct = Math.round((completed.length / total) * 100);

  // Claim-ready quests first, then roadmap order. Oracle perks reveal more of them.
  const { data: perkState } = usePerks();
  const ownedPerks = perkState?.unlocked ?? [];
  const recommendedCount =
    1 + Math.max(0, ...ownedPerks.map((slug) => PERK_BY_SLUG[slug]?.bonusRecommended ?? 0));
  const recommendations = activeQuests
    .slice()
    .sort(
      (a, b) => Number(b.progress >= 100) - Number(a.progress >= 100) || a.order_idx - b.order_idx,
    )
    .slice(0, recommendedCount);

  const roadmap = useGenerateRoadmap();
  const tickMut = useTickQuest();
  const completeMut = useCompleteQuest();

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-8">
        <PageHeader
          eyebrow={t("quests.eyebrow")}
          title={t("quests.title")}
          description={t("quests.subtitle")}
          actions={
            <button
              onClick={() => roadmap.mutate(true)}
              disabled={roadmap.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-gold/15 border border-gold/30 px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-gold hover:bg-gold/25 disabled:opacity-50"
            >
              {roadmap.isPending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Sparkles className="size-3" />
              )}
              {t("quests.regenerate")}
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
          <QuestsList />
          <aside className="space-y-4">
            {recommendations.map((recommended) => (
              <div
                key={recommended.id}
                className="rounded-xl glass-panel-strong p-5 border-gold/30 relative overflow-hidden"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-gold/10 blur-3xl"
                />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="size-3.5 text-gold" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                      {t("quests.recommended")}
                    </p>
                  </div>
                  <p className="font-display text-xl leading-tight text-foreground">
                    {recommended.title}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/45 mt-1">
                    {recommended.kingdom} · {t("quests.tier")} {recommended.tier} · +
                    {recommended.xp_reward} XP
                  </p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-abyss">
                    <div
                      className={`h-full transition-all ${recommended.progress >= 100 ? "bg-gradient-to-r from-gold to-gold-soft shadow-[0_0_8px_var(--color-gold)]" : "bg-gold/70"}`}
                      style={{ width: `${recommended.progress}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] font-bold tabular-nums text-foreground/60">
                    {t("quests.percent_complete", { count: recommended.progress })}
                  </p>
                  <div className="mt-3 flex gap-2">
                    {recommended.progress < 100 ? (
                      <button
                        type="button"
                        disabled={tickMut.isPending}
                        onClick={() => tickMut.mutate(recommended.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-md border border-gold/25 px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/80 hover:border-gold/50 hover:text-gold disabled:opacity-50"
                      >
                        <Plus className="size-3" /> {t("quests.advance")}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={recommended.progress < 100 || completeMut.isPending}
                      onClick={() => completeMut.mutate(recommended.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-gold/20 border border-gold/40 px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-gold hover:bg-gold/30 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="size-3" />{" "}
                      {t(recommended.progress >= 100 ? "quests.claim" : "common.locked")}
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-xl glass-panel-strong p-5 border-gold/15">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="size-3.5 text-gold" />
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold/70">
                  {t("quests.roadmap_progress")}
                </p>
              </div>
              <p className="font-display text-5xl text-gold ember-text-glow tabular-nums">
                {overallPct}%
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-abyss ring-1 ring-gold/15">
                <div
                  className="h-full bg-gradient-to-r from-gold-soft to-gold transition-all"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <Mini label={t("quests.active")} value={activeQuests.length} />
                <Mini label={t("quests.ready")} value={claimReady.length} accent="text-ember" />
                <Mini label={t("quests.done")} value={completed.length} />
              </div>
            </div>

            {ownedPerks.includes("oracle_iv") && <KingdomHeatmap quests={quests} />}

            <div className="rounded-xl glass-panel p-5">
              <p className="text-sm text-foreground/65">{t("quests.oracle_hint")}</p>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function KingdomHeatmap({ quests }: { quests: QuestRow[] }) {
  const { t } = useTranslation();
  const rows = KINGDOMS.map((k) => ({
    id: k.id,
    name: k.name,
    done: quests.filter((q) => q.kingdom === k.name && q.status === "completed").length,
  }));
  const max = Math.max(1, ...rows.map((r) => r.done));
  return (
    <div className="rounded-xl glass-panel-strong p-5 border-gold/15">
      <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gold/70">
        {t("quests.heatmap")}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {rows.map((r) => (
          <div
            key={r.id}
            className="rounded-md p-2"
            style={{ background: `rgba(255,200,87,${0.05 + (r.done / max) * 0.35})` }}
          >
            <p className="font-display text-xl leading-none text-gold tabular-nums">{r.done}</p>
            <p className="mt-1 text-[10px] text-foreground/60">
              {t(`kingdoms.${r.id}`, { defaultValue: r.name })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Mini({
  label,
  value,
  accent = "text-foreground",
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-md bg-abyss/60 py-2">
      <p className={`font-display text-2xl leading-none tabular-nums ${accent}`}>{value}</p>
      <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-foreground/40">
        {label}
      </p>
    </div>
  );
}
