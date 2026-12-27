import { useTranslation } from "react-i18next";
import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Map,
  Swords,
  Network,
  Skull,
  Sparkles,
  Users,
  Backpack,
  UserCircle,
  History,
  BookOpen,
  Menu,
  Award,
  BarChart3,
  ShoppingBag,
  Settings,
} from "lucide-react";
import logoUrl from "@/assets/logo-128.png";

const NAV: ReadonlyArray<{ to: string; label: string; icon: typeof Map; exact?: boolean }> = [
  { to: "/", label: "nav.world_map", icon: Map, exact: true },
  { to: "/story", label: "nav.story", icon: BookOpen },
  { to: "/quests", label: "nav.quests", icon: Swords },
  { to: "/skill-tree", label: "nav.skill_tree", icon: Network },
  { to: "/boss-battles", label: "nav.boss_battles", icon: Skull },
  { to: "/mentor", label: "nav.mentor", icon: Sparkles },
  { to: "/achievements", label: "nav.achievements", icon: Award },
  { to: "/analytics", label: "nav.analytics", icon: BarChart3 },
  { to: "/shop", label: "nav.shop", icon: ShoppingBag },
  { to: "/history", label: "nav.history", icon: History },
  { to: "/guilds", label: "nav.guilds", icon: Users },
  { to: "/inventory", label: "nav.inventory", icon: Backpack },
  { to: "/profile", label: "nav.profile", icon: UserCircle },
  { to: "/settings", label: "nav.settings", icon: Settings },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          className="lg:hidden grid size-9 shrink-0 place-items-center rounded-md glass-panel border-gold/15 text-foreground/70 hover:text-gold"
          aria-label={t("nav.open")}
        >
          <Menu className="size-4" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 bg-background border-r border-gold/15 p-0">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gold/10">
          <img src={logoUrl} alt="" width={36} height={36} className="size-9" />
          <div>
            <SheetTitle asChild>
              <h1 className="font-display text-xl leading-none tracking-wider text-gold">
                CAREERQUEST
              </h1>
            </SheetTitle>
            <SheetDescription asChild>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/70">
                {t("shell.forge")}
              </p>
            </SheetDescription>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 ${
                  active
                    ? "bg-gold/12 text-gold ring-1 ring-gold/25"
                    : "text-foreground/70 hover:bg-white/5 hover:text-gold"
                }`}
              >
                <Icon className="size-4" />
                <span className="font-display text-lg tracking-wider">{t(item.label)}</span>
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
