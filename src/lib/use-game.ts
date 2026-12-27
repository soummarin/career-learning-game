import i18n from "@/lib/i18n";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getDashboardData,
  completeQuest,
  tickQuest,
  completeOnboarding,
  getHistory,
} from "@/lib/game.functions";
import { generateRoadmap } from "@/lib/roadmap.functions";
import { getPerkState, unlockPerk } from "@/lib/perks.functions";
import { getBossesState, startBossBattle, attackBoss, fleeBoss } from "@/lib/bosses.functions";
import { getGuildsState, joinGuild, leaveGuild } from "@/lib/guilds.functions";
import { generateStory, getStoryState } from "@/lib/story.functions";
import { toggleBoost } from "@/lib/inventory.functions";
import { toast } from "sonner";
import confetti from "canvas-confetti";

function celebrateLevelUp() {
  if (typeof window === "undefined") return;
  const colors = ["#FFC857", "#E8A33D", "#F5D58A", "#FFEFC1"];
  const burst = (origin: { x: number; y: number }) =>
    confetti({ particleCount: 90, spread: 70, origin, colors, scalar: 1.1 });
  burst({ x: 0.2, y: 0.6 });
  burst({ x: 0.5, y: 0.55 });
  burst({ x: 0.8, y: 0.6 });
  setTimeout(() => burst({ x: 0.5, y: 0.4 }), 250);
}

export function useHistory() {
  const fn = useServerFn(getHistory);
  return useQuery({ queryKey: ["history"], queryFn: () => fn(), staleTime: 10_000 });
}

export function useGame() {
  const fn = useServerFn(getDashboardData);
  return useQuery({ queryKey: ["game"], queryFn: () => fn(), staleTime: 10_000 });
}

export function useTickQuest() {
  const qc = useQueryClient();
  const fn = useServerFn(tickQuest);
  return useMutation({
    mutationFn: (questId: string) => fn({ data: { questId } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["game"] });
      qc.invalidateQueries({ queryKey: ["story"] });
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.failed")),
  });
}

