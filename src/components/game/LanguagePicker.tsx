import { useTranslation } from "react-i18next";
import { setLanguage } from "@/lib/i18n";

export function LanguagePicker() {
  const { i18n } = useTranslation();
  return (
    <div className="mb-5 flex justify-end gap-1">
      {(["fr", "en"] as const).map((language) => (
        <button
          key={language}
          type="button"
          aria-pressed={i18n.resolvedLanguage === language}
          onClick={() => setLanguage(language)}
          className="rounded-md border border-gold/20 px-3 py-1.5 text-xs text-foreground/60 transition-colors hover:border-gold/40 hover:text-gold aria-pressed:bg-gold/10 aria-pressed:text-gold"
        >
          {language === "fr" ? "Français" : "English"}
        </button>
      ))}
    </div>
  );
}
