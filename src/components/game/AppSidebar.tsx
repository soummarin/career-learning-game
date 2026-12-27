import { useTranslation } from "react-i18next";
import { Link, useRouterState } from "@tanstack/react-router";
import { useGame } from "@/lib/use-game";
import logoUrl from "@/assets/logo-128.png";
import {
  Map,
  Swords,
  Network,
  Skull,
  Sparkles,
  Users,
  Backpack,
  UserCircle,
  Trophy,
  Flame,
  History,
  BookOpen,
  Award,
  BarChart3,
  ShoppingBag,
  Settings,
} from "lucide-react";

const NAV: ReadonlyArray<{
  to: string;
  label: string;
  icon: typeof Map;
  exact?: boolean;
}> = [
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

export function AppSidebar() {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col glass-panel border-r border-gold/10 z-20">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gold/10">
        <img
          src={logoUrl}
          alt="CareerQuest AI"
          width={44}
          height={44}
          className="size-11 shrink-0 drop-shadow-[0_0_14px_rgba(255,170,60,0.2)]"
        />
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-none tracking-wider text-gold">
            CAREERQUEST
          </h1>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold/70">
            {t("shell.forge")}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group flex items-center gap-3 rounded-md px-3 py-2.5 transition-all ${
                active
                  ? "bg-gold/12 text-gold ring-1 ring-gold/25"
                  : "text-foreground/55 hover:bg-white/5 hover:text-gold"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="font-display text-lg tracking-wider truncate">{t(item.label)}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_currentColor]" />
              )}
            </Link>
          );
        })}
      </nav>

      <DailyFlame />

      <Link
        to="/profile"
        className="m-3 mt-0 flex items-center gap-3 rounded-lg glass-panel-strong p-3 border-gold/20 hover:border-gold/40 transition-colors"
      >
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-gold/15 text-gold">
          <Trophy className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-base leading-none text-gold truncate">
            {t("shell.my_profile")}
          </p>
          <p className="text-[10px] uppercase tracking-widest text-foreground/40">
            {t("shell.customize")}
          </p>
        </div>
      </Link>
    </aside>
  );
}

function DailyFlame() {
  const { t } = useTranslation();
  const { data } = useGame();
  const streak = data?.profile?.streak ?? 0;
  const lit = streak === 0 ? 0 : ((streak - 1) % 7) + 1;
  return (
    <div className="m-3 rounded-lg glass-panel-strong p-4 border-ember/20">
      <div className="flex items-center gap-2 mb-2">
        <Flame className="size-4 text-ember" />
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ember">
          {t("shell.daily_flame")}
        </p>
      </div>
      <p className="font-display text-3xl leading-none text-gold">
        {t("shell.days", { count: streak })}
      </p>
      <div className="mt-3 flex gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i < lit ? "bg-ember shadow-[0_0_6px_currentColor]" : "bg-white/10"}`}
          />
        ))}
      </div>
      <p className="mt-2 text-[10px] uppercase tracking-widest text-foreground/40">
        {t(streak === 0 ? "shell.ignite" : "shell.keep_flame")}
      </p>
    </div>
  );
}
