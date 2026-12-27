import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { CharacterPanel } from "@/components/game/CharacterPanel";
import { useGame, useGenerateRoadmap } from "@/lib/use-game";
import { Sparkles, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profil — CareerQuest AI" },
      { name: "description", content: "Retrouve les attributs et les progrès de ton héros." },
      { property: "og:title", content: "Profil — CareerQuest AI" },
      {
        property: "og:description",
        content: "Retrouve les attributs et les progrès de ton héros.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t } = useTranslation();
  const { data } = useGame();
  const roadmap = useGenerateRoadmap();
  const p = data?.profile;
  const completed = (data?.quests ?? []).filter((q) => q.status === "completed").length;
  const stats = [
    { label: t("profile.xp"), value: (p?.total_xp ?? 0).toLocaleString() },
    { label: t("profile.done"), value: completed.toString() },
    { label: t("profile.streak"), value: `${p?.streak ?? 0} 🔥` },
    { label: t("profile.gold"), value: (p?.gold ?? 0).toLocaleString() },
  ];

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-8">
        <PageHeader
          eyebrow={t("profile.eyebrow")}
          title={p?.display_name ?? t("world.adventurer")}
          description={t("profile.subtitle", {
            level: p?.level ?? 1,
            className: p?.class_name ?? t("world.adventurer"),
            goal: p?.goal ?? t("profile.goal"),
          })}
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
          <CharacterPanel />
          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl glass-panel-strong p-5 border-gold/10">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/45">
                  {s.label}
                </p>
                <p className="mt-2 font-display text-4xl leading-none text-gold ember-text-glow">
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
