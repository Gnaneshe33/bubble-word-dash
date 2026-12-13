import { describe, expect, it } from "vitest";
import { accuracy, getLevel, isPrefixOfAny, matches, rate } from "../lib/game";

describe("game rules", () => {
  it("matches ignoring outer spaces and case, preserving inner spaces", () => {
    expect(matches("  good morning ", "GOOD MORNING")).toBe(true);
    expect(matches("goodmorning", "GOOD MORNING")).toBe(false);
    expect(matches("good  morning", "GOOD MORNING")).toBe(false);
    expect(matches("", "A")).toBe(false);
  });
  it("detects wrong typing", () => {
    expect(isPrefixOfAny("app", ["APPLE"])).toBe(true);
    expect(isPrefixOfAny("apx", ["APPLE"])).toBe(false);
  });
  it("level targets and times", () => {
    expect([1, 2, 3, 4, 5].map((l) => [getLevel(l).target, getLevel(l).timeLimit])).toEqual([[8, 10], [12, 15], [15, 30], [12, 60], [10, 120]]);
  });
  it("rating bands", () => {
    expect(rate(95).stars).toBe(5);
    expect(rate(85).category).toBe("VERY GOOD!");
    expect(rate(90).stars).toBe(5);
    expect(accuracy(8, 2, 0)).toBe(80);
  });
});
