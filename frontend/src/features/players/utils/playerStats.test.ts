import { describe, expect, test } from "vitest";
import { rankPlayerRows } from "@/features/players/utils/playerStats";
import { makePlayer } from "@/test/fixtures";

describe("rankPlayerRows", () => {
  const tackles = {
    value: (player: ReturnType<typeof makePlayer>) => player.tackles,
    tieBreakers: [],
  };
  const players = [
    makePlayer("Ana", { tackles: 40 }),
    makePlayer("Ben", { tackles: 55 }),
    makePlayer("Cai", { tackles: 40 }),
    makePlayer("Dev", { tackles: null, minutes: 900 }),
    makePlayer("Eli", { tackles: null, minutes: 2000 }),
  ];
  const summary = (rows: ReturnType<typeof rankPlayerRows>) =>
    rows.map(({ player, rank }) => `${rank ?? "–"} ${player.playerName}`);

  test("ranks highest first, level players sharing a rank", () => {
    expect(summary(rankPlayerRows(players, tackles))).toEqual([
      "1 Ben",
      "2 Ana",
      "2 Cai",
      "– Eli",
      "– Dev",
    ]);
  });

  test("reverses the ranked players but keeps their numbers and the missing last", () => {
    expect(summary(rankPlayerRows(players, tackles, true))).toEqual([
      "2 Cai",
      "2 Ana",
      "1 Ben",
      "– Eli",
      "– Dev",
    ]);
  });
});
