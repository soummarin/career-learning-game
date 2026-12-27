import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { PERKS, BRANCH_META, type Perk, type PerkBranch } from "@/lib/perks";
import { usePerks, useUnlockPerk } from "@/lib/use-game";
import { Lock, CheckCircle2, Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/skill-tree")({
  head: () => ({
    meta: [
      { title: "Arbre de compétences — CareerQuest AI" },
      {
        name: "description",
        content: "Renforce ton héros grâce aux talents de la Forge, de l’Oracle et de l’Ombre.",
      },
      { property: "og:title", content: "Arbre de compétences — CareerQuest AI" },
      {
        property: "og:description",
        content: "Renforce ton héros grâce aux talents de la Forge, de l’Oracle et de l’Ombre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SkillTreePage,
});

function SkillTreePage() {
  const { t } = useTranslation();
  const { data, isLoading } = usePerks();
  const unlock = useUnlockPerk();
  const [selected, setSelected] = useState<string | null>(null);

  const owned = new Set(data?.unlocked ?? []);
  const level = data?.level ?? 1;
  const sp = data?.skill_points ?? 0;

  const perk = selected ? (PERKS.find((p) => p.slug === selected) ?? null) : null;
  const detail = perk ?? PERKS[0];

  const status = (p: Perk) => {
    if (owned.has(p.slug)) return "owned" as const;
    if (level < p.requiredLevel) return "locked-level" as const;
    if (!p.requires.every((r) => owned.has(r))) return "locked-req" as const;
    if (sp < p.cost) return "no-points" as const;
    return "available" as const;
  };

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-8">
        <PageHeader
          eyebrow={t("skills.eyebrow")}
          title={t("skills.title")}
          description={t("skills.subtitle")}
          actions={
            <div className="rounded-md glass-panel-strong border-gold/30 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/55">
                {t("skills.points")}
              </p>
              <p className="font-display text-2xl leading-none text-gold ember-text-glow tabular-nums">
                {sp}
              </p>
            </div>
          }
        />

        {isLoading ? (
          <div className="text-center py-20 text-foreground/40">
            <Loader2 className="size-6 mx-auto animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(Object.keys(BRANCH_META) as PerkBranch[]).map((branch) => (
                <BranchColumn
                  key={branch}
                  branch={branch}
                  perks={PERKS.filter((p) => p.branch === branch)}
                  status={status}
                  selected={selected}
                  onSelect={setSelected}
                />
              ))}
            </div>

            <aside className="rounded-xl glass-panel-strong p-5 border-gold/20 h-fit lg:sticky lg:top-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold/70">
                {t(`skills.branches.${detail.branch}.label`)} · {t("quests.tier")} {detail.tier}
              </p>
              <h3 className="mt-1 font-display text-2xl text-gold ember-text-glow">
                {t(`perks.${detail.slug}.name`, { defaultValue: detail.name }).toUpperCase()}
              </h3>
              <p className="mt-3 text-sm text-foreground/70 italic">
                "{t(`perks.${detail.slug}.description`, { defaultValue: detail.description })}"
              </p>
              <div className="mt-4 rounded-md bg-abyss/60 p-3 border border-gold/15">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-foreground/45">
                  {t("skills.effect")}
                </p>
                <p className="mt-1 text-sm text-foreground">
                  {t(`perks.${detail.slug}.effect`, { defaultValue: detail.effect })}
                </p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-md bg-abyss/60 py-2">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-foreground/40">
                    {t("skills.cost")}
                  </p>
                  <p className="font-display text-xl text-gold tabular-nums">
                    {detail.cost} {t("skills.unit")}
                  </p>
                </div>
                <div className="rounded-md bg-abyss/60 py-2">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-foreground/40">
                    {t("skills.min_level")}
                  </p>
                  <p className="font-display text-xl text-gold tabular-nums">
                    {detail.requiredLevel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={status(detail) !== "available" || unlock.isPending}
                onClick={() => unlock.mutate(detail.slug)}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-md bg-gold/20 border border-gold/40 px-3 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-gold hover:bg-gold/30 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {unlock.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : status(detail) === "owned" ? (
                  <>
                    <CheckCircle2 className="size-3.5" /> {t("common.unlocked")}
                  </>
                ) : status(detail) === "locked-level" ? (
                  <>
                    <Lock className="size-3.5" />{" "}
                    {t("skills.need_level", { level: detail.requiredLevel })}
                  </>
                ) : status(detail) === "locked-req" ? (
                  <>
                    <Lock className="size-3.5" /> {t("skills.prerequisites")}
                  </>
                ) : status(detail) === "no-points" ? (
                  <>
                    <Lock className="size-3.5" /> {t("skills.need_points", { count: detail.cost })}
                  </>
                ) : (
                  <>
                    <Sparkles className="size-3.5" /> {t("skills.unlock", { count: detail.cost })}
                  </>
                )}
              </button>
            </aside>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function BranchColumn({
  branch,
  perks,
  status,
  selected,
  onSelect,
}: {
  branch: PerkBranch;
  perks: Perk[];
  status: (p: Perk) => "owned" | "locked-level" | "locked-req" | "no-points" | "available";
  selected: string | null;
  onSelect: (slug: string) => void;
}) {
  const { t } = useTranslation();
  const meta = BRANCH_META[branch];
  return (
    <div className="rounded-xl glass-panel-strong p-4 border-gold/15">
      <div className="mb-4 text-center">
        <div className="text-3xl">{meta.emblem}</div>
        <p className={`mt-1 font-display text-xl ${meta.color}`}>
          {t(`skills.branches.${branch}.label`).toUpperCase()}
        </p>
        <p className="text-[10px] uppercase tracking-[0.18em] text-foreground/40">
          {t(`skills.branches.${branch}.tagline`)}
        </p>
      </div>
      <div className="space-y-3">
        {perks.map((p, i) => {
          const st = status(p);
          const isOwned = st === "owned";
          const isSelected = selected === p.slug;
          return (
            <div key={p.slug} className="relative">
              {i > 0 && <div className="absolute left-1/2 -top-3 h-3 w-px bg-gold/30" />}
              <button
                type="button"
                onClick={() => onSelect(p.slug)}
                className={`w-full rounded-lg border p-3 text-left transition-all ${
                  isSelected
                    ? "border-gold ring-2 ring-gold/40"
                    : "border-gold/15 hover:border-gold/40"
                } ${isOwned ? "bg-gold/10" : st === "available" ? "bg-abyss/40" : "bg-abyss/60 opacity-60"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm leading-none text-gold truncate">
                    {t(`perks.${p.slug}.name`, { defaultValue: p.name })}
                  </p>
                  {isOwned ? (
                    <CheckCircle2 className="size-4 text-gold shrink-0" />
                  ) : st === "available" ? (
                    <Sparkles className="size-4 text-gold/70 shrink-0" />
                  ) : (
                    <Lock className="size-4 text-foreground/40 shrink-0" />
                  )}
                </div>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-foreground/45">
                  {t("quests.tier")} {p.tier} · {p.cost} {t("skills.unit")} · L{p.requiredLevel}+
                </p>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
