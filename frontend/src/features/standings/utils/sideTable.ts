import type { Standing } from "@/types/api";

// Home or away table: each club's figures from those games only, ranked on
// points, then goal difference, then goals scored
export function sideTable(standings: Standing[], side: "home" | "away") {
  const isHome = side === "home";

  return standings
    .map((club) => {
      const wins = isHome ? club.homeWins : club.awayWins;
      const draws = isHome ? club.homeDraws : club.awayDraws;
      const losses = isHome ? club.homeLosses : club.awayLosses;

      return {
        ...club,
        gamesPlayed: wins + draws + losses,
        wins,
        draws,
        losses,
        points: isHome ? club.homePoints : club.awayPoints,
        goalsFor: isHome ? club.homeGoalsFor : club.awayGoalsFor,
        goalsAgainst: isHome ? club.homeGoalsAgainst : club.awayGoalsAgainst,
      };
    })
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) ||
        b.goalsFor - a.goalsFor ||
        a.displayName.localeCompare(b.displayName),
    )
    .map((club, index) => ({ ...club, position: index + 1 }));
}
