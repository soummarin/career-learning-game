import { useEffect, type ReactNode } from "react";
import { setLanguage } from "@/lib/i18n";
import { AppSidebar } from "./AppSidebar";
import { TopBar } from "./TopBar";
import { EmberBackdrop } from "./EmberBackdrop";
import { GuidedTour } from "./GuidedTour";
import { useGame } from "@/lib/use-game";

export function AppShell({ children }: { children: ReactNode }) {
  const { data } = useGame();
  const locale = data?.profile?.locale;
  useEffect(() => {
    if (locale === "fr" || locale === "en") setLanguage(locale);
  }, [locale]);
  const onboarded = data?.profile?.onboarded ?? false;
  return (
    <div className="relative flex min-h-screen w-full bg-background text-foreground">
      <EmberBackdrop />
      <AppSidebar />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 min-w-0">{children}</main>
      </div>
      {onboarded && <GuidedTour />}
    </div>
  );
}
