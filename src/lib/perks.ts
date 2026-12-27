// Perk catalogue — single source of truth for client display + server effects.
// Effects are resolved server-side in completeQuest (game.functions.ts).

export type PerkBranch = "forge" | "oracle" | "shadow";

export type Perk = {
  slug: string;
  branch: PerkBranch;
  tier: 1 | 2 | 3 | 4;
  name: string;
  description: string;
  effect: string;
  cost: number; // skill points
  requiredLevel: number;
  requires: string[]; // perk slugs
  // Numeric effects consumed by server
  xpMultiplier?: number; // multiplies xp_award (1.10 = +10%)
  goldMultiplier?: number; // multiplies gold_award
  bonusRecommended?: number; // adds to "next recommended" count (UI only)
};

export const PERKS: ReadonlyArray<Perk> = [
  // FORGE — XP / power
  {
    slug: "forge_i",
    branch: "forge",
    tier: 1,
    name: "Apprentice of the Forge",
    description: "The Forge accepts your tribute.",
    effect: "+10% XP on every quest",
    cost: 1,
    requiredLevel: 1,
    requires: [],
    xpMultiplier: 1.1,
  },
  {
    slug: "forge_ii",
    branch: "forge",
    tier: 2,
    name: "Smith of the Forge",
    description: "Sparks bend to your will.",
    effect: "+20% XP on every quest",
    cost: 2,
    requiredLevel: 3,
    requires: ["forge_i"],
    xpMultiplier: 1.2,
  },
  {
    slug: "forge_iii",
    branch: "forge",
    tier: 3,
    name: "Master Smith",
    description: "Steel sings under your hammer.",
    effect: "+35% XP on every quest",
    cost: 3,
    requiredLevel: 6,
    requires: ["forge_ii"],
    xpMultiplier: 1.35,
  },
  {
    slug: "forge_iv",
    branch: "forge",
    tier: 4,
    name: "Forgelord",
    description: "You ARE the Forge.",
    effect: "+50% XP on every quest",
    cost: 5,
    requiredLevel: 10,
    requires: ["forge_iii"],
    xpMultiplier: 1.5,
  },

  // ORACLE — wisdom / guidance
  {
    slug: "oracle_i",
    branch: "oracle",
    tier: 1,
    name: "Whisper of the Oracle",
    description: "Faint visions of what comes next.",
    effect: "Show 2 recommended quests instead of 1",
    cost: 1,
    requiredLevel: 1,
    requires: [],
    bonusRecommended: 1,
  },
  {
    slug: "oracle_ii",
    branch: "oracle",
    tier: 2,
    name: "Vision of the Oracle",
    description: "The Oracle marks your path.",
    effect: "Show 3 recommended quests",
    cost: 2,
    requiredLevel: 3,
    requires: ["oracle_i"],
    bonusRecommended: 2,
  },
  {
    slug: "oracle_iii",
    branch: "oracle",
    tier: 3,
    name: "Voice of the Oracle",
    description: "The Oracle speaks louder in the Mentor.",
    effect: "Mentor replies adapt deeper to your build",
    cost: 3,
    requiredLevel: 6,
    requires: ["oracle_ii"],
  },
  {
    slug: "oracle_iv",
    branch: "oracle",
    tier: 4,
    name: "Eye of the Oracle",
    description: "Nothing escapes your sight.",
    effect: "All quests show kingdom heatmap",
    cost: 5,
    requiredLevel: 10,
    requires: ["oracle_iii"],
  },

  // SHADOW — gold / loot
  {
    slug: "shadow_i",
    branch: "shadow",
    tier: 1,
    name: "Cutpurse",
    description: "A clever hand finds coin.",
    effect: "+25% Gold on every quest",
    cost: 1,
    requiredLevel: 1,
    requires: [],
    goldMultiplier: 1.25,
  },
  {
    slug: "shadow_ii",
    branch: "shadow",
    tier: 2,
    name: "Shadowblade",
    description: "Loot favors the bold.",
    effect: "+50% Gold on every quest",
    cost: 2,
    requiredLevel: 3,
    requires: ["shadow_i"],
    goldMultiplier: 1.5,
  },
  {
    slug: "shadow_iii",
    branch: "shadow",
    tier: 3,
    name: "Phantom",
    description: "You move between worlds.",
    effect: "+75% Gold + Boss loot upgraded",
    cost: 3,
    requiredLevel: 6,
    requires: ["shadow_ii"],
    goldMultiplier: 1.75,
  },
  {
    slug: "shadow_iv",
    branch: "shadow",
    tier: 4,
    name: "King of Thieves",
    description: "Coin pools around your feet.",
    effect: "+100% Gold on every quest",
    cost: 5,
    requiredLevel: 10,
    requires: ["shadow_iii"],
    goldMultiplier: 2,
  },
];

export const PERK_BY_SLUG: Record<string, Perk> = Object.fromEntries(PERKS.map((p) => [p.slug, p]));

export const BRANCH_META: Record<
  PerkBranch,
  { label: string; tagline: string; color: string; emblem: string }
> = {
  forge: { label: "The Forge", tagline: "Power · XP", color: "text-gold", emblem: "🔨" },
  oracle: {
    label: "The Oracle",
    tagline: "Wisdom · Vision",
    color: "text-amber-300",
    emblem: "🔮",
  },
  shadow: { label: "The Shadow", tagline: "Coin · Loot", color: "text-violet-300", emblem: "🗡️" },
};
