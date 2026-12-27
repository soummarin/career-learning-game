import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { useGame, useToggleBoost } from "@/lib/use-game";
import { Loader2, Power } from "lucide-react";

const RARITY: Record<string, string> = {
  common: "border-white/15 text-foreground/60 bg-white/[0.03]",
  rare: "border-sky-400/30 text-sky-300 bg-sky-400/5",
  epic: "border-purple-400/40 text-purple-300 bg-purple-400/10",
  legendary: "border-gold/50 text-gold bg-gold/10 ember-glow",
};

type Tab = "all" | "trophies" | "boosts";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({
    meta: [
      { title: "Inventaire — CareerQuest AI" },
      { name: "description", content: "Retrouve tes trophées et active tes boosts." },
      { property: "og:title", content: "Inventaire — CareerQuest AI" },
      { property: "og:description", content: "Retrouve tes trophées et active tes boosts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  const { t } = useTranslation();
  const { data } = useGame();
  const [tab, setTab] = useState<Tab>("all");
  const toggle = useToggleBoost();

  const items = data?.inventory ?? [];
  const boosts = items.filter((i) => i.is_boost);
  const trophies = items.filter((i) => !i.is_boost);
  const view = tab === "boosts" ? boosts : tab === "trophies" ? trophies : items;
  const activeBoost = boosts.find((b) => b.is_active);

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <PageHeader
          eyebrow={t("inventory.eyebrow")}
          title={t("inventory.title")}
          description={t("inventory.subtitle")}
        />

        {activeBoost && (
          <div className="rounded-xl glass-panel-strong p-4 border-gold/40 flex items-center gap-4">
            <div className="text-3xl">{activeBoost.icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold/70">
                {t("inventory.active_boost")}
              </p>
              <p className="font-display text-lg text-gold truncate">{activeBoost.name}</p>
              <p className="text-xs text-foreground/55 truncate">{activeBoost.description}</p>
            </div>
            <button
              onClick={() => toggle.mutate(activeBoost.id)}
              disabled={toggle.isPending}
              className="inline-flex items-center gap-1 rounded-md border border-gold/30 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-gold hover:bg-gold/10 disabled:opacity-50"
            >
              {toggle.isPending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Power className="size-3" />
              )}
              {t("inventory.deactivate")}
            </button>
          </div>
        )}

        <div className="flex gap-2">
          {(["all", "trophies", "boosts"] as Tab[]).map((category) => (
            <button
              key={category}
              onClick={() => setTab(category)}
              className={`rounded-md border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] ${
                tab === category
                  ? "border-gold/40 bg-gold/10 text-gold"
                  : "border-white/10 text-foreground/55 hover:border-gold/20"
              }`}
            >
              {t(`inventory.${category}`)} (
              {category === "all"
                ? items.length
                : category === "boosts"
                  ? boosts.length
                  : trophies.length}
              )
            </button>
          ))}
        </div>

        {view.length === 0 ? (
          <div className="rounded-xl glass-panel-strong p-10 text-center border-gold/10">
            <p className="font-display text-3xl text-gold mb-2">{t("inventory.empty_title")}</p>
            <p className="text-sm text-foreground/55">{t("inventory.empty")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {view.map((it) => (
              <div
                key={it.id}
                className={`rounded-xl border p-4 text-center flex flex-col ${RARITY[it.rarity] ?? RARITY.common} ${
                  it.is_active ? "ring-2 ring-gold shadow-[0_0_18px_rgba(255,170,60,0.25)]" : ""
                }`}
              >
                <p className="text-5xl mb-3">{it.icon}</p>
                <p className="font-semibold text-sm truncate">{it.name}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.18em] opacity-70">
                  {t(`rarity.${it.rarity}`, { defaultValue: it.rarity })}
                </p>
                {it.description && (
                  <p className="mt-2 text-[11px] text-foreground/55 leading-tight">
                    {it.description}
                  </p>
                )}
                {it.is_boost && (
                  <button
                    onClick={() => toggle.mutate(it.id)}
                    disabled={toggle.isPending}
                    className={`mt-3 inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 ${
                      it.is_active
                        ? "border-gold/40 bg-gold/15 text-gold"
                        : "border-white/15 text-foreground/70 hover:border-gold/30 hover:text-gold"
                    }`}
                  >
                    <Power className="size-3" />
                    {t(it.is_active ? "inventory.active" : "inventory.activate")}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
