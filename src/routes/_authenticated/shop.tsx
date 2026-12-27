import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { equipTitle, listShop, purchaseItem } from "@/lib/shop.functions";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { CheckCircle2, Coins } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/shop")({
  head: () => ({
    meta: [
      { title: "Boutique — CareerQuest AI" },
      { name: "description", content: "Échange ton or contre des boosts, titres et reliques." },
      { property: "og:title", content: "Boutique — CareerQuest AI" },
      {
        property: "og:description",
        content: "Échange ton or contre des boosts, titres et reliques.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { t } = useTranslation();
  const fn = useServerFn(listShop);
  const buyFn = useServerFn(purchaseItem);
  const equipFn = useServerFn(equipTitle);
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["shop"], queryFn: () => fn() });

  const buy = useMutation({
    mutationFn: (slug: string) => buyFn({ data: { slug } }),
    onSuccess: () => {
      toast.success(t("shop.success"));
      qc.invalidateQueries({ queryKey: ["shop"] });
      qc.invalidateQueries({ queryKey: ["game"] });
      qc.invalidateQueries({ queryKey: ["history"] });
      qc.invalidateQueries({ queryKey: ["achievements"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (e) => toast.error(e?.message ?? t("shop.failed")),
  });

  const equip = useMutation({
    mutationFn: (slug: string | null) => equipFn({ data: { slug } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shop"] });
      qc.invalidateQueries({ queryKey: ["game"] });
    },
    onError: (e) => toast.error(e?.message ?? t("feedback.failed")),
  });

  const items = data?.items ?? [];
  const gold = data?.gold ?? 0;

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <PageHeader
          eyebrow={t("shop.eyebrow")}
          title={t("shop.title")}
          description={t("shop.subtitle")}
          actions={
            <div className="flex items-center gap-2 rounded-md glass-panel-strong px-4 py-2 border-gold/30">
              <Coins className="size-4 text-gold" />
              <span className="font-display text-2xl text-gold tabular-nums">
                {gold.toLocaleString()}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/40">
                GP
              </span>
            </div>
          }
        />

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => {
            const canAfford = gold >= it.price_gold;
            const owned = data?.ownedTitles.includes(it.slug) ?? false;
            const equipped =
              owned && (it.payload as { title?: string } | null)?.title === data?.equippedTitle;
            return (
              <div
                key={it.slug}
                className="rounded-xl glass-panel-strong border-gold/15 p-5 flex flex-col"
              >
                <div className="flex items-start gap-4 mb-3">
                  <div className="grid size-14 place-items-center rounded-lg bg-gold/10 text-3xl">
                    {it.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-lg tracking-wider text-gold">
                      {t(`catalog.shop.${it.slug}.name`, { defaultValue: it.name })}
                    </h3>
                    <p className="text-[10px] uppercase tracking-widest text-foreground/40 mt-0.5">
                      {t(`shop.kinds.${it.kind}`, { defaultValue: it.kind })}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-foreground/60 flex-1">
                  {t(`catalog.shop.${it.slug}.description`, { defaultValue: it.description })}
                </p>
                {owned ? (
                  <button
                    onClick={() => equip.mutate(equipped ? null : it.slug)}
                    disabled={equip.isPending}
                    aria-pressed={equipped}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-gold/40 py-2.5 px-4 text-sm font-bold uppercase tracking-widest text-gold hover:bg-gold/10 disabled:opacity-50 aria-pressed:bg-gold/15"
                  >
                    {equipped && <CheckCircle2 className="size-3.5" />}
                    {t(equipped ? "shop.unequip" : "shop.equip")}
                  </button>
                ) : (
                  <button
                    onClick={() => buy.mutate(it.slug)}
                    disabled={!canAfford || buy.isPending}
                    className={`mt-4 inline-flex items-center justify-center gap-2 rounded-md py-2.5 px-4 text-sm font-bold uppercase tracking-widest transition-all ${
                      canAfford
                        ? "bg-gold text-background hover:brightness-110"
                        : "bg-white/5 text-foreground/40 cursor-not-allowed"
                    }`}
                  >
                    <Coins className="size-3.5" />
                    {it.price_gold.toLocaleString()} GP
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
