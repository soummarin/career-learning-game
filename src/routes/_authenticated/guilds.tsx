import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { useGuilds, useJoinGuild, useLeaveGuild } from "@/lib/use-game";
import { Loader2, Users, Trophy, LogOut, Crown, Flame } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/guilds")({
  head: () => ({
    meta: [
      { title: "Guildes — CareerQuest AI" },
      {
        name: "description",
        content: "Rejoins tes compagnons et découvre les classements CareerQuest.",
      },
      { property: "og:title", content: "Guildes — CareerQuest AI" },
      {
        property: "og:description",
        content: "Rejoins tes compagnons et découvre les classements CareerQuest.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GuildsPage,
});

type Tab = "guilds" | "global" | "mine";

function GuildsPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useGuilds();
  const join = useJoinGuild();
  const leave = useLeaveGuild();
  const [tab, setTab] = useState<Tab>("guilds");

  const guilds = data?.guilds ?? [];
  const leaderboard = data?.leaderboard ?? [];
  const myGuildId = data?.myGuildId ?? null;
  const me = data?.currentUserId ?? "";
  const myGuild = myGuildId ? guilds.find((g) => g.id === myGuildId) : null;

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <PageHeader
          eyebrow={t("guild.eyebrow")}
          title={t("guild.title")}
          description={t("guild.subtitle")}
          actions={
            myGuild && (
              <button
                onClick={() => leave.mutate()}
                disabled={leave.isPending}
                className="inline-flex items-center gap-1.5 rounded-md border border-foreground/20 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-foreground/60 hover:border-ember/40 hover:text-ember"
              >
                <LogOut className="size-3" /> {t("guild.leave", { name: myGuild.name })}
              </button>
            )
          }
        />

        <div className="inline-flex rounded-lg glass-panel-strong border-gold/15 p-1">
          {(
            [
              ["guilds", t("guild.guilds")],
              ["global", t("guild.global")],
              ["mine", t("guild.mine")],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] rounded-md transition-all ${
                tab === k ? "bg-gold/15 text-gold" : "text-foreground/50 hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-foreground/40">
            <Loader2 className="size-6 mx-auto animate-spin" />
          </div>
        ) : tab === "guilds" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {guilds.map((g) => {
              const mine = g.id === myGuildId;
              return (
                <div
                  key={g.id}
                  className={`rounded-xl glass-panel-strong p-5 border transition-all ${
                    mine ? "border-gold ring-2 ring-gold/30" : "border-gold/15 hover:border-gold/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-5xl">{g.emblem}</div>
                    {mine && <Crown className="size-4 text-gold" />}
                  </div>
                  <p className="mt-3 font-display text-xl text-gold leading-tight">{g.name}</p>
                  <p className="text-[10px] uppercase tracking-widest text-foreground/45 mt-0.5">
                    {g.kingdom}
                  </p>
                  {g.motto && <p className="mt-2 text-xs italic text-foreground/60">"{g.motto}"</p>}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-md bg-abyss/60 py-2">
                      <p className="text-[9px] uppercase tracking-widest text-foreground/40 flex items-center justify-center gap-1">
                        <Users className="size-2.5" /> {t("guild.members")}
                      </p>
                      <p className="font-display text-lg text-gold tabular-nums">
                        {g.member_count}
                      </p>
                    </div>
                    <div className="rounded-md bg-abyss/60 py-2">
                      <p className="text-[9px] uppercase tracking-widest text-foreground/40 flex items-center justify-center gap-1">
                        <Trophy className="size-2.5" /> XP
                      </p>
                      <p className="font-display text-lg text-gold tabular-nums">
                        {g.total_xp.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    disabled={join.isPending || mine}
                    onClick={() => join.mutate(g.id)}
                    className="mt-4 w-full rounded-md bg-gold/15 border border-gold/35 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-gold hover:bg-gold/25 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {mine ? t("guild.yours") : myGuildId ? t("guild.switch") : t("guild.join")}
                  </button>
                </div>
              );
            })}
          </div>
        ) : tab === "global" ? (
          <LeaderboardList rows={leaderboard} highlightId={me} />
        ) : (
          <div>
            {myGuild ? (
              <LeaderboardList
                rows={data?.myGuildLeaderboard ?? []}
                highlightId={me}
                title={myGuild.name}
              />
            ) : (
              <div className="rounded-xl glass-panel-strong border-gold/15 p-10 text-center">
                <Users className="size-8 text-gold/50 mx-auto mb-3" />
                <p className="font-display text-2xl text-gold mb-1">{t("guild.empty")}</p>
                <p className="text-sm text-foreground/55">{t("guild.empty_hint")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function LeaderboardList({
  rows,
  highlightId,
  title,
}: {
  rows: Array<{
    id: string;
    display_name: string;
    class_name: string | null;
    level: number;
    total_xp: number;
    streak: number;
  }>;
  highlightId: string;
  title?: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl glass-panel-strong border-gold/15 overflow-hidden">
      {title && (
        <div className="px-5 py-3 border-b border-gold/10 bg-gold/5">
          <p className="font-display text-lg text-gold">{title}</p>
        </div>
      )}
      <div className="divide-y divide-gold/10">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-foreground/45">{t("guild.no_heroes")}</p>
        ) : (
          rows.map((r, i) => {
            const me = r.id === highlightId;
            return (
              <div
                key={r.id}
                className={`grid grid-cols-[40px_minmax(0,1fr)_auto_auto] items-center gap-4 px-4 sm:px-5 py-3 ${
                  me ? "bg-gold/10" : "hover:bg-white/5"
                }`}
              >
                <div
                  className={`font-display text-xl tabular-nums text-center ${i < 3 ? "text-gold ember-text-glow" : "text-foreground/40"}`}
                >
                  {i + 1}
                </div>
                <div className="min-w-0">
                  <p
                    className={`font-display text-base leading-none truncate ${me ? "text-gold" : "text-foreground"}`}
                  >
                    {r.display_name}
                  </p>
                  <p className="text-[10px] uppercase tracking-widest text-foreground/40 mt-0.5">
                    L{r.level} · {r.class_name ?? t("world.adventurer")}
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-1 text-ember text-xs">
                  <Flame className="size-3" />
                  <span className="tabular-nums">{r.streak}</span>
                </div>
                <div className="font-display text-lg text-gold tabular-nums">
                  {r.total_xp.toLocaleString()}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
