import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAnalytics } from "@/lib/analytics.functions";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { useMemo } from "react";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({
    meta: [
      { title: "Statistiques — CareerQuest AI" },
      { name: "description", content: "Visualise ta progression et tes quêtes terminées." },
      { property: "og:title", content: "Statistiques — CareerQuest AI" },
      { property: "og:description", content: "Visualise ta progression et tes quêtes terminées." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalyticsPage,
});

const KINGDOM_COLORS = ["#FFC857", "#E8A33D", "#9F7AEA", "#4FD1C5", "#F687B3", "#90CDF4"];

function AnalyticsPage() {
  const { t, i18n } = useTranslation();
  const fn = useServerFn(getAnalytics);
  const { data } = useQuery({ queryKey: ["analytics"], queryFn: () => fn() });

  const dailyXp = useMemo(() => {
    const map = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      map.set(d, 0);
    }
    for (const ev of data?.events ?? []) {
      const d = ev.created_at.slice(0, 10);
      if (map.has(d)) map.set(d, (map.get(d) ?? 0) + ev.xp_delta);
    }
    return Array.from(map.entries()).map(([d, xp]) => ({
      date: d.slice(5),
      xp,
    }));
  }, [data]);

  const cumXp = useMemo(() => {
    let total = 0;
    return dailyXp.map((d) => ({ date: d.date, total: (total += d.xp) }));
  }, [dailyXp]);

  const kingdomDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of data?.quests ?? []) {
      if (q.status !== "completed") continue;
      map.set(q.kingdom, (map.get(q.kingdom) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [data]);

  const heatmap = useMemo(() => {
    const days: { date: string; xp: number }[] = [];
    const map = new Map<string, number>();
    for (const ev of data?.events ?? []) {
      const d = ev.created_at.slice(0, 10);
      map.set(d, (map.get(d) ?? 0) + ev.xp_delta);
    }
    for (let i = 89; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      days.push({ date: d, xp: map.get(d) ?? 0 });
    }
    return days;
  }, [data]);

  const maxHeat = Math.max(1, ...heatmap.map((h) => h.xp));

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <PageHeader
          eyebrow={t("analytics.eyebrow")}
          title={t("analytics.title")}
          description={t("analytics.subtitle")}
        />

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          <div className="rounded-xl glass-panel-strong p-5 border-gold/15">
            <h3 className="font-display tracking-wider text-gold mb-3">{t("analytics.daily")}</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyXp}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#888" }} />
                <YAxis tick={{ fontSize: 10, fill: "#888" }} />
                <Tooltip
                  contentStyle={{ background: "#0c0c11", border: "1px solid rgba(255,200,87,.2)" }}
                />
                <Bar dataKey="xp" fill="#FFC857" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl glass-panel-strong p-5 border-gold/15">
            <h3 className="font-display tracking-wider text-gold mb-3">
              {t("analytics.cumulative")}
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={cumXp}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFC857" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="#FFC857" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#888" }} />
                <YAxis tick={{ fontSize: 10, fill: "#888" }} />
                <Tooltip
                  contentStyle={{ background: "#0c0c11", border: "1px solid rgba(255,200,87,.2)" }}
                />
                <Area type="monotone" dataKey="total" stroke="#FFC857" fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl glass-panel-strong p-5 border-gold/15">
            <h3 className="font-display tracking-wider text-gold mb-3">
              {t("analytics.kingdoms")}
            </h3>
            {kingdomDist.length === 0 ? (
              <p className="text-sm text-foreground/40 italic">{t("analytics.empty")}</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={kingdomDist}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={85}
                  >
                    {kingdomDist.map((_, i) => (
                      <Cell key={i} fill={KINGDOM_COLORS[i % KINGDOM_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#0c0c11",
                      border: "1px solid rgba(255,200,87,.2)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-xl glass-panel-strong p-5 border-gold/15">
            <h3 className="font-display tracking-wider text-gold mb-3">{t("analytics.heatmap")}</h3>
            <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1">
              {heatmap.map((h) => {
                const intensity = h.xp / maxHeat;
                const opacity = h.xp === 0 ? 0.08 : 0.2 + intensity * 0.8;
                return (
                  <div
                    key={h.date}
                    title={`${h.date}: ${h.xp} XP`}
                    className="aspect-square rounded-sm"
                    style={{ background: `rgba(255,200,87,${opacity})` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
