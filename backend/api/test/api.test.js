const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");
const { GOLDEN_TABLES } = require("./goldenTables");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

async function get(path) {
  const response = await fetch(baseUrl + path);
  return { status: response.status, body: await response.json() };
}

// Lowercase without accents, so "Atlético" matches "Atletico"
function plain(text) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

// Wikipedia and the database name clubs differently, so a club matches when
// one of the expected name's longer words is in one of its names
function isSameClub(expectedName, club) {
  const names = plain(`${club.name} ${club.shortName} ${club.displayName}`);
  return plain(expectedName)
    .split(/[\s-]+/)
    .some((word) => word.length >= 4 && names.includes(word));
}

for (const { league, season, table } of GOLDEN_TABLES) {
  test(`${league} ${season} final table matches Wikipedia`, async () => {
    const { status, body } = await get(
      `/leagues/${league}/standings?season=${season}`,
    );
    assert.equal(status, 200);

    const rows = table.trim().split("\n");
    assert.equal(body.standings.length, rows.length);

    rows.forEach((row, index) => {
      const [position, name, ...numbers] = row.trim().split(",");
      const [played, wins, draws, losses, goalsFor, goalsAgainst, points] =
        numbers.map(Number);
      const club = body.standings[index];

      assert.ok(
        isSameClub(name, club),
        `${position}: expected ${name}, got ${club.name}`,
      );
      assert.deepEqual(
        {
          position: club.position,
          played: club.gamesPlayed,
          wins: club.wins,
          draws: club.draws,
          losses: club.losses,
          goalsFor: club.goalsFor,
          goalsAgainst: club.goalsAgainst,
          points: club.points,
        },
        {
          position: Number(position),
          played,
          wins,
          draws,
          losses,
          goalsFor,
          goalsAgainst,
          points,
        },
        `${position}: ${name}`,
      );
    });
  });
}

test("leagues lists the 5 leagues with 12 seasons each", async () => {
  const { status, body } = await get("/leagues");
  assert.equal(status, 200);
  assert.deepEqual(body.map((league) => league.code).sort(), [
    "BL1",
    "FL1",
    "PD",
    "PL",
    "SA",
  ]);
  for (const league of body) assert.equal(league.seasons.length, 12);
});

test("standings list the season's points deductions", async () => {
  const { body } = await get("/leagues/PL/standings?season=2023");
  const everton = body.standings.find((club) => club.name.includes("Everton"));
  assert.deepEqual(
    body.corrections.find(({ clubId }) => clubId === everton.clubId),
    { clubId: everton.clubId, points: -8, goalsFor: 0, goalsAgainst: 0 },
  );
});

test("an unknown league is a 404", async () => {
  const { status } = await get("/leagues/XYZ/standings");
  assert.equal(status, 404);
});

test("a malformed season is a 400", async () => {
  const { status } = await get("/leagues/PL/standings?season=2025-26");
  assert.equal(status, 400);
});
