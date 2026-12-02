"""
common/corrections.py
Points deductions and goal adjustments from the hand-kept
table_corrections.csv, applied to the tables by 03 and 04.
"""

import csv

from common.db import season_label

CORRECTIONS_FILE = "table_corrections.csv"


def load_corrections(league_code, start_year):
    # [(club_id, points, goals_for, goals_against, reason)] for one season
    with open(CORRECTIONS_FILE, encoding="utf-8", newline="") as file:
        return [
            (
                int(row["club_id"]),
                int(row["points"]),
                int(row["goals_for"]),
                int(row["goals_against"]),
                row["reason"],
            )
            for row in csv.DictReader(file)
            if row["league"] == league_code
            and row["season"] == season_label(start_year)
        ]


def save_corrections(cursor, season_id, corrections):
    cursor.execute("DELETE FROM table_corrections WHERE season_id = ?", (season_id,))
    cursor.executemany(
        """INSERT INTO table_corrections
           (season_id, club_id, points, goals_for, goals_against, reason)
           VALUES (?, ?, ?, ?, ?, ?)""",
        [(season_id, *correction) for correction in corrections],
    )
