import { describe, expect, test } from "vitest";
import { assertQuestClaimable } from "../lib/quest-rules.ts";

describe("Quest reward eligibility", () => {
  test("an active quest at 100% can be claimed", () => {
    expect(() => assertQuestClaimable({ status: "active", progress: 100 })).not.toThrow();
  });
  test("progress below 100% cannot earn rewards", () => {
    expect(() => assertQuestClaimable({ status: "active", progress: 99 })).toThrow();
  });
  test("a completed quest cannot be claimed again", () => {
    expect(() => assertQuestClaimable({ status: "completed", progress: 100 })).toThrow();
  });
  test("a locked quest cannot be claimed", () => {
    expect(() => assertQuestClaimable({ status: "locked", progress: 100 })).toThrow();
  });
});
