import { expect, test } from "vitest";
import { correctionNote } from "@/features/standings/utils/corrections";

test("correctionNote describes a points deduction", () => {
  expect(
    correctionNote({ clubId: 62, points: -8, goalsFor: 0, goalsAgainst: 0 }),
  ).toBe("8 points deducted");
});

test("correctionNote describes goals scored and conceded", () => {
  expect(
    correctionNote({ clubId: 523, points: 0, goalsFor: -3, goalsAgainst: 0 }),
  ).toBe("3 goals not counted");
  expect(
    correctionNote({ clubId: 1, points: -1, goalsFor: 0, goalsAgainst: -3 }),
  ).toBe("1 point deducted, 3 goals conceded not counted");
});
