// api/routes/leagues.js
// This file defines the routes for league-related API endpoints.

const express = require("express");
const db = require("../db");
const { parseInteger, parseSeason } = require("../params");

const router = express.Router();

// Find a league's season by league code and start year (2025 = 2025/26).
// Without a start year, returns the league's latest season.
function findSeason(code, startYear) {
  const row = db
    .prepare(
      `
    SELECT
      s.season_id AS seasonId, s.start_year AS startYear, s.label,
      s.champion_club_id AS championClubId,
      l.league_id AS leagueId, l.name, l.code
    FROM seasons s
    JOIN leagues l ON l.league_id = s.league_id
    WHERE l.code = ? AND (? IS NULL OR s.start_year = ?)
    ORDER BY s.start_year DESC
    LIMIT 1
  `,
    )
    .get(code.toUpperCase(), startYear, startYear);

  return row;
}

// Find the season for a request's :code and optional ?season=, or send a 400/404 and return null.
function resolveSeason(req, res) {
  const { code } = req.params;
  const startYear = parseSeason(req, res);
  if (startYear === undefined) return null;

  const row = findSeason(code, startYear);

  if (!row) {
    res.status(404).json({
      error:
        startYear === null
          ? `No league found with code "${code}"`
          : `No ${startYear} season found for league "${code}"`,
    });
    return null;
  }

  return row;
}

// Get all available leagues, each with its seasons (newest first).
router.get("/", (req, res) => {
  const leagues = db
    .prepare("SELECT league_id AS leagueId, name, code FROM leagues")
    .all();

  const seasons = db
    .prepare(
      `
    SELECT league_id AS leagueId, start_year AS startYear, label
    FROM seasons
    ORDER BY start_year DESC
  `,
    )
    .all();

  res.json(
    leagues.map((league) => ({
      ...league,
      seasons: seasons
        .filter((season) => season.leagueId === league.leagueId)
        .map(({ startYear, label }) => ({ startYear, label })),
    })),
  );
});

// Get every club's seasons in a league since 2014/15, oldest first.
router.get("/:code/club-seasons", (req, res) => {
  const season = resolveSeason(req, res);
  if (!season) return;

  const rows = db
    .prepare(
      `
    SELECT cs.club_id AS clubId, s.start_year AS startYear
    FROM club_season_stats cs
    JOIN seasons s ON s.season_id = cs.season_id
    WHERE s.league_id = ?
    ORDER BY s.start_year
  `,
    )
    .all(season.leagueId);

  const clubs = new Map();
  for (const { clubId, startYear } of rows) {
    if (!clubs.has(clubId)) clubs.set(clubId, { clubId, startYears: [] });
    clubs.get(clubId).startYears.push(startYear);
  }

  res.json([...clubs.values()]);
});

// Get the standings for a league.
router.get("/:code/standings", (req, res) => {
  const season = resolveSeason(req, res);
  if (!season) return;

  const standings = db
    .prepare(
      `
    SELECT
      c.club_id AS clubId, c.name, c.short_name AS shortName, c.tla,
      COALESCE(c.display_name, c.name) AS displayName,
      c.crest_url AS crestUrl,
      cs.position,
      cs.games_played AS gamesPlayed, cs.wins, cs.draws, cs.losses, cs.points,
      cs.goals_for AS goalsFor, cs.goals_against AS goalsAgainst,
      cs.clean_sheets AS cleanSheets,
      cs.longest_win_streak AS longestWinStreak,
      cs.longest_winless_streak AS longestWinlessStreak,
      cs.home_wins AS homeWins, cs.home_draws AS homeDraws,
      cs.home_losses AS homeLosses, cs.home_points AS homePoints,
      cs.home_goals_for AS homeGoalsFor,
      cs.home_goals_against AS homeGoalsAgainst,
      cs.away_wins AS awayWins, cs.away_draws AS awayDraws,
      cs.away_losses AS awayLosses, cs.away_points AS awayPoints,
      cs.away_goals_for AS awayGoalsFor,
      cs.away_goals_against AS awayGoalsAgainst
    FROM club_season_stats cs
    JOIN clubs c ON c.club_id = cs.club_id
    WHERE cs.season_id = ?
    ORDER BY
      -- Official position (tie-breakers included) when we have it, otherwise points then goal difference.
      cs.position IS NULL, cs.position,
      cs.points DESC, (cs.goals_for - cs.goals_against) DESC
  `,
    )
    .all(season.seasonId);

  // Points deductions and goal adjustments already in the totals above
  const corrections = db
    .prepare(
      `
    SELECT club_id AS clubId, points, goals_for AS goalsFor,
      goals_against AS goalsAgainst
    FROM table_corrections
    WHERE season_id = ?
  `,
    )
    .all(season.seasonId);

  res.json({
    league: { code: season.code, name: season.name },
    season: { startYear: season.startYear, label: season.label },
    championClubId: season.championClubId,
    standings,
    corrections,
  });
});

