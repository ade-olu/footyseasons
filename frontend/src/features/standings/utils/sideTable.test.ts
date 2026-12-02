import { describe, expect, test } from "vitest";
import { sideTable } from "@/features/standings/utils/sideTable";
import { makeStanding } from "@/test/fixtures";

describe("sideTable", () => {
  const standings = [
    makeStanding(1, { homeWins: 5, homePoints: 15, homeGoalsFor: 9 }),
    makeStanding(2, {
      homeWins: 5,
      homePoints: 15,
      homeGoalsFor: 12,
      homeGoalsAgainst: 2,
    }),
    makeStanding(3, { homeWins: 6, homePoints: 18, awayPoints: 0 }),
  ];

  test("ranks on home points, then goal difference", () => {
    const table = sideTable(standings, "home");
    expect(table.map(({ clubId }) => clubId)).toEqual([3, 2, 1]);
    expect(table.map(({ position }) => position)).toEqual([1, 2, 3]);
  });

  test("counts only that side's games", () => {
    const club = sideTable(standings, "home").find(
      ({ clubId }) => clubId === 2,
    );
    expect(club).toMatchObject({
      gamesPlayed: 5,
      points: 15,
      goalsFor: 12,
      goalsAgainst: 2,
    });
  });
});
