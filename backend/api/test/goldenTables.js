// Final tables from each season's English Wikipedia page, as
// pos,club,pld,w,d,l,gf,ga,pts. Seasons with a deduction, an awarded match,
// points per game or a head-to-head tie-break, where a table is easy to get wrong.
const GOLDEN_TABLES = [
  {
    // Juventus -10 points; Verona above Spezia after a play-off
    league: "SA",
    season: 2022,
    table: `
      1,Napoli,38,28,6,4,77,28,90
      2,Lazio,38,22,8,8,60,30,74
      3,Inter Milan,38,23,3,12,71,42,72
      4,Milan,38,20,10,8,64,43,70
      5,Atalanta,38,19,7,12,66,48,64
      6,Roma,38,18,9,11,50,38,63
      7,Juventus,38,22,6,10,56,33,62
      8,Fiorentina,38,15,11,12,53,43,56
      9,Bologna,38,14,12,12,53,49,54
      10,Torino,38,14,11,13,42,41,53
      11,Monza,38,14,10,14,48,52,52
      12,Udinese,38,11,13,14,47,48,46
      13,Sassuolo,38,12,9,17,47,61,45
      14,Empoli,38,10,13,15,37,49,43
      15,Salernitana,38,9,15,14,48,62,42
      16,Lecce,38,8,12,18,33,46,36
      17,Hellas Verona,38,7,10,21,31,59,31
      18,Spezia,38,6,13,19,31,62,31
      19,Cremonese,38,5,12,21,36,69,27
      20,Sampdoria,38,3,10,25,24,71,19`,
  },
  {
    // Stopped after 27-28 rounds and ranked by points per game
    league: "FL1",
    season: 2019,
    table: `
      1,Paris Saint-Germain,27,22,2,3,75,24,68
      2,Marseille,28,16,8,4,41,29,56
      3,Rennes,28,15,5,8,38,24,50
      4,Lille,28,15,4,9,35,27,49
      5,Nice,28,11,8,9,41,38,41
      6,Reims,28,10,11,7,26,21,41
      7,Lyon,28,11,7,10,42,27,40
      8,Montpellier,28,11,7,10,35,34,40
      9,Monaco,28,11,7,10,44,44,40
      10,Strasbourg,27,11,5,11,32,32,38
      11,Angers,28,11,6,11,28,33,39
      12,Bordeaux,28,9,10,9,40,34,37
      13,Nantes,28,11,4,13,28,31,37
      14,Brest,28,8,10,10,34,37,34
      15,Metz,28,8,10,10,27,35,34
      16,Dijon,28,7,9,12,27,37,30
      17,Saint-Étienne,28,8,6,14,29,45,30
      18,Nîmes,28,7,6,15,29,44,27
      19,Amiens,28,4,11,13,31,50,23
      20,Toulouse,28,3,4,21,22,58,13`,
  },
  {
    // Bastia v Lyon awarded 3-0 to Lyon, with no goals counted
    league: "FL1",
    season: 2016,
    table: `
      1,Monaco,38,30,5,3,107,31,95
      2,Paris Saint-Germain,38,27,6,5,83,27,87
      3,Nice,38,22,12,4,63,36,78
      4,Lyon,38,21,4,13,77,48,67
      5,Marseille,38,17,11,10,57,41,62
      6,Bordeaux,38,15,14,9,53,43,59
      7,Nantes,38,14,9,15,40,54,51
      8,Saint-Étienne,38,12,14,12,41,42,50
      9,Rennes,38,12,14,12,36,42,50
      10,Guingamp,38,14,8,16,46,53,50
      11,Lille,38,13,7,18,40,47,46
      12,Angers,38,13,7,18,40,49,46
      13,Toulouse,38,10,14,14,37,41,44
      14,Metz,38,11,10,17,39,72,43
      15,Montpellier,38,10,9,19,48,66,39
      16,Dijon,38,8,13,17,46,58,37
      17,Caen,38,10,7,21,36,65,37
      18,Lorient,38,10,6,22,44,70,36
      19,Nancy,38,9,8,21,29,52,35
      20,Bastia,38,8,10,20,29,54,34`,
  },
  {
    // Nice and Lyon each docked 1 point
    league: "FL1",
    season: 2021,
    table: `
      1,Paris Saint-Germain,38,26,8,4,90,36,86
      2,Marseille,38,21,8,9,63,38,71
      3,Monaco,38,20,9,9,65,40,69
      4,Rennes,38,20,6,12,82,40,66
      5,Nice,38,20,7,11,52,36,66
      6,Strasbourg,38,17,12,9,60,43,63
      7,Lens,38,17,11,10,62,48,62
      8,Lyon,38,17,11,10,66,51,61
      9,Nantes,38,15,10,13,55,48,55
      10,Lille,38,14,13,11,48,48,55
      11,Brest,38,13,9,16,49,57,48
      12,Reims,38,11,13,14,43,44,46
      13,Montpellier,38,12,7,19,49,61,43
      14,Angers,38,10,11,17,44,55,41
      15,Troyes,38,9,11,18,37,53,38
      16,Lorient,38,8,12,18,35,63,36
      17,Clermont,38,9,9,20,38,69,36
      18,Saint-Étienne,38,7,11,20,42,77,32
      19,Metz,38,6,13,19,35,69,31
      20,Bordeaux,38,6,13,19,52,91,31`,
  },
  {
    // Levante above Getafe on head-to-head despite a worse goal difference;
    // Almeria -3 points
    league: "PD",
    season: 2014,
    table: `
      1,Barcelona,38,30,4,4,110,21,94
      2,Real Madrid,38,30,2,6,118,38,92
      3,Atlético Madrid,38,23,9,6,67,29,78
      4,Valencia,38,22,11,5,70,32,77
      5,Sevilla,38,23,7,8,71,45,76
      6,Villarreal,38,16,12,10,48,37,60
      7,Athletic Bilbao,38,15,10,13,42,41,55
      8,Celta Vigo,38,13,12,13,47,44,51
      9,Málaga,38,14,8,16,42,48,50
      10,Espanyol,38,13,10,15,47,51,49
      11,Rayo Vallecano,38,15,4,19,46,68,49
      12,Real Sociedad,38,11,13,14,44,51,46
      13,Elche,38,11,8,19,35,62,41
      14,Levante,38,9,10,19,34,67,37
      15,Getafe,38,10,7,21,33,64,37
      16,Deportivo La Coruña,38,7,14,17,35,60,35
      17,Granada,38,7,14,17,29,64,35
      18,Eibar,38,9,8,21,34,55,35
      19,Almería,38,8,8,22,35,64,29
      20,Córdoba,38,3,11,24,22,68,20`,
  },
  {
    // Everton -8 and Nottingham Forest -4 points
    league: "PL",
    season: 2023,
    table: `
      1,Manchester City,38,28,7,3,96,34,91
      2,Arsenal,38,28,5,5,91,29,89
      3,Liverpool,38,24,10,4,86,41,82
      4,Aston Villa,38,20,8,10,76,61,68
      5,Tottenham Hotspur,38,20,6,12,74,61,66
      6,Chelsea,38,18,9,11,77,63,63
      7,Newcastle United,38,18,6,14,85,62,60
      8,Manchester United,38,18,6,14,57,58,60
      9,West Ham United,38,14,10,14,60,74,52
      10,Crystal Palace,38,13,10,15,57,58,49
      11,Brighton & Hove Albion,38,12,12,14,55,62,48
      12,Bournemouth,38,13,9,16,54,67,48
      13,Fulham,38,13,8,17,55,61,47
      14,Wolverhampton Wanderers,38,13,7,18,50,65,46
      15,Everton,38,13,9,16,40,51,40
      16,Brentford,38,10,9,19,56,65,39
      17,Nottingham Forest,38,9,9,20,49,67,32
      18,Luton Town,38,6,8,24,52,85,26
      19,Burnley,38,5,9,24,41,78,24
      20,Sheffield United,38,3,7,28,35,104,16`,
  },
  {
    // Montpellier docked 1 point
    league: "FL1",
    season: 2023,
    table: `
      1,Paris Saint-Germain,34,22,10,2,81,33,76
      2,Monaco,34,20,7,7,68,42,67
      3,Brest,34,17,10,7,53,34,61
      4,Lille,34,16,11,7,52,34,59
      5,Nice,34,15,10,9,40,29,55
      6,Lyon,34,16,5,13,49,55,53
      7,Lens,34,14,9,11,45,37,51
      8,Marseille,34,13,11,10,52,41,50
      9,Reims,34,13,8,13,42,47,47
      10,Rennes,34,12,10,12,53,46,46
      11,Toulouse,34,11,10,13,42,46,43
      12,Montpellier,34,10,12,12,43,48,41
      13,Strasbourg,34,10,9,15,38,50,39
      14,Nantes,34,9,6,19,30,55,33
      15,Le Havre,34,7,11,16,34,45,32
      16,Metz,34,8,5,21,35,58,29
      17,Lorient,34,7,8,19,43,66,29
      18,Clermont,34,5,10,19,26,60,25`,
  },
  {
    // Union Berlin v Bochum awarded 0-2; Kiel above Bochum on goal difference
    league: "BL1",
    season: 2024,
    table: `
      1,Bayern Munich,34,25,7,2,99,32,82
      2,Bayer Leverkusen,34,19,12,3,72,43,69
      3,Eintracht Frankfurt,34,17,9,8,68,46,60
      4,Borussia Dortmund,34,17,6,11,71,51,57
      5,SC Freiburg,34,16,7,11,49,53,55
      6,Mainz 05,34,14,10,10,55,43,52
      7,RB Leipzig,34,13,12,9,53,48,51
      8,Werder Bremen,34,14,9,11,54,57,51
      9,VfB Stuttgart,34,14,8,12,64,53,50
      10,Borussia Mönchengladbach,34,13,6,15,55,57,45
      11,VfL Wolfsburg,34,11,10,13,56,54,43
      12,FC Augsburg,34,11,10,13,35,51,43
      13,Union Berlin,34,10,10,14,35,51,40
      14,FC St. Pauli,34,8,8,18,28,41,32
      15,TSG Hoffenheim,34,7,11,16,46,68,32
      16,1. FC Heidenheim,34,8,5,21,37,64,29
      17,Holstein Kiel,34,6,7,21,49,80,25
      18,VfL Bochum,34,6,7,21,33,67,25`,
  },
  {
    // Montpellier v Saint-Étienne awarded 0-2
    league: "FL1",
    season: 2024,
    table: `
      1,Paris Saint-Germain,34,26,6,2,92,35,84
      2,Marseille,34,20,5,9,74,47,65
      3,Monaco,34,18,7,9,63,41,61
      4,Nice,34,17,9,8,66,41,60
      5,Lille,34,17,9,8,52,36,60
      6,Lyon,34,17,6,11,65,46,57
      7,Strasbourg,34,16,9,9,56,44,57
      8,Lens,34,15,7,12,42,39,52
      9,Brest,34,15,5,14,52,59,50
      10,Toulouse,34,11,9,14,44,43,42
      11,Auxerre,34,11,9,14,48,51,42
      12,Rennes,34,13,2,19,51,50,41
      13,Nantes,34,8,12,14,39,52,36
      14,Angers,34,10,6,18,32,53,36
      15,Le Havre,34,10,4,20,40,71,34
      16,Reims,34,8,9,17,33,47,33
      17,Saint-Étienne,34,8,6,20,39,77,30
      18,Montpellier,34,4,4,26,23,79,16`,
  },
  {
    // Nantes v Toulouse awarded 0-0; Toulouse above Lorient on goal difference
    league: "FL1",
    season: 2025,
    table: `
      1,Paris Saint-Germain,34,24,4,6,74,29,76
      2,Lens,34,22,4,8,66,35,70
      3,Lille,34,18,7,9,52,37,61
      4,Lyon,34,18,6,10,53,40,60
      5,Marseille,34,18,5,11,63,45,59
      6,Rennes,34,17,8,9,59,50,59
      7,Monaco,34,16,6,12,60,54,54
      8,Strasbourg,34,15,8,11,58,47,53
      9,Toulouse,34,12,9,13,47,46,45
      10,Lorient,34,11,12,11,48,51,45
      11,Paris FC,34,11,11,12,47,50,44
      12,Brest,34,10,9,15,43,55,39
      13,Angers,34,9,9,16,29,48,36
      14,Le Havre,34,7,14,13,32,44,35
      15,Auxerre,34,8,10,16,34,44,34
      16,Nice,34,7,11,16,37,60,32
      17,Nantes,34,5,9,20,29,52,24
      18,Metz,34,3,8,23,32,76,17`,
  },
  {
    // Osasuna, Mallorca and Levante level on 42 points, ranked on head-to-head (Mallorca relegated)
    league: "PD",
    season: 2025,
    table: `
      1,Barcelona,38,31,1,6,95,36,94
      2,Real Madrid,38,27,5,6,77,35,86
      3,Villarreal,38,22,6,10,72,46,72
      4,Atlético Madrid,38,21,6,11,62,44,69
      5,Real Betis,38,15,15,8,59,48,60
      6,Celta Vigo,38,14,12,12,53,48,54
      7,Getafe,38,15,6,17,32,38,51
      8,Rayo Vallecano,38,12,14,12,41,44,50
      9,Valencia,38,13,10,15,46,55,49
      10,Real Sociedad,38,11,13,14,59,61,46
      11,Espanyol,38,12,10,16,43,55,46
      12,Athletic Bilbao,38,13,6,19,43,58,45
      13,Sevilla,38,12,7,19,46,60,43
      14,Alavés,38,11,10,17,44,56,43
      15,Elche,38,10,13,15,49,57,43
      16,Levante,38,11,9,18,47,61,42
      17,Osasuna,38,11,9,18,44,50,42
      18,Mallorca,38,11,9,18,47,57,42
      19,Girona,38,9,14,15,39,55,41
      20,Oviedo,38,6,11,21,26,60,29`,
  },
];

module.exports = { GOLDEN_TABLES };
