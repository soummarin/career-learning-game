import { useTranslation } from "react-i18next";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import logoUrl from "@/assets/logo-128.png";
import { LanguagePicker } from "@/components/game/LanguagePicker";

// Off until the Supabase project has its own Google OAuth client (see README).
const GOOGLE_ENABLED = import.meta.env.VITE_GOOGLE_AUTH_ENABLED === "true";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Connexion — CareerQuest AI" },
      {
        name: "description",
        content: "Connecte-toi, crée ton héros ou récupère ton mot de passe CareerQuest.",
      },
      { property: "og:title", content: "Connexion — CareerQuest AI" },
      { property: "og:description", content: "Retrouve ton aventure et tes quêtes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "recover">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) navigate({ to: "/", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "recover") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSent(true);
        return;
      }
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success(t("auth.confirm_email"));
          setMode("signin");
          return;
        }
        toast.success(t("auth.created"));
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("auth.failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-screen grid place-items-center bg-background px-4 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 size-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.05] blur-[140px]" />
        <div className="absolute -top-32 -left-32 size-[400px] rounded-full bg-ember/[0.06] blur-[120px]" />
      </div>
      <div className="relative w-full max-w-md rounded-2xl glass-panel-strong p-8 border-gold/20">
        <LanguagePicker />
        <div className="mb-6 flex items-center gap-3">
          <img
            src={logoUrl}
            alt="CareerQuest AI logo"
            width={56}
            height={56}
            className="size-14 shrink-0 drop-shadow-[0_0_18px_rgba(255,170,60,0.25)]"
          />
          <div>
            <h1 className="font-display text-3xl leading-none tracking-wider text-gold">
              CAREERQUEST
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/50">
              {t("auth.forge")}
            </p>
          </div>
        </div>

        {GOOGLE_ENABLED && (
          <>
            <button
              type="button"
              onClick={async () => {
                setBusy(true);
                try {
                  // On success the browser leaves for Google, so the button stays busy.
                  const { error } = await supabase.auth.signInWithOAuth({
                    provider: "google",
                    options: { redirectTo: window.location.origin },
                  });
                  if (error) throw error;
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : t("auth.google_failed"));
                  setBusy(false);
                }
              }}
              disabled={busy}
              className="mb-4 w-full flex items-center justify-center gap-2.5 rounded-md border border-[#747775] bg-white px-3 py-2.5 text-sm font-medium text-[#1f1f1f] hover:bg-white/90 disabled:opacity-50 transition-all"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              {t("auth.google")}
            </button>

            <div className="mb-4 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-foreground/40">
              <div className="h-px flex-1 bg-gold/15" />
              {t("auth.or_email")}
              <div className="h-px flex-1 bg-gold/15" />
            </div>
          </>
        )}

        <div className="mb-6 grid grid-cols-2 rounded-md bg-abyss/60 p-1 text-sm">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              disabled={busy}
              onClick={() => {
                setMode(m);
                setSent(false);
              }}
              className={`rounded-sm py-2 font-display tracking-wider transition-colors ${
                mode === m ? "bg-gold/15 text-gold" : "text-foreground/50 hover:text-foreground/80"
              }`}
            >
              {m === "signin" ? t("auth.signin") : t("auth.signup")}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label
              htmlFor="auth-email"
              className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50"
            >
              {t("auth.email")}
            </label>
            <input
              id="auth-email"
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md bg-abyss/70 border border-gold/10 px-3 py-2.5 text-sm focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
              placeholder="hero@kingdom.dev"
            />
          </div>
          {mode !== "recover" && (
            <div>
              <label
                htmlFor="auth-password"
                className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50"
              >
                {t("auth.password")}
              </label>
              <input
                id="auth-password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md bg-abyss/70 border border-gold/10 px-3 py-2.5 text-sm focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
                placeholder="••••••••"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={busy || sent}
            className="w-full rounded-md bg-gold py-3 font-display text-lg tracking-[0.18em] text-background hover:brightness-110 disabled:opacity-50 transition-all"
          >
            {busy
              ? t("auth.wait")
              : mode === "recover"
                ? t("auth.send")
                : mode === "signin"
                  ? t("auth.enter")
                  : t("auth.signup")}
          </button>
        </form>
        {sent && (
          <p role="status" className="mt-4 text-sm text-gold">
            {t("auth.sent")}
          </p>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setMode(mode === "recover" ? "signin" : "recover");
            setSent(false);
          }}
          className="mt-4 w-full text-sm text-gold/80 hover:text-gold"
        >
          {mode === "recover" ? t("auth.back") : t("auth.forgot")}
        </button>
        <p className="mt-4 text-center text-[10px] uppercase tracking-[0.16em] text-foreground/40">
          {t("auth.privacy")}
        </p>
      </div>
    </div>
  );
}
