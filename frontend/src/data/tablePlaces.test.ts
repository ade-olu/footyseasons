import { describe, expect, test } from "vitest";
import { LEAGUES } from "@/data/leagues";
import { TABLE_PLACES, getTableZone } from "@/data/tablePlaces";
import { EARLIEST_SEASON, LATEST_SEASON } from "@/hooks/useSelection";

// 18 in the Bundesliga, and in Ligue 1 from 2023/24
function clubCount(league: string, season: number) {
  if (league === "BL1" || (league === "FL1" && season >= 2023)) return 18;
  return 20;
}

const SEASONS = Array.from(
  { length: LATEST_SEASON - EARLIEST_SEASON + 1 },
  (_, index) => EARLIEST_SEASON + index,
);

describe("TABLE_PLACES", () => {
  for (const { code } of LEAGUES) {
    for (const season of SEASONS) {
      test(`${code} ${season}`, () => {
        const places = TABLE_PLACES[`${code}-${season}`];
        expect(places).toBeDefined();

        // Every position is in the table and in one zone at most
        const positions = Object.values(places).flat();
        const last = clubCount(code, season);
        expect(
          positions.every((position) => position >= 1 && position <= last),
        ).toBe(true);
        expect(new Set(positions).size).toBe(positions.length);

        // The champion goes to the Champions League and the last club down
        expect(places.championsLeague).toContain(1);
        expect(places.relegation).toContain(last);
      });
    }
  }
});

test("getTableZone finds a position's zone", () => {
  const places = TABLE_PLACES["PL-2023"];
  expect(getTableZone(places, 1)).toBe("championsLeague");
  expect(getTableZone(places, 12)).toBeUndefined();
  expect(getTableZone(places, 20)).toBe("relegation");
  expect(getTableZone(undefined, 1)).toBeUndefined();
});