// Get all matches for a league.
router.get("/:code/matches", (req, res) => {
  const season = resolveSeason(req, res);
  if (!season) return;

  let sql = `
    SELECT
      m.match_id AS matchId, m.matchday, m.utc_date AS utcDate, m.status,
      m.home_goals AS homeGoals, m.away_goals AS awayGoals,
      hc.name AS homeClubName, hc.club_id AS homeClubId,
      COALESCE(hc.display_name, hc.name) AS homeClubDisplayName,
      COALESCE(hc.short_name, hc.name) AS homeClubShortName,
      hc.tla AS homeClubTla,
      hc.crest_url AS homeClubCrestUrl,
      ac.name AS awayClubName, ac.club_id AS awayClubId,
      COALESCE(ac.display_name, ac.name) AS awayClubDisplayName,
      COALESCE(ac.short_name, ac.name) AS awayClubShortName,
      ac.tla AS awayClubTla,
      ac.crest_url AS awayClubCrestUrl
    FROM matches m
    JOIN clubs hc ON hc.club_id = m.home_club_id
    JOIN clubs ac ON ac.club_id = m.away_club_id
    WHERE m.season_id = ?
  `;

  const params = [season.seasonId];

  // Filter matches by matchday when provided.
  if (req.query.matchday !== undefined) {
    const matchday = parseInteger(req.query.matchday, "matchday", res, 1);
    if (matchday === undefined) return;
    sql += " AND m.matchday = ?";
    params.push(matchday);
  }

  sql += " ORDER BY m.utc_date DESC";

  const matches = db.prepare(sql).all(...params);
  res.json(matches);
});

// Columns /players can be sorted by, with tie-breakers. Whitelisted so ?sort= never goes into SQL directly.
const PLAYER_SORTS = {
  goals: "ps.goals DESC, ps.xg DESC",
  assists: "ps.assists DESC, ps.xa DESC",
  xg: "ps.xg DESC, ps.goals DESC",
  xa: "ps.xa DESC, ps.assists DESC",
  minutes: "ps.minutes DESC",
};

