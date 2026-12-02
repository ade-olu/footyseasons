import type { Player, PlayerClub } from "@/types/api"; // Types for API responses

// Position groups: the player's main position (code), or the first letter of
// Understat's codes ("F S", "D M S", "GK") without one
export type Position = "forwards" | "midfielders" | "defenders" | "goalkeepers";

export const POSITIONS: {
  value: Position;
  label: string;
  code: string;
  letter: string;
}[] = [
  { value: "forwards", label: "Forwards", code: "FW", letter: "F" },
  { value: "midfielders", label: "Midfielders", code: "MF", letter: "M" },
  { value: "defenders", label: "Defenders", code: "DF", letter: "D" },
  { value: "goalkeepers", label: "Goalkeepers", code: "GK", letter: "G" },
];

// The player's position group; Understat lists every position played in
// alphabetical order ("D F M" for a winger), so its letter is only a fallback
export function playerPosition(player: Player) {
  if (player.mainPosition) {
    return POSITIONS.find((item) => item.code === player.mainPosition);
  }
  return POSITIONS.find((item) => player.position.startsWith(item.letter));
}

// Current or final club (clubs are oldest first)
export function currentClub(player: Player): PlayerClub | undefined {
  return player.clubs[player.clubs.length - 1];
}

// Goals plus assists
export function goalContributions(player: Player) {
  return player.goals + player.assists;
}

// Rounded to one decimal, as shown, so players level on screen share a rank
export function oneDecimal(value: number) {
  return Math.round(value * 10) / 10;
}

// Highest first by value, then by each tie-breaker, then by name
export function sortPlayers(
  players: Player[],
  value: (player: Player) => number,
  ...tieBreakers: ((player: Player) => number)[]
) {
  return [...players].sort((a, b) => {
    for (const by of [value, ...tieBreakers]) {
      const difference = by(b) - by(a);
      if (difference !== 0) return difference;
    }
    return a.playerName.localeCompare(b.playerName);
  });
}

// Ranks for players already sorted by value, shared on ties with gaps (1, 2, 2, 4)
export function sharedRanks(
  players: Player[],
  value: (player: Player) => number,
) {
  const ranks: number[] = [];
  players.forEach((player, index) => {
    const tied = index > 0 && value(player) === value(players[index - 1]);
    ranks.push(tied ? ranks[index - 1] : index + 1);
  });
  return ranks;
}

// Highest first with shared ranks (lowest first when reversed, keeping the
// numbers); players without the stat go last by minutes, unranked
export function rankPlayerRows(
  players: Player[],
  column: {
    value: (player: Player) => number | null;
    tieBreakers: ((player: Player) => number)[];
  },
  reversed = false,
) {
  const value = (player: Player) => column.value(player) as number;
  const sorted = sortPlayers(
    players.filter((player) => column.value(player) !== null),
    value,
    ...column.tieBreakers,
  );
  const ranks = sharedRanks(sorted, value);
  const ranked = sorted.map((player, index) => ({
    player,
    rank: ranks[index],
  }));
  const notRecorded = sortPlayers(
    players.filter((player) => column.value(player) === null),
    (player) => player.minutes,
  ).map((player) => ({ player, rank: null }));
  return [...(reversed ? ranked.reverse() : ranked), ...notRecorded];
}

// "2,979"
export function formatWhole(value: number) {
  return value.toLocaleString("en-GB");
}

// "28.8", "4.0"
export function formatDecimal(value: number) {
  return value.toLocaleString("en-GB", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

// "+4.2", "-1.3"
export function formatSigned(value: number) {
  return `${value > 0 ? "+" : ""}${formatDecimal(value)}`;
}
