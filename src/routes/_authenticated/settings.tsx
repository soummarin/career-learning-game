import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useGame } from "@/lib/use-game";
import { updateProfile, deleteMyAccount } from "@/lib/settings.functions";
import { clearMentorMemory, getMentorMemory } from "@/lib/mentor.functions";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { setLanguage } from "@/lib/i18n";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AlertTriangle, Trash2, Bell, Brain, Compass } from "lucide-react";
import { GuidedTour, restartTour } from "@/components/game/GuidedTour";
import { Switch } from "@/components/ui/switch";
import { isNotifEnabled, NOTIF_TYPES, type NotifType } from "@/lib/notify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Paramètres — CareerQuest AI" },
      {
        name: "description",
        content: "Personnalise ton compte, ta langue et la mémoire du mentor.",
      },
      { property: "og:title", content: "Paramètres — CareerQuest AI" },
      { property: "og:description", content: "Gère ton héros et tes préférences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslation();
  const { data: game } = useGame();
  const profile = game?.profile;
  const qc = useQueryClient();
  const navigate = useNavigate();
  const updateFn = useServerFn(updateProfile);
  const clearMemFn = useServerFn(clearMentorMemory);
  const deleteFn = useServerFn(deleteMyAccount);
  const memFn = useServerFn(getMentorMemory);

  const { data: memory } = useQuery({ queryKey: ["mentor-memory"], queryFn: () => memFn() });

  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [dreamJob, setDreamJob] = useState("");
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.display_name ?? "");
      setGoal(profile.goal ?? "");
      setDreamJob(profile.dream_job ?? "");
      setLang(profile.locale ?? "fr");
    }
  }, [profile]);

  const save = useMutation({
    mutationFn: () =>
      updateFn({
        data: { display_name: name, goal, dream_job: dreamJob, locale: lang },
      }),
    onSuccess: () => {
      setLanguage(lang);
      toast.success(t("settings.saved"));
      qc.invalidateQueries({ queryKey: ["game"] });
    },
    onError: (e) => toast.error(e?.message),
  });

  const savePrefs = useMutation({
    mutationFn: (change: { type: NotifType; enabled: boolean }) =>
      updateFn({
        data: { notif_prefs: { ...profile?.notif_prefs, [change.type]: change.enabled } },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["game"] }),
    onError: (e) => toast.error(e?.message ?? t("feedback.failed")),
  });

  const clearMem = useMutation({
    mutationFn: () => clearMemFn(),
    onSuccess: () => {
      toast.success(t("settings.memory_cleared"));
      qc.invalidateQueries({ queryKey: ["mentor-memory"] });
      qc.removeQueries({ queryKey: ["chat-history"] });
    },
    onError: () => toast.error(t("settings.memory_failed")),
  });

  const del = useMutation({
    mutationFn: () => deleteFn(),
    onSuccess: async () => {
      await qc.cancelQueries();
      qc.clear();
      await supabase.auth.signOut();
      toast.success(t("settings.deleted"));
      navigate({ to: "/auth", replace: true });
    },
    onError: (e) => toast.error(e?.message ?? t("settings.delete_failed")),
  });

  function confirmDelete() {
    if (window.confirm(t("settings.delete_confirm"))) del.mutate();
  }

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6 max-w-3xl">
        <PageHeader
          eyebrow={t("settings.eyebrow")}
          title={t("settings.title")}
          description={t("settings.subtitle")}
        />

        {/* Compte */}
        <section className="rounded-xl glass-panel-strong p-6 border-gold/15 space-y-4">
          <h2 className="font-display text-xl tracking-wider text-gold">{t("settings.account")}</h2>
          <Field label={t("settings.display_name")}>
            <input
              aria-label={t("settings.display_name")}
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={input}
            />
          </Field>
          <Field label={t("settings.career_goal")}>
            <input
              aria-label={t("settings.career_goal")}
              maxLength={120}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className={input}
            />
          </Field>
          <Field label={t("settings.dream_job")}>
            <input
              aria-label={t("settings.dream_job")}
              maxLength={120}
              value={dreamJob}
              onChange={(e) => setDreamJob(e.target.value)}
              className={input}
            />
          </Field>
          <Field label={t("settings.language")}>
            <Select value={lang} onValueChange={(v) => setLang(v as "fr" | "en")}>
              <SelectTrigger
                aria-label={t("settings.language")}
                className="w-full rounded-md bg-abyss/70 border border-gold/15 px-3 h-10 text-sm text-foreground hover:border-gold/30 focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-abyss border-gold/20 text-foreground">
                <SelectItem value="fr" className="focus:bg-gold/10 focus:text-gold">
                  🇫🇷 Français
                </SelectItem>
                <SelectItem value="en" className="focus:bg-gold/10 focus:text-gold">
                  🇬🇧 English
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending}
            className="rounded-md bg-gold text-background px-4 py-2 text-sm font-bold uppercase tracking-widest hover:brightness-110"
          >
            {t("common.save")}
          </button>
        </section>

        {/* Notifications */}
        <section className="rounded-xl glass-panel-strong p-6 border-gold/15 space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-gold" />
            <h2 className="font-display text-xl tracking-wider text-gold">
              {t("settings.notifications")}
            </h2>
          </div>
          {NOTIF_TYPES.map((type) => (
            <div key={type} className="flex items-center justify-between gap-4">
              <label htmlFor={`notif-${type}`} className="text-sm text-foreground/70">
                {t(`settings.notif_types.${type}`)}
              </label>
              <Switch
                id={`notif-${type}`}
                checked={isNotifEnabled(profile?.notif_prefs, type)}
                disabled={!profile || savePrefs.isPending}
                onCheckedChange={(enabled) => savePrefs.mutate({ type, enabled })}
              />
            </div>
          ))}
        </section>

        {/* Mentor memory */}
        <section className="rounded-xl glass-panel-strong p-6 border-gold/15 space-y-3">
          <div className="flex items-center gap-2">
            <Brain className="size-4 text-gold" />
            <h2 className="font-display text-xl tracking-wider text-gold">
              {t("settings.mentor_memory")}
            </h2>
          </div>
          {memory ? (
            <>
              <p className="text-sm text-foreground/70 italic">{memory.summary}</p>
              {(memory.key_facts as string[])?.length > 0 && (
                <ul className="text-xs text-foreground/60 list-disc pl-4 space-y-1">
                  {(memory.key_facts as string[]).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-sm text-foreground/40 italic">{t("settings.memory_empty")}</p>
          )}
          <button
            onClick={() => clearMem.mutate()}
            disabled={clearMem.isPending}
            className="rounded-md border border-gold/30 text-gold px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-gold/10"
          >
            {t("settings.clear_memory")}
          </button>
        </section>

        {/* Tour guidé */}
        <section className="rounded-xl glass-panel-strong p-6 border-gold/15 space-y-3">
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-gold" />
            <h2 className="font-display text-xl tracking-wider text-gold">
              {t("settings.tour_title")}
            </h2>
          </div>
          <p className="text-xs text-foreground/60">{t("settings.tour_description")}</p>
          <button
            onClick={() => {
              restartTour();
              setTourOpen(true);
            }}
            className="rounded-md border border-gold/30 text-gold px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-gold/10"
          >
            {t("settings.restart_tour")}
          </button>
        </section>

        {/* Danger zone */}
        <section className="rounded-xl border border-rose-500/30 p-6 space-y-3 bg-rose-500/5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-rose-400" />
            <h2 className="font-display text-xl tracking-wider text-rose-400">
              {t("settings.danger_zone")}
            </h2>
          </div>
          <p className="text-xs text-foreground/60">{t("settings.delete_warning")}</p>
          <button
            onClick={confirmDelete}
            disabled={del.isPending}
            className="inline-flex items-center gap-2 rounded-md bg-rose-500 text-white px-4 py-2 text-sm font-bold uppercase tracking-widest hover:bg-rose-600"
          >
            <Trash2 className="size-3.5" />
            {t("settings.delete_account")}
          </button>
        </section>
      </div>
      {tourOpen && <GuidedTour force onClose={() => setTourOpen(false)} />}
    </AppShell>
  );
}

const input =
  "w-full rounded-md bg-abyss/70 border border-gold/15 px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gold/70 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
