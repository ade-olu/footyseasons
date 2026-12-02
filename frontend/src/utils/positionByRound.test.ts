import { describe, expect, test } from "vitest";
import { makeMatch, makeStanding } from "@/test/fixtures";
import { getPositionByRound } from "@/utils/positionByRound";

describe("getPositionByRound", () => {
  // Round 1: 1 beat 2, 3 beat 4. Round 2: 2 beat 3, 4 beat 1
  const matches = [
    makeMatch(1, [1, 2], [2, 0]),
    makeMatch(1, [3, 1], [4, 0]),
    makeMatch(2, [2, 1], [3, 0]),
    makeMatch(2, [4, 3], [1, 0]),
  ];

  test("ranks the clubs after every round", () => {
    const standings = [1, 2, 3, 4].map((clubId, index) =>
      makeStanding(clubId, { points: 3, position: index + 1 }),
    );
    expect(
      getPositionByRound(matches, standings, 1).map(({ position }) => position),
    ).toEqual([1, 1]);
    expect(
      getPositionByRound(matches, standings, 4).map(({ points }) => points),
    ).toEqual([0, 3]);
  });

  test("takes a points deduction from round 1", () => {
    // Club 1 docked 3 points: its 3 from the results show as 0 after round 1
    const standings = [
      makeStanding(2, { points: 3, position: 1 }),
      makeStanding(3, { points: 3, position: 2 }),
      makeStanding(4, { points: 3, position: 3 }),
      makeStanding(1, { points: 0, position: 4 }),
    ];
    const rounds = getPositionByRound(matches, standings, 1);
    expect(rounds.map(({ points }) => points)).toEqual([0, 0]);
    expect(rounds[1].position).toBe(4);
  });

  test("counts a rescheduled match in its own round", () => {
    // Round 1's match between 3 and 4 is played after round 2
    const late = makeMatch(1, [3, 1], [4, 0], "2026-01-20T15:00:00Z");
    const standings = [1, 2, 3, 4].map((clubId) =>
      makeStanding(clubId, { points: 3 }),
    );
    const rounds = getPositionByRound(
      [matches[0], late, matches[2], matches[3]],
      standings,
      3,
    );
    expect(rounds.map(({ points }) => points)).toEqual([3, 3]);
  });
});
