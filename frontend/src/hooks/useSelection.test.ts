import { expect, test } from "vitest";
import {
  EARLIEST_SEASON,
  LATEST_SEASON,
  parseSeason,
} from "@/hooks/useSelection";

test("parseSeason reads a season from the URL", () => {
  expect(parseSeason("2016-2017")).toBe(2016);
  expect(parseSeason(`${LATEST_SEASON}-${LATEST_SEASON + 1}`)).toBe(
    LATEST_SEASON,
  );
});

test("parseSeason rejects a malformed season", () => {
  for (const param of ["2016", "2016-17", "2016-2018", "abcd-efgh", ""]) {
    expect(parseSeason(param)).toBeNull();
  }
  expect(parseSeason(null)).toBeNull();
});

test("parseSeason rejects a season the app doesn't have", () => {
  const before = EARLIEST_SEASON - 1;
  const after = LATEST_SEASON + 1;
  expect(parseSeason(`${before}-${before + 1}`)).toBeNull();
  expect(parseSeason(`${after}-${after + 1}`)).toBeNull();
});