// Get every player's stats for a league from Understat, plus league-wide totals.
// ?sort= one of PLAYER_SORTS (default goals), ?limit= how many players (default 20, 0 for totals only, "all" for every player).
router.get("/:code/players", (req, res) => {
  const season = resolveSeason(req, res);
  if (!season) return;

  const sort = req.query.sort ?? "goals";
  if (!PLAYER_SORTS[sort]) {
    res.status(400).json({
      error: `sort must be one of ${Object.keys(PLAYER_SORTS).join(", ")}, got "${sort}"`,
    });
    return;
  }

  // SQLite treats a negative LIMIT as no limit
  let limit = -1;
  if (req.query.limit === undefined) limit = 20;
  else if (req.query.limit !== "all") {
    limit = parseInteger(req.query.limit, "limit", res, 0);
  }
  if (limit === undefined) return;

  // Totals cover every player in the league, not just the ones returned below.
  const totals = db
    .prepare(
      `
    SELECT
      COUNT(*) AS players,
      COALESCE(SUM(goals), 0) AS goals, COALESCE(SUM(assists), 0) AS assists,
      COALESCE(SUM(xg), 0) AS xG, COALESCE(SUM(xa), 0) AS xA
    FROM understat_player_stats
    WHERE season_id = ?
  `,
    )
    .get(season.seasonId);

  const players = db
    .prepare(
      `
    SELECT
      ps.id, ps.understat_player_id AS understatId,
      COALESCE(pp.display_name, ps.player_name) AS playerName, ps.position,
      ps.games, ps.minutes, ps.goals, ps.assists,
      ps.xg AS xG, ps.xa AS xA, ps.shots, ps.key_passes AS keyPasses,
      ps.yellow_cards AS yellowCards,
      pp.photo_url AS photoUrl, pp.position AS mainPosition,
      fs.defensive_actions AS defensiveActions, fs.tackles,
      fs.interceptions, fs.clearances, fs.blocks, fs.recoveries,
      fs.clean_sheets AS cleanSheets, fs.saves,
      fs.goals_conceded AS goalsConceded,
      fs.goals_prevented AS goalsPrevented,
      fs.save_percentage AS savePercentage
    FROM understat_player_stats ps
    LEFT JOIN player_profiles pp
      ON pp.understat_player_id = ps.understat_player_id
    LEFT JOIN fotmob_player_stats fs
      ON fs.season_id = ps.season_id
      AND fs.understat_player_id = ps.understat_player_id
    WHERE ps.season_id = ?
    ORDER BY ${PLAYER_SORTS[sort]}, playerName
    LIMIT ?
  `,
    )
    .all(season.seasonId, limit);

  // Clubs for the players above, oldest first (last = current club).
  const clubs = db
    .prepare(
      `
    SELECT
      pc.player_stats_id AS playerStatsId,
      c.club_id AS clubId, c.name, c.short_name AS shortName,
      COALESCE(c.display_name, c.name) AS displayName,
      c.crest_url AS crestUrl
    FROM understat_player_clubs pc
    JOIN clubs c ON c.club_id = pc.club_id
    JOIN understat_player_stats ps ON ps.id = pc.player_stats_id
    WHERE ps.season_id = ?
    ORDER BY pc.last_match_date
  `,
    )
    .all(season.seasonId);

  // Defending and goalkeeping stats start in 2016/17
  const hasDefensiveStats = Boolean(
    db
      .prepare("SELECT 1 FROM fotmob_player_stats WHERE season_id = ? LIMIT 1")
      .get(season.seasonId),
  );

  res.json({
    totals,
    hasDefensiveStats,
    players: players.map(({ id, ...player }) => ({
      ...player,
      clubs: clubs
        .filter((club) => club.playerStatsId === id)
        .map(({ playerStatsId, ...club }) => club),
    })),
  });
});

// Get the season awards for a league, with each winner's stats joined in.
// Shared awards have one entry per winner; a season can be missing some or all awards.
router.get("/:code/awards", (req, res) => {
  const season = resolveSeason(req, res);
  if (!season) return;

  const awards = db
    .prepare(
      `
    SELECT
      a.award, a.winner_name AS winnerName,
      a.understat_player_id AS understatId,
      a.awarding_body AS awardingBody, a.source_url AS sourceUrl,
      c.club_id AS clubId, c.short_name AS shortName,
      COALESCE(c.display_name, c.name) AS displayName,
      c.crest_url AS crestUrl,
      ps.goals, ps.assists, a.starts, a.clean_sheets AS cleanSheets,
      cs.wins, cs.points, COALESCE(pp.photo_url, mp.photo_url) AS photoUrl
    FROM season_awards a
    JOIN clubs c ON c.club_id = a.club_id
    JOIN club_season_stats cs
      ON cs.season_id = a.season_id AND cs.club_id = a.club_id
    LEFT JOIN understat_player_stats ps
      ON ps.season_id = a.season_id
      AND ps.understat_player_id = a.understat_player_id
    LEFT JOIN player_profiles pp
      ON pp.understat_player_id = a.understat_player_id
    -- The club's manager by the award's name, else the one with most matches
    -- (names can differ in accents)
    LEFT JOIN manager_profiles mp
      ON a.award = 'manager'
      AND mp.name = COALESCE(
        (
          SELECT cm.name FROM club_managers cm
          WHERE cm.season_id = a.season_id AND cm.club_id = a.club_id
            AND cm.name = a.winner_name
        ),
        (
          SELECT cm.name FROM club_managers cm
          WHERE cm.season_id = a.season_id AND cm.club_id = a.club_id
          ORDER BY cm.matches DESC
          LIMIT 1
        )
      )
    WHERE a.season_id = ?
    ORDER BY
      CASE a.award
        WHEN 'player' THEN 1 WHEN 'manager' THEN 2
        WHEN 'goalkeeper' THEN 3 ELSE 4
      END,
      a.winner_name
  `,
    )
    .all(season.seasonId);

  res.json({
    season: { startYear: season.startYear, label: season.label },
    awards,
  });
});

module.exports = router;
