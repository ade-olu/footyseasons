"""
03_fetch_standings.py

Loads football-data.org's 2023/24+ tables (total, home and away) into
club_season_stats, and each finished season's champion. Its tables leave out
awarded matches and points deductions and ignore head-to-head, so I add
those (awarded results from 02's matches, deductions from
table_corrections.csv) and rank each table myself.
INSERT OR REPLACE wipes 05's columns, so re-run 05 after this.
"""

import time
import sqlite3
from datetime import date

from common.corrections import load_corrections, save_corrections
from common.db import DB_FILE, get_season_id
from common.football_data import (
    SECONDS_BETWEEN_REQUESTS,
    ensure_club,
    fetch,
    load_api_key,
)
from common.leagues import API_SEASONS, LEAGUES
from common.standings import rank


def build_club_stats(standings):
    # Merges the three tables into one entry per club_id
    stats = {}

    for block in standings:
        table_type = block.get("type")

        # Skip anything else (e.g. group stages)
        if table_type not in ("TOTAL", "HOME", "AWAY"):
            continue

        for row in block["table"]:
            team = row["team"]
            club_id = team["id"]

            if club_id not in stats:
                stats[club_id] = {"team": team}

            entry = stats[club_id]

            if table_type == "TOTAL":
                entry["position"] = row["position"]
                entry["games_played"] = row["playedGames"]
                entry["wins"] = row["won"]
                entry["draws"] = row["draw"]
                entry["losses"] = row["lost"]
                entry["points"] = row["points"]
                entry["goals_for"] = row["goalsFor"]
                entry["goals_against"] = row["goalsAgainst"]
            elif table_type == "HOME":
                entry["home_points"] = row["points"]
                entry["home_wins"] = row["won"]
                entry["home_draws"] = row["draw"]
                entry["home_losses"] = row["lost"]
                entry["home_goals_for"] = row["goalsFor"]
                entry["home_goals_against"] = row["goalsAgainst"]
            elif table_type == "AWAY":
                entry["away_points"] = row["points"]
                entry["away_wins"] = row["won"]
                entry["away_draws"] = row["draw"]
                entry["away_losses"] = row["lost"]
                entry["away_goals_for"] = row["goalsFor"]
                entry["away_goals_against"] = row["goalsAgainst"]

    return stats


def add_awarded_matches(cursor, season_id, stats):
    # Adds each awarded result to the clubs whose game count is short of it
    cursor.execute(
        """SELECT club_id, COUNT(*) FROM (
               SELECT home_club_id AS club_id FROM matches
               WHERE season_id = ? AND status IN ('FINISHED', 'AWARDED')
               UNION ALL
               SELECT away_club_id FROM matches
               WHERE season_id = ? AND status IN ('FINISHED', 'AWARDED')
           ) GROUP BY club_id""",
        (season_id, season_id),
    )
    played = dict(cursor.fetchall())
    cursor.execute(
        """SELECT home_club_id, away_club_id, home_goals, away_goals
           FROM matches WHERE season_id = ? AND status = 'AWARDED'""",
        (season_id,),
    )

    for home, away, home_goals, away_goals in cursor.fetchall():
        sides = (
            ("home", home, home_goals, away_goals),
            ("away", away, away_goals, home_goals),
        )
        for side, club_id, scored, conceded in sides:
            entry = stats[club_id]
            if entry["games_played"] >= played[club_id]:
                continue
            if scored > conceded:
                result, points = "wins", 3
            elif scored == conceded:
                result, points = "draws", 1
            else:
                result, points = "losses", 0
            for prefix in ("", f"{side}_"):
                entry[f"{prefix}{result}"] += 1
                entry[f"{prefix}points"] += points
                entry[f"{prefix}goals_for"] += scored
                entry[f"{prefix}goals_against"] += conceded
            entry["games_played"] += 1


def apply_corrections(stats, corrections):
    for club_id, points, goals_for, goals_against, _reason in corrections:
        stats[club_id]["points"] += points
        stats[club_id]["goals_for"] += goals_for
        stats[club_id]["goals_against"] += goals_against


