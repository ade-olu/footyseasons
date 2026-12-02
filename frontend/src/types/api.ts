// Types for the JSON returned by the Express API (backend/api)

// A season, identified by its start year (2025 = 2025/26). Pass startYear as ?season= to league and club routes.
export type Season = {
  startYear: number;
  label: string; // e.g. "2025/26"
};

// One league in GET /api/leagues
export type League = {
  leagueId: number;
  name: string;
  code: string;
  seasons: Season[]; // Newest first
};

// One club's row in GET /api/leagues/:code/standings
export type Standing = {
  clubId: number;
  name: string; // Official name, e.g. "Manchester City FC"
  displayName: string; // Name shown in the app, e.g. "Manchester City"
  shortName: string;
  tla: string; // Three-letter abbreviation for the club
  crestUrl: string | null; // Null for a club without a crest (ClubCrest shows a shield)
  position: number | null; // Official league position, tie-breakers included
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  cleanSheets: number | null;
  longestWinStreak: number | null;
  longestWinlessStreak: number | null;
  // Home and away splits (raw results, so a club with a TableCorrection doesn't add up to the totals)
  homeWins: number;
  homeDraws: number;
  homeLosses: number;
  homePoints: number;
  homeGoalsFor: number;
  homeGoalsAgainst: number;
  awayWins: number;
  awayDraws: number;
  awayLosses: number;
  awayPoints: number;
  awayGoalsFor: number;
  awayGoalsAgainst: number;
};

// A points deduction or goal adjustment, already in the club's totals
export type TableCorrection = {
  clubId: number;
  points: number; // e.g. -8 for an 8-point deduction
  goalsFor: number;
  goalsAgainst: number;
};

// Full response from GET /api/leagues/:code/standings
export type StandingsResponse = {
  league: { code: string; name: string };
  season: Season;
  championClubId: number | null;
  standings: Standing[];
  corrections: TableCorrection[];
};

// A club in GET /api/clubs/:id
export type Club = {
  clubId: number;
  name: string;
  displayName: string;
  shortName: string;
  tla: string;
  crestUrl: string | null;
};

// Response from GET /api/clubs/:id (its `stats` for one season aren't used yet)
export type ClubResponse = {
  club: Club;
};

// One club's seasons in a league, from GET /api/leagues/:code/club-seasons
export type ClubSeasons = {
  clubId: number;
  startYears: number[]; // Oldest first
};

// GET /api/clubs/:id/honours: all-time trophies, counted up to the selected
// season
export type ClubHonour = {
  count: number;
  lastStartYear: number; // The season it was last won (2025 = 2025/26)
};

export type ClubHonoursResponse = {
  trophies: (ClubHonour & { competition: string })[];
};

// GET /api/clubs/:id/lineup: the most-used XI and the season's managers
export type LineupPlayer = {
  understatId: number | null;
  playerName: string;
  photoUrl: string | null;
  shirtNumber: number | null;
  starts: number; // At this position
};

export type LineupSlot = {
  position: string; // e.g. "LB"
  player: LineupPlayer | null;
};

export type ClubManager = {
  name: string;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  photoUrl: string | null;
};

export type ClubLineupResponse = {
  formation: string | null; // e.g. "4-3-3"; null without lineups
  formationStarts: number;
  lines: LineupSlot[][]; // Goalkeeper first, each line left to right
  managers: ClubManager[]; // In the order they served
};

// One player's profile in a club's squad; null when the player isn't linked
export type SquadPlayer = {
  understatId: number;
  shirtNumber: number | null;
  positions: string[]; // Most league starts first, e.g. ["LB", "CB"]
  starts: number;
  country: string | null;
  age: number | null; // On 1 August of the season's start
  heightCm: number | null;
  marketValue: number | null; // US dollars, at the season's end
};

export type ClubSquadResponse = {
  players: SquadPlayer[];
};

// One season in GET /api/clubs/:id/seasons (oldest first): the final table row
export type ClubSeasonRecord = {
  startYear: number;
  label: string; // e.g. "2025/26"
  leagueCode: string;
  position: number;
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  isChampion: boolean;
  clubCount: number; // Clubs in the league that season
};

