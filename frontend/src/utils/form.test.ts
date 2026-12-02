import { describe, expect, test } from "vitest";
import { makeMatch } from "@/test/fixtures";
import type { Match } from "@/types/api";
import { getClubForm } from "@/utils/form";

describe("getClubForm", () => {
  // Club 1: won at home, drew away, lost at home (in date order)
  const matches = [
    makeMatch(3, [1, 0], [3, 2]),
    makeMatch(1, [1, 2], [2, 0]),
    makeMatch(2, [4, 1], [1, 1]),
  ];

  test("lists results oldest first, whatever the matches' order", () => {
    expect(getClubForm(matches)[1]).toEqual(["W", "D", "L"]);
  });

  test("keeps only the last `count` results", () => {
    expect(getClubForm(matches, 2)[1]).toEqual(["D", "L"]);
  });

  test("keeps only home or away games", () => {
    expect(getClubForm(matches, 5, "home")[1]).toEqual(["W", "L"]);
    expect(getClubForm(matches, 5, "away")[1]).toEqual(["D"]);
  });

  test("leaves out matches not played yet", () => {
    const postponed: Match = {
      ...makeMatch(4, [1, 0], [2, 0]),
      status: "POSTPONED",
    };
    expect(getClubForm([...matches, postponed])[1]).toHaveLength(3);
  });
});
