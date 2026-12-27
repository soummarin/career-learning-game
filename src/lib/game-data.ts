import kingdomFrontend from "@/assets/kingdom-frontend.jpg";
import kingdomAi from "@/assets/kingdom-ai.jpg";
import kingdomCyber from "@/assets/kingdom-cyber.jpg";
import kingdomData from "@/assets/kingdom-data.jpg";
import kingdomCloud from "@/assets/kingdom-cloud.jpg";
import kingdomGame from "@/assets/kingdom-game.jpg";
import avatarHero from "@/assets/avatar-hero.jpg";

export const HERO_AVATAR = avatarHero;

export type Kingdom = {
  id: string;
  name: string;
  tagline: string;
  domain: string;
  image: string;
  levelRequired: number;
  locked?: boolean;
};

export const KINGDOMS: Kingdom[] = [
  {
    id: "frontend",
    name: "Frontend Kingdom",
    tagline: "Master the arts of illusion",
    domain: "Domain 01",
    image: kingdomFrontend,
    levelRequired: 1,
  },
  {
    id: "ai",
    name: "AI Empire",
    tagline: "The seat of neural sorcery",
    domain: "Domain 02",
    image: kingdomAi,
    levelRequired: 5,
  },
  {
    id: "cyber",
    name: "Cybersecurity Realm",
    tagline: "Defend the cryptographic vaults",
    domain: "Domain 03",
    image: kingdomCyber,
    levelRequired: 12,
  },
  {
    id: "data",
    name: "Data Continent",
    tagline: "Read the runes of insight",
    domain: "Domain 04",
    image: kingdomData,
    levelRequired: 6,
  },
  {
    id: "cloud",
    name: "Cloud Kingdom",
    tagline: "Forge skyborne citadels",
    domain: "Domain 05",
    image: kingdomCloud,
    levelRequired: 10,
  },
  {
    id: "game",
    name: "Game Dev Land",
    tagline: "Shape worlds from pixel ore",
    domain: "Domain 06",
    image: kingdomGame,
    levelRequired: 8,
  },
];

export const GOALS = [
  {
    id: "Fullstack Slayer",
    label: "Fullstack Slayer",
    kingdom: "Frontend Kingdom",
    blurb: "Build worlds end-to-end. React, APIs, databases.",
  },
  {
    id: "AI Engineer",
    label: "AI Engineer",
    kingdom: "AI Empire",
    blurb: "Wield LLMs, embeddings, RAG, agents.",
  },
  {
    id: "Cybersecurity Sentinel",
    label: "Cybersecurity Sentinel",
    kingdom: "Cybersecurity Realm",
    blurb: "Defend networks. Hunt threats.",
  },
  {
    id: "Data Sage",
    label: "Data Sage",
    kingdom: "Data Continent",
    blurb: "SQL, pipelines, insight.",
  },
  {
    id: "Cloud Architect",
    label: "Cloud Architect",
    kingdom: "Cloud Kingdom",
    blurb: "Design skyborne infrastructure.",
  },
  {
    id: "Game Dev Artisan",
    label: "Game Dev Artisan",
    kingdom: "Game Dev Land",
    blurb: "Forge interactive worlds.",
  },
];

export const ATTR_DEFS: { key: string; label: string }[] = [
  { key: "coding", label: "Coding" },
  { key: "problem", label: "Problem Solving" },
  { key: "knowledge", label: "Knowledge" },
  { key: "creativity", label: "Creativity" },
  { key: "communication", label: "Communication" },
  { key: "consistency", label: "Consistency" },
  { key: "productivity", label: "Productivity" },
];

/** Share of a kingdom's quests already completed, in percent. */
export function kingdomMastery(
  kingdom: string,
  quests: ReadonlyArray<{ kingdom: string; status: string }>,
) {
  const own = quests.filter((q) => q.kingdom === kingdom);
  const done = own.filter((q) => q.status === "completed").length;
  return own.length ? Math.round((done / own.length) * 100) : 0;
}
