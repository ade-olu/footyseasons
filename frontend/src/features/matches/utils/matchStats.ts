import type { Match } from "@/types/api"; // Types for API responses
import { isFinished, isPlayed, totalGoals } from "@/utils/match";

// One matchweek's summary: its goals, home wins, draws and away wins, and how
// many of its matches were played
export type RoundStats = {
  total: number;
  played: number;
  stats: { label: string; value: number }[];
};

export function getRoundStats(matches: Match[], matchweek: number): RoundStats {
  const round = matches.filter((match) => match.matchday === matchweek);
  const played = round.filter(isPlayed);
  // Wins and draws from every result; goals from FINISHED matches only
  const goals = round
    .filter(isFinished)
    .reduce((sum, match) => sum + totalGoals(match), 0);
  const count = (test: (home: number, away: number) => boolean) =>
    played.filter((match) => test(match.homeGoals, match.awayGoals)).length;

  return {
    total: round.length,
    played: played.length,
    stats: [
      { label: "Goals", value: goals },
      { label: "Home Wins", value: count((home, away) => home > away) },
      { label: "Draws", value: count((home, away) => home === away) },
      { label: "Away Wins", value: count((home, away) => home < away) },
    ],
  };
}
