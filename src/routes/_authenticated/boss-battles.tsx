import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { useBosses, useStartBoss, useAttackBoss, useFleeBoss } from "@/lib/use-game";
import type { BossRow, BossAttemptRow } from "@/lib/bosses.functions";
import { Lock, Swords, Skull, Trophy, Loader2, Flag, Clock } from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/_authenticated/boss-battles")({
  head: () => ({
    meta: [
      { title: "Combats de boss — CareerQuest AI" },
      {
        name: "description",
        content: "Affronte les boss et gagne des récompenses dans CareerQuest.",
      },
      { property: "og:title", content: "Combats de boss — CareerQuest AI" },
      {
        property: "og:description",
        content: "Affronte les boss et gagne des récompenses dans CareerQuest.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BossBattlesPage,
});

function BossBattlesPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useBosses();
  const start = useStartBoss();
  const [activeBossId, setActiveBossId] = useState<string | null>(null);

  const bosses = data?.bosses ?? [];
  const attempts = data?.attempts ?? [];
  const level = data?.profile?.level ?? 1;
  const inProgress = attempts.find((a) => a.status === "in_progress") ?? null;
  const inProgressBoss = inProgress
    ? (bosses.find((b) => b.id === inProgress.boss_id) ?? null)
    : null;
  const victories = attempts.filter((a) => a.status === "victory").length;

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-8">
        <PageHeader
          eyebrow={t("boss.eyebrow")}
          title={t("boss.title")}
          description={t("boss.subtitle")}
          actions={
            <div className="rounded-md glass-panel-strong border-gold/30 px-3 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/55">
                {t("boss.slain")}
              </p>
              <p className="font-display text-2xl leading-none text-gold ember-text-glow">
                {victories}
              </p>
            </div>
          }
        />

        {isLoading ? (
          <div className="text-center py-20 text-foreground/40">
            <Loader2 className="size-6 mx-auto animate-spin" />
          </div>
        ) : (
          <>
            {inProgressBoss && inProgress && (
              <BattleModal
                boss={inProgressBoss}
                attempt={inProgress}
                onClose={() => setActiveBossId(null)}
              />
            )}
            {activeBossId &&
              !inProgress &&
              (() => {
                const b = bosses.find((x) => x.id === activeBossId);
                if (!b) return null;
                return (
                  <div
                    className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur p-4"
                    onClick={() => setActiveBossId(null)}
                  >
                    <div
                      className="w-full max-w-md rounded-xl glass-panel-strong border-gold/30 p-6 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="text-6xl mb-3">{b.art_emoji}</div>
                      <h3 className="font-display text-3xl text-gold ember-text-glow">
                        {b.name.toUpperCase()}
                      </h3>
                      <p className="text-[10px] uppercase tracking-widest text-foreground/45 mt-1">
                        {b.kingdom} · {t("quests.tier")} {b.tier} · {t("boss.hp")}{" "}
                        {b.hp.toLocaleString()}
                      </p>
                      <p className="mt-4 text-sm text-foreground/70 italic">
                        "{t(`catalog.bosses.${b.slug}`, { defaultValue: b.lore ?? "" })}"
                      </p>
                      <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
                        <Stat label="XP" value={`+${b.xp_reward}`} />
                        <Stat label={t("boss.gold")} value={`+${b.gold_reward}`} />
                        <Stat label={t("boss.time")} value={`${b.time_limit_minutes}m`} />
                      </div>
                      <div className="mt-5 flex gap-2">
                        <button
                          onClick={() => setActiveBossId(null)}
                          className="flex-1 rounded-md border border-gold/20 px-3 py-2.5 text-xs font-bold uppercase tracking-widest text-foreground/70 hover:border-gold/40"
                        >
                          {t("boss.retreat")}
                        </button>
                        <button
                          disabled={start.isPending}
                          onClick={() =>
                            start.mutate(b.id, { onSuccess: () => setActiveBossId(null) })
                          }
                          className="flex-1 rounded-md bg-ember/20 border border-ember/50 px-3 py-2.5 text-xs font-bold uppercase tracking-widest text-ember hover:bg-ember/30 disabled:opacity-40"
                        >
                          {start.isPending ? (
                            <Loader2 className="size-3.5 animate-spin mx-auto" />
                          ) : (
                            t("boss.engage")
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {bosses.map((b) => {
                const locked = level < b.required_level;
                const slainBefore = attempts.some(
                  (a) => a.boss_id === b.id && a.status === "victory",
                );
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => !locked && !inProgress && setActiveBossId(b.id)}
                    disabled={locked || !!inProgress}
                    className={`group text-left rounded-xl glass-panel-strong p-5 border transition-all ${
                      locked
                        ? "border-foreground/10 opacity-50 cursor-not-allowed"
                        : "border-gold/20 hover:border-ember/60 hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-5xl">{b.art_emoji}</div>
                      {locked ? (
                        <div className="flex items-center gap-1 text-foreground/50">
                          <Lock className="size-3" />
                          <span className="text-[10px] uppercase tracking-widest">
                            L{b.required_level}+
                          </span>
                        </div>
                      ) : slainBefore ? (
                        <div className="flex items-center gap-1 text-gold">
                          <Trophy className="size-3" />
                          <span className="text-[10px] uppercase tracking-widest">
                            {t("boss.slain")}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-ember">
                          <Swords className="size-3" />
                          <span className="text-[10px] uppercase tracking-widest">
                            {t("boss.ready")}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="mt-3 font-display text-xl text-gold leading-tight">{b.name}</p>
                    <p className="text-[10px] uppercase tracking-widest text-foreground/45 mt-0.5">
                      {b.kingdom} · {t("quests.tier")} {b.tier}
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                      <MiniStat label={t("boss.hp")} value={b.hp.toLocaleString()} />
                      <MiniStat label="XP" value={`+${b.xp_reward}`} />
                      <MiniStat label={t("boss.time")} value={`${b.time_limit_minutes}m`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function BattleModal({
  boss,
  attempt,
}: {
  boss: BossRow;
  attempt: BossAttemptRow;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const attack = useAttackBoss();
  const flee = useFleeBoss();
  const [elapsed, setElapsed] = useState(() =>
    Math.floor((Date.now() - new Date(attempt.started_at).getTime()) / 1000),
  );
  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const totalSec = boss.time_limit_minutes * 60;
  const remaining = Math.max(0, totalSec - elapsed);
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const hpPct = Math.round((attempt.hp_remaining / boss.hp) * 100);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/85 backdrop-blur p-4">
      <div className="w-full max-w-lg rounded-xl glass-panel-strong border-ember/40 p-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ember">
            {t("boss.combat")}
          </p>
          <div className="flex items-center gap-1 text-xs tabular-nums text-foreground/70">
            <Clock className="size-3" /> {mm}:{ss}
          </div>
        </div>
        <div className="text-center">
          <div className="text-7xl mb-2 animate-pulse">{boss.art_emoji}</div>
          <h3 className="font-display text-3xl text-gold ember-text-glow">
            {boss.name.toUpperCase()}
          </h3>
        </div>
        <div className="mt-5">
          <div className="flex justify-between text-[10px] uppercase tracking-widest text-foreground/55 mb-1">
            <span>{t("boss.hp")}</span>
            <span className="tabular-nums">
              {attempt.hp_remaining.toLocaleString()} / {boss.hp.toLocaleString()}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-abyss ring-1 ring-ember/30">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-ember transition-all"
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
          <Stat label={t("boss.damage")} value={attempt.damage_dealt.toLocaleString()} />
          <Stat label={t("boss.reward")} value={`+${boss.xp_reward} XP`} />
        </div>
        <div className="mt-5 flex gap-2">
          <button
            disabled={flee.isPending}
            onClick={() => flee.mutate(attempt.id)}
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-md border border-foreground/20 px-3 py-2.5 text-xs font-bold uppercase tracking-widest text-foreground/60 hover:border-foreground/40"
          >
            <Flag className="size-3" /> {t("boss.flee")}
          </button>
          <button
            disabled={attack.isPending || remaining === 0}
            onClick={() => attack.mutate(attempt.id)}
            className="flex-[2] inline-flex items-center justify-center gap-2 rounded-md bg-ember/20 border border-ember/50 px-3 py-2.5 text-xs font-bold uppercase tracking-widest text-ember hover:bg-ember/30 disabled:opacity-40"
          >
            {attack.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Skull className="size-3.5" />
            )}
            {t("boss.strike")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-abyss/60 py-2">
      <p className="text-[9px] font-bold uppercase tracking-widest text-foreground/45">{label}</p>
      <p className="font-display text-lg text-gold tabular-nums">{value}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-sm bg-abyss/60 py-1.5">
      <p className="text-[8px] font-bold uppercase tracking-widest text-foreground/40">{label}</p>
      <p className="font-display text-xs text-gold tabular-nums">{value}</p>
    </div>
  );
}
