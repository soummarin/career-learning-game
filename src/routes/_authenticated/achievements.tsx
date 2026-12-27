import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyAchievements } from "@/lib/achievements.functions";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";

export const Route = createFileRoute("/_authenticated/achievements")({
  head: () => ({
    meta: [
      { title: "Succès — CareerQuest AI" },
      { name: "description", content: "Découvre les récompenses de ton ascension." },
      { property: "og:title", content: "Succès — CareerQuest AI" },
      { property: "og:description", content: "Découvre les récompenses de ton ascension." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const { t, i18n } = useTranslation();
  const fn = useServerFn(listMyAchievements);
  const { data } = useQuery({ queryKey: ["achievements"], queryFn: () => fn() });
  const items = data ?? [];
  const unlocked = items.filter((a) => a.unlocked_at).length;

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <PageHeader
          eyebrow={t("achievements.eyebrow")}
          title={t("achievements.title")}
          description={`${t("achievements.unlocked", { count: unlocked, total: items.length })} · ${t("achievements.subtitle")}`}
        />
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => {
            const done = !!a.unlocked_at;
            return (
              <div
                key={a.slug}
                className={`rounded-xl p-5 border transition-all ${
                  done
                    ? "glass-panel-strong border-gold/40 ember-glow"
                    : "glass-panel border-white/5 opacity-60"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`grid size-14 place-items-center rounded-lg text-3xl ${
                      done ? "bg-gold/20" : "bg-white/5 grayscale"
                    }`}
                  >
                    {a.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-display text-lg tracking-wider ${done ? "text-gold" : "text-foreground/50"}`}
                    >
                      {t(`catalog.achievements.${a.slug}.name`, { defaultValue: a.name })}
                    </h3>
                    <p className="text-xs text-foreground/60 mt-1">
                      {t(`catalog.achievements.${a.slug}.description`, {
                        defaultValue: a.description,
                      })}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[10px] uppercase tracking-widest">
                      {a.xp_reward > 0 && <span className="text-gold">+{a.xp_reward} XP</span>}
                      {a.gold_reward > 0 && <span className="text-ember">+{a.gold_reward} GP</span>}
                      {done && (
                        <span className="ml-auto text-foreground/40">
                          {new Date(a.unlocked_at!).toLocaleDateString(i18n.language)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
