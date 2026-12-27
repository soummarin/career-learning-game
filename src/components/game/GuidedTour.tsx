import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Map,
  Swords,
  Network,
  Skull,
  Sparkles,
  BookOpen,
  Backpack,
  Award,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

const TOUR_KEY = "cq_tour_done_v1";

type Step = {
  icon: typeof Map;
  title: string;
  body: string;
  cta?: { label: string; to: string };
};

const STEPS: Step[] = [
  {
    icon: Map,
    title: "tour.steps.step0.title",
    body: "tour.steps.step0.body",
  },
  {
    icon: BookOpen,
    title: "tour.steps.step1.title",
    body: "tour.steps.step1.body",
    cta: { label: "tour.cta.action0", to: "/story" },
  },
  {
    icon: Swords,
    title: "tour.steps.step2.title",
    body: "tour.steps.step2.body",
    cta: { label: "tour.cta.action1", to: "/quests" },
  },
  {
    icon: Network,
    title: "tour.steps.step3.title",
    body: "tour.steps.step3.body",
    cta: { label: "tour.cta.action2", to: "/skill-tree" },
  },
  {
    icon: Skull,
    title: "tour.steps.step4.title",
    body: "tour.steps.step4.body",
    cta: { label: "tour.cta.action3", to: "/boss-battles" },
  },
  {
    icon: Sparkles,
    title: "tour.steps.step5.title",
    body: "tour.steps.step5.body",
    cta: { label: "tour.cta.action4", to: "/mentor" },
  },
  {
    icon: Backpack,
    title: "tour.steps.step6.title",
    body: "tour.steps.step6.body",
    cta: { label: "tour.cta.action5", to: "/inventory" },
  },
  {
    icon: Award,
    title: "tour.steps.step7.title",
    body: "tour.steps.step7.body",
  },
];

export function GuidedTour({ force, onClose }: { force?: boolean; onClose?: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (force) {
      setIdx(0);
      setOpen(true);
      return;
    }
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(TOUR_KEY)) {
      const t = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(t);
    }
  }, [force]);

  function close() {
    if (typeof window !== "undefined") localStorage.setItem(TOUR_KEY, "1");
    setOpen(false);
    onClose?.();
  }

  if (!open) return null;

  const step = STEPS[idx];
  const Icon = step.icon;
  const isLast = idx === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-abyss/85 backdrop-blur-sm animate-fade-in p-4">
      <div className="relative w-full max-w-lg rounded-2xl glass-panel-strong border-gold/25 p-8 animate-scale-in">
        <button
          onClick={close}
          aria-label={t("tour.close")}
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-md text-foreground/50 hover:bg-white/5 hover:text-gold"
        >
          <X className="size-4" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-full bg-gold/10 border border-gold/30 ember-glow">
            <Icon className="size-5 text-gold" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold/60">
              {t("tour.step", { count: idx + 1 })} / {STEPS.length}
            </p>
            <h2 className="font-display text-2xl tracking-wider text-gold leading-none mt-1">
              {t(step.title)}
            </h2>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-foreground/80 mb-6">{t(step.body)}</p>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5 mb-6">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === idx ? "w-8 bg-gold" : "w-1.5 bg-white/15 hover:bg-white/30"
              }`}
              aria-label={t("tour.step", { count: i + 1 })}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={close}
            className="text-xs uppercase tracking-widest text-foreground/40 hover:text-foreground/70"
          >
            {t("tour.skip")}
          </button>

          <div className="flex items-center gap-2">
            {idx > 0 && (
              <button
                onClick={() => setIdx((i) => i - 1)}
                className="inline-flex items-center gap-1 rounded-md border border-gold/20 px-3 py-2 text-xs font-bold uppercase tracking-widest text-foreground/70 hover:bg-white/5"
              >
                <ChevronLeft className="size-3" /> {t("tour.back")}
              </button>
            )}
            {step.cta && (
              <button
                onClick={() => {
                  close();
                  navigate({ to: step.cta!.to });
                }}
                className="rounded-md border border-gold/40 text-gold px-3 py-2 text-xs font-bold uppercase tracking-widest hover:bg-gold/10"
              >
                {t(step.cta.label)}
              </button>
            )}
            {isLast ? (
              <button
                onClick={close}
                className="inline-flex items-center gap-1 rounded-md bg-gold text-background px-4 py-2 text-xs font-bold uppercase tracking-widest hover:brightness-110"
              >
                {t("tour.start")}
              </button>
            ) : (
              <button
                onClick={() => setIdx((i) => i + 1)}
                className="inline-flex items-center gap-1 rounded-md bg-gold text-background px-4 py-2 text-xs font-bold uppercase tracking-widest hover:brightness-110"
              >
                {t("tour.next")} <ChevronRight className="size-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function restartTour() {
  if (typeof window !== "undefined") localStorage.removeItem(TOUR_KEY);
}
