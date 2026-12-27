/** Every level costs the same amount of XP; profiles.xp holds the progress inside the current level. */
export const XP_PER_LEVEL = 1000;

type Progress = { total_xp: number; level: number; skill_points: number };

/** Profile fields after an XP gain. Each new level grants one skill point, whatever the XP source. */
export function gainXp(profile: Progress, amount: number) {
  const total_xp = profile.total_xp + amount;
  const level = Math.max(1, Math.floor(total_xp / XP_PER_LEVEL) + 1);
  const skillPointsGained = Math.max(0, level - profile.level);
  return {
    fields: {
      total_xp,
      xp: total_xp % XP_PER_LEVEL,
      level,
      skill_points: profile.skill_points + skillPointsGained,
    },
    skillPointsGained,
    leveledUp: level > profile.level,
  };
}
