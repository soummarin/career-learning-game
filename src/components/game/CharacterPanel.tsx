import { useTranslation } from "react-i18next";
import { HERO_AVATAR } from "@/lib/game-data";
import { useGame } from "@/lib/use-game";

export function CharacterPanel() {
  const { t } = useTranslation();
  const { data } = useGame();
  const profile = data?.profile;
  const attributes = data?.attributes ?? [];

  return (
    <section className="rounded-xl glass-panel-strong p-5 border-gold/15">
      <div className="mb-5 flex items-center gap-4">
        <div className="grid size-16 shrink-0 place-items-center rounded-lg glass-panel border-gold/40 overflow-hidden p-0.5 ember-glow">
          <img
            src={HERO_AVATAR}
            alt={profile?.display_name ?? t("world.adventurer")}
            width={64}
            height={64}
            className="size-full rounded-md object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="font-display text-2xl leading-none text-gold truncate ember-text-glow">
            {(profile?.display_name ?? t("world.adventurer")).toUpperCase()}
          </p>
          {profile?.equipped_title && (
            <p className="mt-1 truncate text-xs italic text-gold-soft">{profile.equipped_title}</p>
          )}
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/45">
            {t("character.level", { level: profile?.level ?? 1 })} •{" "}
            {profile?.class_name ?? t("character.unclassed")}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {attributes.map((attr) => (
          <div key={attr.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/55 truncate">
              {t(`attributes.${attr.key}`, { defaultValue: attr.label })}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <div className="h-1 w-28 overflow-hidden rounded-full bg-abyss">
                <div
                  className="h-full bg-gradient-to-r from-gold-soft to-gold transition-all"
                  style={{ width: `${Math.min(100, attr.value * 2)}%` }}
                />
              </div>
              <span className="font-display text-sm leading-none text-gold tabular-nums w-6 text-right">
                {attr.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
