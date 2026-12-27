import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { useStory, useGenerateStory, useCompleteQuest, useTickQuest } from "@/lib/use-game";
import { BookOpen, Loader2, Sparkles, Lock, CheckCircle2, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/story")({
  head: () => ({
    meta: [
      { title: "Mode Histoire — CareerQuest AI" },
      { name: "description", content: "Découvre ta saga personnalisée et ses quêtes de carrière." },
      { property: "og:title", content: "Mode Histoire — CareerQuest AI" },
      {
        property: "og:description",
        content: "Découvre ta saga personnalisée et ses quêtes de carrière.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StoryPage,
});

function StoryPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useStory();
  const gen = useGenerateStory();
  const tick = useTickQuest();
  const complete = useCompleteQuest();

  const chapters = data?.chapters ?? [];
  const quests = data?.quests ?? [];

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-8">
        <PageHeader
          eyebrow={t("story.eyebrow")}
          title={t("story.title")}
          description={t("story.subtitle")}
          actions={
            <button
              onClick={() => gen.mutate(chapters.length > 0)}
              disabled={gen.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-gold/15 border border-gold/30 px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-gold hover:bg-gold/25 disabled:opacity-50"
            >
              {gen.isPending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Sparkles className="size-3" />
              )}
              {chapters.length > 0 ? t("story.reforge") : t("story.forge")}
            </button>
          }
        />

        {isLoading && (
          <div className="grid place-items-center py-16 text-foreground/40">
            <Loader2 className="size-6 animate-spin" />
          </div>
        )}

        {!isLoading && chapters.length === 0 && (
          <div className="rounded-xl glass-panel-strong p-10 text-center border-gold/20">
            <BookOpen className="size-10 mx-auto mb-3 text-gold" />
            <p className="font-display text-3xl text-gold mb-2">{t("story.awaits")}</p>
            <p className="text-sm text-foreground/55 mb-5">{t("story.empty")}</p>
            <button
              onClick={() => gen.mutate(false)}
              disabled={gen.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-2.5 font-display text-lg tracking-[0.18em] text-background hover:brightness-110 disabled:opacity-50"
            >
              {gen.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {t("story.forge")}
            </button>
          </div>
        )}

        <div className="space-y-6">
          {chapters.map((c, idx) => {
            const chQuests = quests.filter((q) => q.chapter_id === c.id);
            const done = chQuests.filter((q) => q.status === "completed").length;
            const pct = chQuests.length ? Math.round((done / chQuests.length) * 100) : 0;
            const locked = c.status === "locked";
            return (
              <section
                key={c.id}
                className={`rounded-xl glass-panel-strong p-6 border ${
                  locked
                    ? "border-white/5 opacity-60"
                    : c.status === "completed"
                      ? "border-emerald-500/30"
                      : "border-gold/30"
                }`}
              >
                <header className="flex items-start justify-between gap-4 mb-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold/70">
                      {t("story.chapter", { number: idx + 1 })} ·{" "}
                      {t(`story.${c.status}`, { defaultValue: c.status })}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl tracking-wider text-gold flex items-center gap-2">
                      {locked && <Lock className="size-4" />}
                      {c.title}
                    </h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-2xl text-gold tabular-nums">{pct}%</p>
                    <p className="text-[10px] uppercase tracking-widest text-foreground/40">
                      {done}/{chQuests.length}
                    </p>
                  </div>
                </header>
                <p className="text-sm text-foreground/70 italic mb-4 leading-relaxed">
                  {c.narrative}
                </p>

                {!locked && (
                  <ul className="space-y-2">
                    {chQuests.map((q) => {
                      const ready = q.progress >= 100;
                      const completed = q.status === "completed";
                      return (
                        <li
                          key={q.id}
                          className={`rounded-lg border p-3 flex items-center gap-3 ${
                            completed
                              ? "border-emerald-500/20 bg-emerald-500/5"
                              : ready
                                ? "border-gold/40 bg-gold/5"
                                : "border-white/10"
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-semibold truncate ${completed ? "line-through text-foreground/50" : ""}`}
                            >
                              {q.title}
                            </p>
                            <p className="text-[10px] uppercase tracking-widest text-foreground/40">
                              {t("quests.tier")} {q.tier} · +{q.xp_reward} XP · {q.progress}%
                            </p>
                          </div>
                          {!completed && (
                            <div className="flex gap-1.5 shrink-0">
                              {!ready && (
                                <button
                                  aria-label={t("quests.advance")}
                                  onClick={() => tick.mutate(q.id)}
                                  disabled={tick.isPending}
                                  className="rounded-md border border-gold/20 p-1.5 text-foreground/60 hover:text-gold hover:border-gold/40 disabled:opacity-50"
                                >
                                  <Plus className="size-3" />
                                </button>
                              )}
                              <button
                                aria-label={t("quests.claim")}
                                onClick={() => complete.mutate(q.id)}
                                disabled={!ready || complete.isPending}
                                className="rounded-md bg-gold/15 border border-gold/30 px-2 py-1.5 text-gold hover:bg-gold/25 disabled:opacity-30"
                              >
                                <CheckCircle2 className="size-3" />
                              </button>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