// football-data.org's match statuses (2014-2022 matches are only FINISHED, AWARDED or CANCELLED)
export type MatchStatus =
  | "SCHEDULED"
  | "TIMED"
  | "IN_PLAY"
  | "PAUSED"
  | "EXTRA_TIME"
  | "PENALTY_SHOOTOUT"
  | "FINISHED"
  | "SUSPENDED"
  | "POSTPONED"
  | "CANCELLED"
  | "AWARDED";

// Statuses that count as a result in the table (an AWARDED score is given without the game being played)
export type PlayedStatus = "FINISHED" | "AWARDED";

// One match in GET /api/leagues/:code/matches: a played match always has a score
export type Match = PlayedMatch | UnplayedMatch;

export type PlayedMatch = MatchDetails & {
  status: PlayedStatus;
  homeGoals: number;
  awayGoals: number;
};

export type UnplayedMatch = MatchDetails & {
  status: Exclude<MatchStatus, PlayedStatus>;
  homeGoals: number | null; // Set while a match is in play
  awayGoals: number | null;
};

type MatchDetails = {
  matchId: number;
  matchday: number; // Round
  utcDate: string;
  homeClubName: string;
  homeClubDisplayName: string;
  homeClubId: number;
  homeClubShortName: string;
  homeClubTla: string;
  homeClubCrestUrl: string | null;
  awayClubName: string;
  awayClubDisplayName: string;
  awayClubId: number;
  awayClubShortName: string;
  awayClubTla: string;
  awayClubCrestUrl: string | null;
};

// A club a player played for, inside Player.clubs
export type PlayerClub = {
  clubId: number;
  name: string;
  displayName: string;
  shortName: string;
  crestUrl: string;
};

// One player in GET /api/leagues/:code/players (stats from Understat, every player in the league)
export type Player = {
  understatId: number;
  playerName: string;
  position: string; // Understat's position codes, e.g. "F S"
  games: number;
  minutes: number;
  goals: number; // Doesn't include own goals
  assists: number;
  xG: number;
  xA: number;
  shots: number;
  keyPasses: number;
  yellowCards: number;
  photoUrl: string | null; // Null when there's no photo
  mainPosition: "FW" | "MF" | "DF" | "GK" | null; // null without a match
  // Season totals from 2016/17, null when the player isn't listed
  defensiveActions: number | null; // Tackles, interceptions, clearances, blocks and recoveries
  tackles: number | null;
  interceptions: number | null;
  clearances: number | null;
  blocks: number | null; // Shots blocked by outfield players
  recoveries: number | null;
  cleanSheets: number | null;
  saves: number | null;
  goalsConceded: number | null;
  goalsPrevented: number | null; // xGOT faced minus goals conceded; 2018/19 onwards
  savePercentage: number | null; // 0-100
  clubs: PlayerClub[]; // Oldest first; two or more for a mid-season transfer
};

// Full response from GET /api/leagues/:code/players
export type PlayersResponse = {
  totals: {
    players: number;
    goals: number;
    assists: number;
    xG: number;
    xA: number;
  }; // Covers every player in the league, whatever ?limit= is
  hasDefensiveStats: boolean; // False before 2016/17
  players: Player[];
};

// Award ids in GET /api/leagues/:code/awards
export type AwardType = "player" | "manager" | "goalkeeper" | "young_player";

// One award winner in GET /api/leagues/:code/awards
export type Award = {
  award: AwardType;
  winnerName: string;
  understatId: number | null; // Null for managers
  awardingBody: string; // e.g. "Premier League", "PFA", "Marca"
  sourceUrl: string | null;
  clubId: number;
  shortName: string;
  displayName: string;
  crestUrl: string | null;
  goals: number | null; // Null for managers
  assists: number | null;
  starts: number | null; // Goalkeeper and young player awards, and goalkeepers who win another award
  cleanSheets: number | null; // Same as starts
  wins: number; // The club's
  points: number;
  photoUrl: string | null; // Null for managers and players without a photo
};

// Full response from GET /api/leagues/:code/awards
export type AwardsResponse = {
  season: Season;
  awards: Award[]; // Player, manager, goalkeeper, young player; one entry per winner of a shared award
};