export function useCompleteQuest() {
  const qc = useQueryClient();
  const fn = useServerFn(completeQuest);
  return useMutation({
    mutationFn: (questId: string) => fn({ data: { questId } }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["game"] });
      qc.invalidateQueries({ queryKey: ["history"] });
      qc.invalidateQueries({ queryKey: ["perks"] });
      qc.invalidateQueries({ queryKey: ["achievements"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
      qc.invalidateQueries({ queryKey: ["story"] });
      qc.invalidateQueries({ queryKey: ["shop"] });
      qc.invalidateQueries({ queryKey: ["guilds"] });
      if (res.leveledUp) {
        celebrateLevelUp();
        toast.success(i18n.t("feedback.level", { level: res.newLevel }), {
          description: i18n.t("feedback.level_reward", {
            xp: res.xpAward,
            count: res.skillPointsGained,
          }),
        });
      } else {
        toast.success(`+${res.xpAward} XP · +${res.goldAward} GP`, {
          description: i18n.t("feedback.quest_reward", {
            streak: res.newStreak,
            rarity: i18n.t(`rarity.${res.rarity}`),
          }),
        });
      }
      for (const a of res.achievements ?? []) {
        celebrateLevelUp();
        toast.success(i18n.t("feedback.achievement", { name: a.name }), {
          description: a.xp || a.gold ? `+${a.xp} XP · +${a.gold} GP` : undefined,
        });
      }
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.failed")),
  });
}

export type OnboardingPayload = {
  display_name: string;
  class_name: string;
  goal: string;
  dream_job?: string;
  attributes: Record<string, number>;
};

export function useCompleteOnboarding() {
  const qc = useQueryClient();
  const fn = useServerFn(completeOnboarding);
  return useMutation({
    mutationFn: (data: OnboardingPayload) => fn({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["game"] }),
  });
}

export function useGenerateRoadmap() {
  const qc = useQueryClient();
  const fn = useServerFn(generateRoadmap);
  return useMutation({
    mutationFn: (regenerate?: boolean) => fn({ data: { regenerate: !!regenerate } }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["game"] });
      toast.success(i18n.t("feedback.roadmap", { count: res.count }), { description: res.summary });
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.roadmap_failed")),
  });
}

// ---------- Perks ----------
export function usePerks() {
  const fn = useServerFn(getPerkState);
  return useQuery({ queryKey: ["perks"], queryFn: () => fn(), staleTime: 10_000 });
}

export function useUnlockPerk() {
  const qc = useQueryClient();
  const fn = useServerFn(unlockPerk);
  return useMutation({
    mutationFn: (perkSlug: string) => fn({ data: { perkSlug } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["perks"] });
      qc.invalidateQueries({ queryKey: ["game"] });
      celebrateLevelUp();
      qc.invalidateQueries({ queryKey: ["achievements"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      toast.success(i18n.t("feedback.perk"), { description: i18n.t("feedback.perk_hint") });
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.unlock_failed")),
  });
}

// ---------- Bosses ----------
export function useBosses() {
  const fn = useServerFn(getBossesState);
  return useQuery({ queryKey: ["bosses"], queryFn: () => fn(), staleTime: 5_000 });
}

export function useStartBoss() {
  const qc = useQueryClient();
  const fn = useServerFn(startBossBattle);
  return useMutation({
    mutationFn: (bossId: string) => fn({ data: { bossId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bosses"] }),
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.boss_failed")),
  });
}

export function useAttackBoss() {
  const qc = useQueryClient();
  const fn = useServerFn(attackBoss);
  return useMutation({
    mutationFn: (attemptId: string) => fn({ data: { attemptId } }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["bosses"] });
      if (res.victory) {
        celebrateLevelUp();
        qc.invalidateQueries({ queryKey: ["game"] });
        qc.invalidateQueries({ queryKey: ["history"] });
        for (const key of [
          "analytics",
          "achievements",
          "notifications",
          "perks",
          "shop",
          "guilds",
        ]) {
          qc.invalidateQueries({ queryKey: [key] });
        }
        toast.success(i18n.t("feedback.victory", { xp: res.xpAward }), {
          description: res.leveledUp
            ? i18n.t("feedback.level", { level: res.newLevel })
            : i18n.t("feedback.legendary"),
        });
      }
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.attack_failed")),
  });
}

export function useFleeBoss() {
  const qc = useQueryClient();
  const fn = useServerFn(fleeBoss);
  return useMutation({
    mutationFn: (attemptId: string) => fn({ data: { attemptId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bosses"] }),
  });
}

// ---------- Guilds ----------
export function useGuilds() {
  const fn = useServerFn(getGuildsState);
  return useQuery({ queryKey: ["guilds"], queryFn: () => fn(), staleTime: 10_000 });
}

export function useJoinGuild() {
  const qc = useQueryClient();
  const fn = useServerFn(joinGuild);
  return useMutation({
    mutationFn: (guildId: string) => fn({ data: { guildId } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["guilds"] });
      qc.invalidateQueries({ queryKey: ["achievements"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      toast.success(i18n.t("feedback.guild"));
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.failed")),
  });
}

export function useLeaveGuild() {
  const qc = useQueryClient();
  const fn = useServerFn(leaveGuild);
  return useMutation({
    mutationFn: () => fn(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["guilds"] }),
  });
}

// ---------- Story Mode ----------
export function useStory() {
  const fn = useServerFn(getStoryState);
  return useQuery({ queryKey: ["story"], queryFn: () => fn(), staleTime: 10_000 });
}

export function useGenerateStory() {
  const qc = useQueryClient();
  const fn = useServerFn(generateStory);
  return useMutation({
    mutationFn: (regenerate?: boolean) => fn({ data: { regenerate: !!regenerate } }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["story"] });
      qc.invalidateQueries({ queryKey: ["game"] });
      toast.success(i18n.t("feedback.saga", { title: res.sagaTitle }), {
        description: i18n.t("feedback.chapters", { count: res.chapters }),
      });
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.story_failed")),
  });
}

// ---------- Boost toggle ----------
export function useToggleBoost() {
  const qc = useQueryClient();
  const fn = useServerFn(toggleBoost);
  return useMutation({
    mutationFn: (itemId: string) => fn({ data: { itemId } }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["game"] });
      toast.success(res.active ? i18n.t("inventory.active_boost") : i18n.t("feedback.boost_off"));
    },
    onError: (e) => toast.error(e?.message ?? i18n.t("feedback.boost_failed")),
  });
}
