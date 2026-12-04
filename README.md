<h1>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="frontend/src/assets/logo.svg"
    />
    <img src=".github/logo-light.svg" alt="FootySeasons" width="240" />
  </picture>
</h1>

FootySeasons is a football stats web app for the Premier League, La Liga, Serie A,
Bundesliga and Ligue 1, covering every season from 2014/15 to 2025/26. Pick a
league and a season and see how it played out: the table, every result, every
player's stats, the award winners and the final day.

**Live:** [footyseasons.vercel.app](https://footyseasons.vercel.app)

> Still in development. The Overview, Standings, Matches, Player Stats, Clubs
> and About pages are done.

## Why

Most football apps are built around the current season. Going back to look at
an old one usually means digging through Wikipedia tables. I wanted something
that makes any season from the last decade as easy to look at as this one, with
the same clean dashboard feel as the apps I use every week.

## Features

- **Overview:** The champion, headline stats, a title race chart, season
  awards, top scorers and the final day's results.
- **Standings:** Overall, home and away tables with form, European and
  relegation places, and points deductions explained.
- **Matches:** Every result by matchweek, with a summary of each round and the
  match of the season.
- **Player stats:** Season leaders and a sortable, filterable table of every
  player's attacking, defending and goalkeeping stats.
- **Clubs:** A page for each club with its position after every round, results,
  history, trophies, top players, most-used XI and squad.
- **Shareable and responsive:** The league, season and club live in the URL,
  and every page works from phones up to wide screens.

## Tech Stack

- **React 19 + TypeScript:** Frontend, built with Vite and React Compiler
- **SCSS:** Styling, with BEM class names
- **React Router:** Routing, with the league and season in the URL
- **TanStack Query:** Loading and caching API data
- **Node.js + Express:** Read-only JSON API
- **SQLite (better-sqlite3):** Database
- **Python:** Data pipeline
- **Vitest:** Tests of the frontend's logic

## Architecture

```
football-data.org ─┐
Understat ─────────┤
FotMob ────────────┼──► Python pipeline ──► SQLite ──► Express API ──► React
Transfermarkt ─────┤
footylogos.com ────┘
```

The 13 Python scripts in `backend/` build the database from these sources.

| Source                                                                       | Used for                                                                      |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [football-data.org](https://www.football-data.org/)                          | Clubs, matches and tables from 2023/24 onwards                                |
| [Understat](https://understat.com/)                                          | Older match results and all player stats                                      |
| [FotMob](https://www.fotmob.com/)                                            | Player and manager photos, player names, defending and goalkeeping stats      |
| [transfermarkt-datasets](https://github.com/dcaribou/transfermarkt-datasets) | Player birth dates and positions, lineups, shirt numbers, values and managers |
| [footylogos.com](https://footylogos.com/)                                    | Club crests                                                                   |

### Data challenges

- **League tables from results:** Seasons before 2023/24 have results but no
  tables, so the pipeline ranks all 60 tables itself, with each league's
  tie-breakers (head-to-head in La Liga and Serie A), points deductions,
  awarded matches and Ligue 1's COVID-shortened 2019/20. Every table matches
  its final table on Wikipedia.
- **Matching players across sources:** Each source has its own IDs and
  spellings, so players are matched by name, league, season and club, giving
  photos for over 95% of 9,500 players.
- **The most-used XI:** The API picks each club's most common formation, then
  the player who started most in each position.

## API

Runs on `http://localhost:3001` locally and at
[footyseasons.vercel.app/api](https://footyseasons.vercel.app/api/leagues) in
production. Most routes take an optional `?season=` with the season's start
year (`2024` = 2024/25) and default to the latest season.

<details>
<summary>Endpoints</summary>

| Method | Endpoint                          | Description                                                        |
| ------ | --------------------------------- | ------------------------------------------------------------------ |
| GET    | `/api/leagues`                    | Gets the leagues and their seasons.                                |
| GET    | `/api/leagues/:code/standings`    | Gets the table, with home and away records.                        |
| GET    | `/api/leagues/:code/matches`      | Gets every match in the season.                                    |
| GET    | `/api/leagues/:code/players`      | Gets player stats, sortable by goals, xG and more.                 |
| GET    | `/api/leagues/:code/awards`       | Gets the season's award winners.                                   |
| GET    | `/api/leagues/:code/club-seasons` | Gets every club's seasons in the league (no `?season=`).           |
| GET    | `/api/clubs/:id`                  | Gets a club and its stats for the season.                          |
| GET    | `/api/clubs/:id/matches`          | Gets a club's matches (every season without `?season=`).           |
| GET    | `/api/clubs/:id/seasons`          | Gets a club's final record in every season (no `?season=`).        |
| GET    | `/api/clubs/:id/honours`          | Gets a club's trophies, counted up to the season.                  |
| GET    | `/api/clubs/:id/lineup`           | Gets a club's most-used XI and its managers.                       |
| GET    | `/api/clubs/:id/squad`            | Gets each player's shirt number, positions, age, height and value. |

League codes: `PL` (Premier League), `PD` (La Liga), `SA` (Serie A), `BL1`
(Bundesliga), `FL1` (Ligue 1).

</details>

## Getting Started

You'll need Node.js. The database is committed, so you can run the app straight
away.

```bash
git clone https://github.com/ade-olu/footyseasons.git
cd footyseasons

# API
cd backend/api
npm install
node server.js
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Tests

Run `npm test` in `backend/api` (final tables checked against Wikipedia, plus
API routes) or in `frontend` (the frontend's logic, with Vitest).

### Rebuilding the database

Needs Python 3 and a free [football-data.org](https://www.football-data.org/)
API key in `backend/api_key.txt`. Stop the API, run
`pip install -r requirements.txt` in `backend/`, then run the scripts in number
order, from `01_create_database.py` to `13_fetch_manager_photos.py`. A full
rebuild takes a few hours, since the scripts wait between requests.

## Project Structure

The frontend is organised by feature: each feature folder holds one part of
the app, pages combine features, and features only import shared code, never
each other.

<details>
<summary>Folders</summary>

```
backend/
  01_ … 13_*.py       # data pipeline, run in number order
  football.db         # the database
  api/                # Express API
frontend/src/
  pages/              # one folder per page, built from features
  features/           # standings, matches, players, awards, season, clubs
  components/         # shared layout and UI components
  hooks/, utils/, api/, data/, styles/
```

</details>

## Credits

Made by [Tobi](https://adeolu.dev). A personal, non-commercial project. Data
from the sources above, season awards, trophies, points deductions and European
places from Wikipedia, and flags from flag-icons. Club names and crests belong
to their clubs.
