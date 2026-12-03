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

- **Season overview:** Headline stats, the champion, top 5 of the table, an
  interactive title race chart of the top 3's points after every matchweek,
  top scorers and assist providers, and the final day's results.
- **Full league table:** Overall, home and away views, last-5 form, European
  and relegation places for every season, and points deductions marked and
  explained under the table.
- **Every result:** Each matchweek's results by day, a summary of the round,
  the season's home win, draw and away win split, and the match of the season.
- **Player stats:** The top goal contributors, season leaders in attack,
  defence and goalkeeping, and every player in a sortable table of general,
  defending or goalkeeping stats you can search and filter by position and club.
- **Season awards:** Player, manager, goalkeeper and young player of the
  season, with each winner's stats.
- **Clubs:** Every club in the season, A to Z, with its finish, points and
  last 5 results, and a page for each club:
  - **Overview:** A season summary, best win streak, clean sheets, biggest win
    and defeat, an interactive chart of its league position after every
    round, the table around it, and its home and away split.
  - **Matches:** Every result, filterable by home or away.
  - **History:** Its league finish in every season from 2014/15 to 2025/26,
    as a chart or a table, and its all-time trophies, counted up to the season
    you're viewing.
  - **Squad:** Its top players in attack (goals, assists, chances created)
    and defence (tackles, interceptions, clearances), its most-used XI on a
    pitch, with the season's managers, and every player's stats or profile
    (shirt number, positions, country, age, height and value).
- **Shareable URLs:** The league and season live in the URL
  (`/serie-a/standings?season=2016-2017`), and each club has its own address
  (`/premier-league/clubs/57/arsenal?season=2025-2026`), so any page can be
  linked to.
- **Responsive:** Works from phones up to wide desktop screens, with
  swipeable award and leader cards, table headers that stay in view, and tabs
  for each part of a club's page.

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

### Getting the league tables right

football-data.org's free plan only goes back to 2023/24, and Understat only has
match results for older seasons, not tables. So the pipeline works out all 45
tables from 2014/15 to 2022/23 itself, from the results.

Points and goal difference aren't enough on their own. Each league breaks ties
differently (La Liga and Serie A use head-to-head first, and Ligue 1 after goal
difference since 2023/24), some clubs had points deducted (Juventus lost 10 in
2022/23, Everton 8 in 2023/24), some matches were awarded instead of played,
and Ligue 1 2019/20 was stopped for COVID and decided on points per game.

football-data.org's own tables turned out to have the same gaps: they leave out
deductions and awarded matches and ignore head-to-head, so Everton was 12th
instead of 15th in 2023/24, and the wrong club was relegated from La Liga in
2025/26. The pipeline now ranks those seasons itself too, with the deductions
in a hand-kept list. All 60 tables match their final tables on Wikipedia.

### Matching players across sources

Each source has its own player IDs and spellings, so photos, names, birth dates
and positions are matched to Understat's players by name within each league and
season, then by club, then by searching each site. That gets photos for over 95%
of the 9,500 players, including everyone shown on the Overview page.

Positions come from Transfermarkt rather than Understat, because Understat lists
every position a player covered in a season in alphabetical order, which would
put a winger like Bryan Mbeumo ("D F M") among the defenders.

### Picking the most-used XI

Transfermarkt's lineups give the formation and positions of every league start.
The pipeline keeps them as counts per club and season, and the API picks the
XI: the club's most common formation, its most common set of 11 positions, then
for each position the player who started there most, with no player picked
twice. Arsenal's 2025/26 XI comes out as the 4-3-3 that won the league, with Eze
ahead of Ødegaard (17 starts to 15).

## API

