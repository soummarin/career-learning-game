import { useTranslation } from "react-i18next";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Sparkles, Shield, Sword } from "lucide-react";
import { toast } from "sonner";
import { GOALS, ATTR_DEFS, KINGDOMS } from "@/lib/game-data";
import { LanguagePicker } from "@/components/game/LanguagePicker";
import { useGame, useCompleteOnboarding, useGenerateRoadmap } from "@/lib/use-game";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Création du héros — CareerQuest AI" },
      {
        name: "description",
        content: "Choisis ton objectif de carrière et forge ton héros CareerQuest.",
      },
      { property: "og:title", content: "Création du héros — CareerQuest AI" },
      {
        property: "og:description",
        content: "Choisis ton objectif de carrière et forge ton héros CareerQuest.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OnboardingPage,
});

const POINTS_TOTAL = 20;
const PER_ATTR_MIN = 1;

function OnboardingPage() {
  const { t } = useTranslation();
  const { data } = useGame();
  const navigate = useNavigate();
  const onboard = useCompleteOnboarding();
  const roadmap = useGenerateRoadmap();

  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<string>("Fullstack Slayer");
  const [displayName, setDisplayName] = useState("");
  const [className, setClassName] = useState("Forge Initiate");
  const [dreamJob, setDreamJob] = useState("");
  const [attrs, setAttrs] = useState<Record<string, number>>(
    () => Object.fromEntries(ATTR_DEFS.map((a) => [a.key, PER_ATTR_MIN])) as Record<string, number>,
  );

  useEffect(() => {
    if (data?.profile?.display_name && !displayName) setDisplayName(data.profile.display_name);
    if (data?.profile?.onboarded) navigate({ to: "/" });
  }, [data, displayName, navigate]);

  const spent = Object.values(attrs).reduce((a, b) => a + b, 0);
  const remaining = POINTS_TOTAL + ATTR_DEFS.length * PER_ATTR_MIN - spent;

  function bump(key: string, delta: number) {
    setAttrs((s) => {
      const next = {
        ...s,
        [key]: Math.max(PER_ATTR_MIN, Math.min(15, (s[key] ?? PER_ATTR_MIN) + delta)),
      };
      const total = Object.values(next).reduce((a, b) => a + b, 0);
      if (total > POINTS_TOTAL + ATTR_DEFS.length * PER_ATTR_MIN) return s;
      return next;
    });
  }

  async function submit() {
    if (!displayName.trim()) {
      toast.error(t("creation.name_first"));
      setStep(1);
      return;
    }
    try {
      // Scale attribute values to game scale (multiply by 2 + base 8)
      const scaled = Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, 8 + v * 2]));
      await onboard.mutateAsync({
        display_name: displayName.trim(),
        class_name: className.trim() || "Adventurer",
        goal,
        dream_job: dreamJob.trim() || undefined,
        attributes: scaled,
      });
      toast.success(t("creation.success"));
      await roadmap.mutateAsync(false);
      navigate({ to: "/" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("creation.failed"));
    }
  }

  const busy = onboard.isPending || roadmap.isPending;

  return (
    <div className="relative min-h-screen bg-background text-foreground px-4 py-10">
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 top-0 size-[800px] -translate-x-1/2 rounded-full bg-gold/[0.04] blur-[160px]" />
      </div>
      <div className="relative mx-auto max-w-3xl">
        <LanguagePicker />
        <header className="mb-10 text-center">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-gold/70">
            {t("creation.eyebrow")}
          </p>
          <h1 className="font-display text-5xl tracking-wider text-gold ember-text-glow">
            {t("creation.title")}
          </h1>
          <p className="mt-2 text-sm text-foreground/55">{t("creation.subtitle")}</p>
        </header>

        <div className="mb-6 flex items-center justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              aria-label={t("creation.step", { number: i + 1 })}
              onClick={() => setStep(i)}
              className={`h-1.5 w-12 rounded-full transition-all ${
                i === step ? "bg-gold" : i < step ? "bg-gold/40" : "bg-white/10"
              }`}
            />
          ))}
        </div>

        <div className="rounded-2xl glass-panel-strong p-6 sm:p-8 border-gold/20">
          {step === 0 && (
            <div>
              <h2 className="font-display text-2xl tracking-wider text-foreground mb-1">
                {t("creation.destiny")}
              </h2>
              <p className="text-sm text-foreground/55 mb-5">{t("creation.destiny_hint")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`text-left rounded-lg border p-4 transition-all ${
                      goal === g.id
                        ? "border-gold/50 bg-gold/10 ring-1 ring-gold/30"
                        : "border-gold/10 hover:border-gold/30"
                    }`}
                  >
                    <p className="font-display text-lg tracking-wider text-gold">
                      {t(`goals.${g.id}`)}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/40 mt-0.5">
                      {t(`kingdoms.${KINGDOMS.find((kingdom) => kingdom.name === g.kingdom)?.id}`, {
                        defaultValue: g.kingdom,
                      })}
                    </p>
                    <p className="mt-2 text-xs text-foreground/60">{t(`goal_blurbs.${g.id}`)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl tracking-wider text-foreground mb-1">
                {t("creation.champion")}
              </h2>
              <p className="text-sm text-foreground/55 mb-5">{t("creation.champion_hint")}</p>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50">
                    {t("creation.name")}
                  </label>
                  <input
                    aria-label={t("creation.name")}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={40}
                    placeholder="Archmage Xerxes"
                    className="mt-1 w-full rounded-md bg-abyss/70 border border-gold/10 px-3 py-2.5 text-sm focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50">
                    {t("creation.class")}
                  </label>
                  <input
                    aria-label={t("creation.class")}
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    maxLength={40}
                    placeholder="Fullstack Slayer"
                    className="mt-1 w-full rounded-md bg-abyss/70 border border-gold/10 px-3 py-2.5 text-sm focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {["Forge Initiate", "Shadow Architect", "Neural Scribe"].map((c) => (
                    <button
                      key={c}
                      onClick={() => setClassName(c)}
                      className="rounded-md border border-gold/15 px-2 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/60 hover:border-gold/40 hover:text-gold"
                    >
                      {t(`classes.${c}`)}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50">
                    {t("creation.dream")}
                  </label>
                  <input
                    aria-label={t("creation.dream")}
                    value={dreamJob}
                    onChange={(e) => setDreamJob(e.target.value)}
                    maxLength={120}
                    placeholder={t("creation.dream_placeholder")}
                    className="mt-1 w-full rounded-md bg-abyss/70 border border-gold/10 px-3 py-2.5 text-sm focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
                  />
                  <p className="mt-1 text-[10px] text-foreground/40">{t("creation.dream_hint")}</p>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-2xl tracking-wider text-foreground mb-1">
                {t("creation.power")}
              </h2>
              <p className="text-sm text-foreground/55 mb-2">
                {t("creation.points_hint", { total: POINTS_TOTAL, min: PER_ATTR_MIN })}
              </p>
              <p className="mb-5 inline-flex items-center gap-2 rounded-md bg-gold/10 border border-gold/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
                <Sparkles className="size-3" />
                {t("creation.remaining", { count: remaining })}
              </p>
              <div className="space-y-2.5">
                {ATTR_DEFS.map((a) => (
                  <div
                    key={a.key}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-gold/10 px-4 py-2.5"
                  >
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/70">
                      {t(`attributes.${a.key}`)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        aria-label={t("creation.decrease", { name: t(`attributes.${a.key}`) })}
                        onClick={() => bump(a.key, -1)}
                        className="grid size-7 place-items-center rounded-md border border-gold/15 text-foreground/60 hover:text-gold hover:border-gold/40"
                      >
                        −
                      </button>
                      <span className="font-display text-xl text-gold w-8 text-center tabular-nums">
                        {attrs[a.key]}
                      </span>
                      <button
                        aria-label={t("creation.increase", { name: t(`attributes.${a.key}`) })}
                        onClick={() => bump(a.key, 1)}
                        disabled={remaining <= 0}
                        className="grid size-7 place-items-center rounded-md border border-gold/15 text-foreground/60 hover:text-gold hover:border-gold/40 disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0 || busy}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-2 rounded-md border border-gold/15 px-4 py-2 text-sm text-foreground/70 hover:text-gold hover:border-gold/40 disabled:opacity-30"
          >
            <Shield className="size-4" /> {t("tour.back")}
          </button>

          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(2, s + 1))}
              className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2 font-display text-lg tracking-[0.18em] text-background hover:brightness-110"
            >
              {t("tour.next")} <Sword className="size-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={submit}
              className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-2.5 font-display text-lg tracking-[0.18em] text-background hover:brightness-110 disabled:opacity-50"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {busy ? t("creation.busy") : t("creation.submit")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
