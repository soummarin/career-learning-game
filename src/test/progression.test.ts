import { describe, expect, test } from "vitest";
import { gainXp } from "../lib/progression";
import { isNotifEnabled } from "../lib/notify";

describe("XP gains", () => {
  test("stay inside the current level", () => {
    const gain = gainXp({ total_xp: 100, level: 1, skill_points: 0 }, 250);
    expect(gain).toMatchObject({ leveledUp: false, skillPointsGained: 0 });
    expect(gain.fields).toEqual({ total_xp: 350, xp: 350, level: 1, skill_points: 0 });
  });
  test("grant one skill point per level crossed", () => {
    const gain = gainXp({ total_xp: 900, level: 1, skill_points: 2 }, 2200);
    expect(gain).toMatchObject({ leveledUp: true, skillPointsGained: 3 });
    expect(gain.fields).toEqual({ total_xp: 3100, xp: 100, level: 4, skill_points: 5 });
  });
});

test("notifications are on unless muted", () => {
  expect(isNotifEnabled(null, "boss")).toBe(true);
  expect(isNotifEnabled({ perk: false }, "boss")).toBe(true);
  expect(isNotifEnabled({ boss: false }, "boss")).toBe(false);
});
