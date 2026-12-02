"""
common/standings.py
Builds and ranks league tables from match results, with each league's
tie-breakers; used by 03 and 04.
"""

from collections import defaultdict

from common.leagues import HEAD_TO_HEAD_LEAGUES

# Goal difference, then head-to-head (down to away goals), from 2023/24
GOAL_DIFFERENCE_FIRST = {"FL1": 2023}


def empty_row():
    row = {"games_played": 0, "wins": 0, "draws": 0, "losses": 0,
           "points": 0, "goals_for": 0, "goals_against": 0}
    for side in ("home", "away"):
        for stat in ("points", "wins", "draws", "losses", "goals_for", "goals_against"):
            row[f"{side}_{stat}"] = 0
    return row


def build_table(matches, only_clubs=None):
    # Total and home/away table; only_clubs gives a head-to-head table
    table = defaultdict(empty_row)

    for match in matches:
        if match["status"] not in ("FINISHED", "AWARDED"):
            continue

        home, away = match["home_club_id"], match["away_club_id"]
        if only_clubs is not None and not (home in only_clubs and away in only_clubs):
            continue

        sides = (
            ("home", home, match["home_goals"], match["away_goals"]),
            ("away", away, match["away_goals"], match["home_goals"]),
        )
        for side, club_id, scored, conceded in sides:
            row = table[club_id]
            if scored > conceded:
                result, points = "wins", 3
            elif scored == conceded:
                result, points = "draws", 1
            else:
                result, points = "losses", 0

            for prefix in ("", f"{side}_"):
                row[f"{prefix}{result}"] += 1
                row[f"{prefix}points"] += points
                row[f"{prefix}goals_for"] += scored
                row[f"{prefix}goals_against"] += conceded
            row["games_played"] += 1

    return table


def rank(table, matches, league_code, start_year, per_game=False):
    # Club ids in table order. Points (or per game), then head-to-head where
    # it applies (once the tied clubs have all met twice), then GD, then goals
    goal_difference_first = start_year >= GOAL_DIFFERENCE_FIRST.get(
        league_code, float("inf")
    )
    use_head_to_head = (
        league_code in HEAD_TO_HEAD_LEAGUES or per_game or goal_difference_first
    )

    def goal_difference(row):
        return row["goals_for"] - row["goals_against"]

    def group_key(club_id):
        row = table[club_id]
        primary = row["points"] / row["games_played"] if per_game else row["points"]
        return (primary, goal_difference(row)) if goal_difference_first else (primary,)

    tied_groups = defaultdict(list)
    for club_id in table:
        tied_groups[group_key(club_id)].append(club_id)

    order = []
    for key in sorted(tied_groups, reverse=True):
        group = tied_groups[key]

        mini = None
        if use_head_to_head and len(group) > 1:
            mini = build_table(matches, only_clubs=set(group))
            all_played = all(
                mini[club_id]["games_played"] == 2 * (len(group) - 1)
                for club_id in group
            )
            if not all_played:
                mini = None

        def tie_break(club_id):
            row = table[club_id]
            overall = (-goal_difference(row), -row["goals_for"])
            if mini is None:
                return overall
            head_to_head = mini[club_id]
            keys = (-head_to_head["points"], -goal_difference(head_to_head))
            if goal_difference_first:
                keys += (-head_to_head["goals_for"], -head_to_head["away_goals_for"])
            return keys + overall

        order += sorted(group, key=tie_break)

    return order