def rank_table(cursor, season_id, stats, league_code, year):
    # Its tables ignore head-to-head, so I rank them myself
    cursor.execute(
        """SELECT status, home_club_id, away_club_id, home_goals, away_goals
           FROM matches WHERE season_id = ?""",
        (season_id,),
    )
    columns = [column[0] for column in cursor.description]
    matches = [dict(zip(columns, row)) for row in cursor.fetchall()]

    for position, club_id in enumerate(rank(stats, matches, league_code, year), start=1):
        if stats[club_id]["position"] != position:
            print(f"  {club_id} moves from {stats[club_id]['position']} to {position}.")
        stats[club_id]["position"] = position


def find_champion_club_id(stats, season):
    # 1st in the table, or None until the end date has passed
    # (not playedGames, which leaves out AWARDED matches)
    if date.fromisoformat(season["endDate"]) >= date.today():
        return None

    return next(
        club_id for club_id, entry in stats.items() if entry["position"] == 1
    )


def save_club_stats(cursor, stats, season_id):
    saved = 0
    for club_id, entry in stats.items():
        ensure_club(cursor, entry["team"])

        cursor.execute(
            """INSERT OR REPLACE INTO club_season_stats
               (season_id, club_id, position, games_played, wins, draws, losses,
                points, goals_for, goals_against,
                home_points, home_wins, home_draws, home_losses,
                home_goals_for, home_goals_against,
                away_points, away_wins, away_draws, away_losses,
                away_goals_for, away_goals_against)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                season_id,
                club_id,
                entry.get("position"),
                entry.get("games_played"),
                entry.get("wins"),
                entry.get("draws"),
                entry.get("losses"),
                entry.get("points"),
                entry.get("goals_for"),
                entry.get("goals_against"),
                entry.get("home_points"),
                entry.get("home_wins"),
                entry.get("home_draws"),
                entry.get("home_losses"),
                entry.get("home_goals_for"),
                entry.get("home_goals_against"),
                entry.get("away_points"),
                entry.get("away_wins"),
                entry.get("away_draws"),
                entry.get("away_losses"),
                entry.get("away_goals_for"),
                entry.get("away_goals_against"),
            ),
        )
        saved += 1

    print(f"  Saved standings for {saved} clubs.")


def save_champion(cursor, season_id, champion_club_id):
    if champion_club_id is None:
        print("  No champion yet (season likely still in progress).")
        return

    cursor.execute(
        "UPDATE seasons SET champion_club_id = ? WHERE season_id = ?",
        (champion_club_id, season_id),
    )
    print(f"  champion_club_id set to {champion_club_id}.")


def main():
    api_key = load_api_key()

    connection = sqlite3.connect(DB_FILE)
    cursor = connection.cursor()

    jobs = [(year, league) for year in API_SEASONS for league in LEAGUES]

    for i, (year, league) in enumerate(jobs, start=1):
        print(f"\n[{i}/{len(jobs)}] {league['name']} ({league['code']}) {year}")

        season_id = get_season_id(cursor, league["id"], year)
        # "standings" has TOTAL, HOME and AWAY tables; "season" has the dates
        data = fetch(
            api_key,
            f"/competitions/{league['code']}/standings",
            {"season": year},
        )
        standings = data["standings"]

        club_stats = build_club_stats(standings)
        corrections = load_corrections(league["code"], year)
        add_awarded_matches(cursor, season_id, club_stats)
        apply_corrections(club_stats, corrections)
        rank_table(cursor, season_id, club_stats, league["code"], year)
        save_club_stats(cursor, club_stats, season_id)
        save_corrections(cursor, season_id, corrections)

        champion_club_id = find_champion_club_id(club_stats, data["season"])
        save_champion(cursor, season_id, champion_club_id)

        connection.commit()

        print(f"  season_id = {season_id}")

        if i < len(jobs):
            time.sleep(SECONDS_BETWEEN_REQUESTS)

    connection.close()

    print(
        f"\nDone. Fetched and saved standings for {len(LEAGUES)} leagues "
        f"x {len(API_SEASONS)} seasons."
    )


if __name__ == "__main__":
    main()