Runs on `http://localhost:3001` locally and at
[footyseasons.vercel.app/api](https://footyseasons.vercel.app/api/leagues) in
production. Most routes take an optional `?season=` with the season's start
year (`2024` = 2024/25) and default to the latest season; a club's `matches`
and `honours` cover every season without it.

| Method | Endpoint                          | Description                                                       |
| ------ | --------------------------------- | ----------------------------------------------------------------- |
| GET    | `/api/leagues`                    | Gets the leagues and their seasons.                               |
| GET    | `/api/leagues/:code/standings`    | Gets the table, with home and away records.                       |
| GET    | `/api/leagues/:code/matches`      | Gets every match in the season.                                   |
| GET    | `/api/leagues/:code/players`      | Gets player stats, sortable by goals, xG and more.                |
| GET    | `/api/leagues/:code/awards`       | Gets the season's award winners.                                  |
| GET    | `/api/leagues/:code/club-seasons` | Gets every club's seasons in the league (no `?season=`).          |
| GET    | `/api/clubs/:id`                  | Gets a club and its stats for the season.                         |
| GET    | `/api/clubs/:id/matches`          | Gets a club's matches.                                            |
| GET    | `/api/clubs/:id/seasons`          | Gets a club's final record in every season (no `?season=`).       |
| GET    | `/api/clubs/:id/honours`          | Gets a club's trophies, counted up to the season.                 |
| GET    | `/api/clubs/:id/lineup`           | Gets a club's most-used XI and its managers.                      |
| GET    | `/api/clubs/:id/squad`            | Gets each player's shirt number, positions, age, height and value. |

League codes: `PL` (Premier League), `PD` (La Liga), `SA` (Serie A), `BL1` (Bundesliga), `FL1`
(Ligue 1).

## Getting Started

### Prerequisites

- Node.js
- Python 3 (only to rebuild the database)

### Run

The database is committed, so you can run the app straight away.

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

```bash
cd backend/api
npm test
```

Checks 11 of the trickiest final tables against Wikipedia, plus a few API
responses.

```bash
cd frontend
npm test
```

Runs the frontend's logic tests with Vitest: home and away tables, form,
positions by round, player rankings, season URLs and every season's European
and relegation places.

### Rebuilding the database

You'll need a free [football-data.org](https://www.football-data.org/) API key
in `backend/api_key.txt`. Stop the API first (it keeps the database open), then
run the scripts in order from `backend/`:

```bash
cd backend
pip install -r requirements.txt
python 01_create_database.py   # deletes and recreates football.db
python 02_fetch_matches.py
# ...
python 10_fetch_fotmob_stats.py
python 11_load_honours.py      # trophies from honours.csv, no requests
python 12_load_lineups.py      # lineups and managers, no requests once cached
python 13_fetch_manager_photos.py
```

A full rebuild takes a few hours, since the scripts wait between requests to
stay within rate limits.

## Project Structure

```
backend/
  01_ … 13_*.py       # data pipeline, run in number order
  common/             # helpers shared by the pipeline scripts
  schema.sql          # database tables
  awards.csv          # season awards, compiled by hand
  honours.csv         # every club's trophies, built from Wikipedia's lists
  table_corrections.csv  # points deductions and goal adjustments, from Wikipedia
  football.db         # the database
  api/
    server.js         # Express app
    routes/           # league and club routes
frontend/
  public/crests/      # club crests (SVG)
  src/
    pages/            # one folder per page, built from features
    features/         # standings, matches, players, awards, season, clubs
    components/       # shared layout and ui components, including the chart pieces
    hooks/            # shared hooks (URL selection, chart scrubbing, row shuffles)
    api/              # API calls and caching
    data/             # leagues, short club names, table places
    assets/           # the app logo, league and cup logos, fonts
    utils/            # shared helpers (form, matches, seasons, positions by round)
    styles/           # foundations: colours, type, effects, radii, breakpoints
    test/             # shared test data
```

The frontend is organised by feature. Each feature folder holds the
components, data and helpers for one part of the app, pages combine features,
and features only import shared code, never each other.

## Credits

Made by [Tobi](https://adeolu.dev). A personal, non-commercial project. Data
from the sources above, season awards, trophies, points deductions and European
places from Wikipedia, and flags from flag-icons. Club names and crests belong
to their clubs.
