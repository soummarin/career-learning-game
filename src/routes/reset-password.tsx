import { useTranslation } from "react-i18next";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LanguagePicker } from "@/components/game/LanguagePicker";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — CareerQuest AI" },
      { name: "description", content: "Récupère l’accès à ton aventure CareerQuest." },
      { property: "og:title", content: "Nouveau mot de passe — CareerQuest AI" },
      { property: "og:description", content: "Choisis un nouveau mot de passe pour ton compte." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setReady(!!data.session);
    });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirm) {
      toast.error(t("auth.mismatch"));
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success(t("auth.updated"));
      navigate({ to: "/", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("auth.reset_failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
      <section className="w-full max-w-md rounded-2xl glass-panel-strong border-gold/20 p-8">
        <LanguagePicker />
        <h1 className="font-display text-3xl text-gold">{t("auth.reset_title")}</h1>
        {ready === null ? (
          <p role="status" className="mt-4 text-sm text-foreground/60">
            {t("auth.checking")}
          </p>
        ) : ready ? (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="new-password" className="text-sm">
                {t("auth.reset_title")}
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-gold/20 bg-abyss/70 px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="text-sm">
                {t("auth.confirm_password")}
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1 w-full rounded-md border border-gold/20 bg-abyss/70 px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <button
              disabled={busy}
              className="w-full rounded-md bg-gold py-3 font-semibold text-background disabled:opacity-50"
            >
              {busy ? t("auth.saving") : t("auth.save_password")}
            </button>
          </form>
        ) : (
          <p role="status" className="mt-4 text-sm text-foreground/70">
            {t("auth.expired")}
          </p>
        )}
        <Link to="/auth" className="mt-6 inline-block text-sm text-gold hover:underline">
          {t("auth.back")}
        </Link>
      </section>
    </main>
  );
}
