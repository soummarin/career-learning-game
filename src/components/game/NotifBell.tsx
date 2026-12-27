import { useTranslation } from "react-i18next";
import { Bell } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listNotifications, markNotifRead } from "@/lib/notifications.functions";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link } from "@tanstack/react-router";

export function NotifBell() {
  const { t, i18n } = useTranslation();
  const fn = useServerFn(listNotifications);
  const markFn = useServerFn(markNotifRead);
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => fn(),
    refetchInterval: 30_000,
    staleTime: 10_000,
  });
  const items = data ?? [];
  const unread = items.filter((n) => !n.read_at).length;

  const markAll = useMutation({
    mutationFn: () => markFn({ data: { all: true } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="relative grid size-9 shrink-0 place-items-center rounded-md glass-panel border-gold/15 text-foreground/60 hover:text-gold transition-colors"
          aria-label={t("topbar.notifications")}
        >
          <Bell className="size-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 grid min-w-[18px] h-[18px] px-1 place-items-center rounded-full bg-ember text-background text-[10px] font-bold ember-glow">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 bg-panel border-gold/20">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gold/10">
          <h4 className="font-display tracking-wider text-gold">{t("topbar.notifications")}</h4>
          {unread > 0 && (
            <button
              onClick={() => markAll.mutate()}
              className="text-[10px] uppercase tracking-widest text-gold/60 hover:text-gold"
            >
              {t("notifications.mark_all")}
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-foreground/40 italic">
              {t("notifications.empty")}
            </p>
          ) : (
            items.map((n) => {
              const body = (
                <div
                  className={`flex items-start gap-3 px-4 py-3 border-b border-gold/5 ${
                    n.read_at ? "opacity-60" : "bg-gold/5"
                  }`}
                >
                  <span className="text-xl">{n.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{n.title}</p>
                    {n.body && <p className="text-xs text-foreground/60 mt-0.5">{n.body}</p>}
                    <p className="text-[10px] uppercase tracking-widest text-foreground/40 mt-1">
                      {new Date(n.created_at).toLocaleString(i18n.language)}
                    </p>
                  </div>
                </div>
              );
              return n.link ? (
                <Link key={n.id} to={n.link} className="block hover:bg-white/5">
                  {body}
                </Link>
              ) : (
                <div key={n.id}>{body}</div>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
