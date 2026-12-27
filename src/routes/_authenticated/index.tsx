import { useTranslation } from "react-i18next";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { KingdomCard } from "@/components/game/KingdomCard";
import { CharacterPanel } from "@/components/game/CharacterPanel";
import { QuestsList } from "@/components/game/QuestsList";
import { BossBanner } from "@/components/game/BossBanner";
import { AchievementStrip } from "@/components/game/AchievementStrip";
import { KINGDOMS, kingdomMastery } from "@/lib/game-data";
import { useGame } from "@/lib/use-game";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Carte du monde — CareerQuest AI" },
      {
        name: "description",
        content: "Explore les royaumes et poursuis ton aventure CareerQuest.",
      },
      { property: "og:title", content: "Carte du monde — CareerQuest AI" },
      {
        property: "og:description",
        content: "Explore les royaumes et poursuis ton aventure CareerQuest.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { t } = useTranslation();
  const { data, isLoading } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    if (data?.profile && !data.profile.onboarded) {
      navigate({ to: "/onboarding" });
    }
  }, [data, navigate]);

  if (isLoading || !data) {
    return (
      <AppShell>
        <div className="grid place-items-center min-h-[60vh] text-gold/60">
          <Loader2 className="size-6 animate-spin" />
        </div>
      </AppShell>
    );
  }

  const heroName = data.profile?.display_name?.split(" ")[0] ?? t("world.adventurer");
  const level = data.profile?.level ?? 1;
  const enriched = KINGDOMS.map((k) => ({
    ...k,
    locked: k.levelRequired > level,
  }));

  return (
    <AppShell>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="px-4 py-6 sm:px-8 sm:py-8 space-y-8 min-w-0">
          <PageHeader
            eyebrow={t("world.welcome", { name: heroName })}
            title={t("world.title")}
            description={t("world.subtitle")}
          />

          <div
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 animate-slide-up"
            style={{ animationDelay: "60ms" }}
          >
            {enriched.map((k) => (
              <KingdomCard key={k.id} kingdom={k} mastery={kingdomMastery(k.name, data.quests)} />
            ))}
          </div>

          <div className="animate-slide-up" style={{ animationDelay: "160ms" }}>
            <BossBanner />
          </div>

          <div
            className="grid grid-cols-1 gap-5 lg:grid-cols-2 animate-slide-up"
            style={{ animationDelay: "220ms" }}
          >
            <QuestsList limit={3} />
            <AchievementStrip />
          </div>
        </section>

        <aside
          className="hidden xl:flex flex-col gap-5 border-l border-gold/10 p-6 animate-slide-up"
          style={{ animationDelay: "100ms" }}
        >
          <CharacterPanel />
        </aside>
      </div>
    </AppShell>
  );
}
