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
];

module.exports = { GOLDEN_TABLES };
