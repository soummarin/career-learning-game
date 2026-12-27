import { useTranslation } from "react-i18next";
import { ScrollText, Loader2, CheckCircle2, Plus } from "lucide-react";
import { useGame, useCompleteQuest, useTickQuest } from "@/lib/use-game";
import type { QuestRow } from "@/lib/game.functions";

const TIER_COLORS: Record<string, string> = {
  I: "border-white/25 bg-white/5 text-foreground/70",
  II: "border-gold/30 bg-gold/10 text-gold-soft",
  III: "border-gold/40 bg-gold/15 text-gold",
  IV: "border-purple-400/40 bg-purple-400/10 text-purple-300",
  V: "border-rose-500/50 bg-rose-500/15 text-rose-300",
};

export function QuestsList({ limit }: { limit?: number }) {
  const { t } = useTranslation();
  const { data, isLoading } = useGame();
  const tickMut = useTickQuest();
  const completeMut = useCompleteQuest();

  const all = (data?.quests ?? []).filter((q) => q.status === "active");
  const quests = limit ? all.slice(0, limit) : all;

  return (
    <section className="rounded-xl glass-panel p-5">
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0 flex items-center gap-2">
          <ScrollText className="size-4 shrink-0 text-gold" />
          <h3 className="font-display text-xl leading-none tracking-wider text-foreground truncate">
            {t("quests.active_title")}
          </h3>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold whitespace-nowrap">
          {t("quests.open_count", { count: all.length })}
        </span>
      </div>

      {isLoading && (
        <div className="grid place-items-center py-8 text-foreground/40">
          <Loader2 className="size-5 animate-spin" />
        </div>
      )}

      {!isLoading && quests.length === 0 && (
        <p className="text-sm text-foreground/45 italic px-1 py-4">{t("quests.empty")}</p>
      )}

      <ul className="space-y-3">
        {quests.map((q: QuestRow) => {
          const ready = q.progress >= 100;
          const busyId =
            (tickMut.isPending && tickMut.variables === q.id) ||
            (completeMut.isPending && completeMut.variables === q.id);
          return (
            <li
              key={q.id}
              className="group rounded-lg glass-panel p-4 hover:border-gold/30 transition-all"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 mb-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{q.title}</p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/40 truncate">
                    {q.kingdom} • {q.due_label ?? t("quests.open")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`rounded-sm border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest ${TIER_COLORS[q.tier] ?? TIER_COLORS.I}`}
                  >
                    {t("quests.tier")} {q.tier}
                  </span>
                  <span className="font-display text-base leading-none text-gold tabular-nums">
                    +{q.xp_reward} XP
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/45">
                  {t("quests.progress")}
                </span>
                <span
                  className={`text-[10px] font-bold tabular-nums ${ready ? "text-gold" : "text-foreground/60"}`}
                >
                  {q.progress}%{ready && ` · ${t("quests.ready_claim")}`}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-abyss">
                <div
                  className={`h-full transition-all ${
                    ready
                      ? "bg-gradient-to-r from-gold to-gold-soft shadow-[0_0_6px_var(--color-gold)]"
                      : "bg-gold/70"
                  }`}
                  style={{ width: `${q.progress}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                {!ready && (
                  <button
                    type="button"
                    disabled={busyId}
                    onClick={() => tickMut.mutate(q.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-gold/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/70 hover:border-gold/40 hover:text-gold disabled:opacity-50"
                  >
                    <Plus className="size-3" /> {t("quests.advance")}
                  </button>
                )}
                <button
                  type="button"
                  disabled={!ready || busyId}
                  onClick={() => completeMut.mutate(q.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-gold/15 border border-gold/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold hover:bg-gold/25 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="size-3" /> {t(ready ? "quests.claim" : "common.locked")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
