import { useTranslation } from "react-i18next";
import { useGame } from "@/lib/use-game";

const RARITY: Record<string, string> = {
  common: "border-white/15 text-foreground/60 bg-white/[0.03]",
  rare: "border-sky-400/30 text-sky-300 bg-sky-400/5",
  epic: "border-purple-400/40 text-purple-300 bg-purple-400/10",
  legendary: "border-gold/50 text-gold bg-gold/10 ember-glow",
};

export function AchievementStrip() {
  const { t } = useTranslation();
  const { data } = useGame();
  const items = data?.inventory ?? [];

  return (
    <section className="rounded-xl glass-panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-xl leading-none tracking-wider text-foreground">
          {t("inventory.title")}
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
          {t("world.recent")}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-foreground/40 italic">{t("world.empty")}</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {items.slice(0, 12).map((a) => (
            <div
              key={a.id}
              className={`shrink-0 grid place-items-center size-16 rounded-lg border ${RARITY[a.rarity] ?? RARITY.common}`}
              title={a.name}
            >
              <span className="text-2xl leading-none">{a.icon}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
