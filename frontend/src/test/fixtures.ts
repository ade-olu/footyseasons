import type { Match, Player, Standing } from "@/types/api";

// A club's table row; every stat 0 unless given
export function makeStanding(
  clubId: number,
  stats: Partial<Standing> = {},
): Standing {
  return {
    clubId,
    name: `Club ${clubId}`,
    displayName: `Club ${clubId}`,
    shortName: `Club ${clubId}`,
    tla: `C${clubId}`,
    crestUrl: null,
    position: null,
    gamesPlayed: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    points: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    cleanSheets: null,
    longestWinStreak: null,
    longestWinlessStreak: null,
    homeWins: 0,
    homeDraws: 0,
    homeLosses: 0,
    homePoints: 0,
    homeGoalsFor: 0,
    homeGoalsAgainst: 0,
    awayWins: 0,
    awayDraws: 0,
    awayLosses: 0,
    awayPoints: 0,
    awayGoalsFor: 0,
    awayGoalsAgainst: 0,
    ...stats,
  };
}

// A finished match in a round, "2026-01-<round>" unless given a date
export function makeMatch(
  matchday: number,
  [homeClubId, homeGoals]: [number, number],
  [awayClubId, awayGoals]: [number, number],
  utcDate = `2026-01-${String(matchday).padStart(2, "0")}T15:00:00Z`,
): Match {
  const club = (clubId: number) => `Club ${clubId}`;
  return {
    matchId: matchday * 1000 + homeClubId * 10 + awayClubId,
    matchday,
    utcDate,
    status: "FINISHED",
    homeGoals,
    awayGoals,
    homeClubName: club(homeClubId),
    homeClubDisplayName: club(homeClubId),
    homeClubId,
    homeClubShortName: club(homeClubId),
    homeClubTla: `C${homeClubId}`,
    homeClubCrestUrl: null,
    awayClubName: club(awayClubId),
    awayClubDisplayName: club(awayClubId),
    awayClubId,
    awayClubShortName: club(awayClubId),
    awayClubTla: `C${awayClubId}`,
    awayClubCrestUrl: null,
  };
}

// A player with every stat 0 or missing unless given
export function makePlayer(
  playerName: string,
  stats: Partial<Player> = {},
): Player {
  return {
    understatId: playerName.length,
    playerName,
    position: "F",
    games: 0,
    minutes: 0,
    goals: 0,
    assists: 0,
    xG: 0,
    xA: 0,
    shots: 0,
    keyPasses: 0,
    yellowCards: 0,
    photoUrl: null,
    mainPosition: null,
    defensiveActions: null,
    tackles: null,
    interceptions: null,
    clearances: null,
    blocks: null,
    recoveries: null,
    cleanSheets: null,
    saves: null,
    goalsConceded: null,
    goalsPrevented: null,
    savePercentage: null,
    clubs: [],
    ...stats,
  };
}
