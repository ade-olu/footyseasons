import {
  formatDecimal,
  formatSigned,
  formatWhole,
  oneDecimal,
  playerPosition,
  sharedRanks,
  sortPlayers,
} from "@/features/players/utils/playerStats";
import type { Player } from "@/types/api";

// Players per card: the leader and four runners-up
const LEADERS_SHOWN = 5;

// "0.70"
function formatTwoDecimals(value: number) {
  return value.toFixed(2);
}

function isGoalkeeper(player: Player) {
  return playerPosition(player)?.code === "GK";
}

// Players with at least this many minutes count for the rate stats
type StatContext = { minMinutes: number };

// One card: its stat (rounded as shown, so ties match the screen; null leaves the
// player out), tie-breakers and format. Lowest first when ascending
type LeaderStat = {
  title: string;
  description: string;
  value: (player: Player, context: StatContext) => number | null;
  tieBreakers: ((player: Player) => number)[];
  format: (value: number) => string;
  ascending?: boolean;
};

export type LeaderGroup = "attack" | "defence" | "goalkeeping";

export const LEADER_GROUPS: { value: LeaderGroup; label: string }[] = [
  { value: "attack", label: "Attack" },
  { value: "defence", label: "Defence" },
  { value: "goalkeeping", label: "Goalkeeping" },
];

// Six cards per group; defence and goalkeeping start in 2016/17
export const LEADER_STATS: Record<LeaderGroup, LeaderStat[]> = {
  attack: [
    {
      title: "Goals",
      description: "Most league goals",
      value: (player) => player.goals,
      tieBreakers: [(player) => player.xG],
      format: formatWhole,
    },
    {
      title: "Assists",
      description: "Most league assists",
      value: (player) => player.assists,
      tieBreakers: [(player) => player.xA],
      format: formatWhole,
    },
    {
      title: "Expected Goals (xG)",
      description: "How good the chances a player shot from were",
      value: (player) => oneDecimal(player.xG),
      tieBreakers: [(player) => player.goals],
      format: formatDecimal,
    },
    {
      title: "Expected Assists (xA)",
      description: "How good the chances a player set up were",
      value: (player) => oneDecimal(player.xA),
      tieBreakers: [(player) => player.assists],
      format: formatDecimal,
    },
    {
      title: "Chances Created",
      description: "Passes that led to a shot",
      value: (player) => player.keyPasses,
      tieBreakers: [(player) => player.assists],
      format: formatWhole,
    },
    {
      title: "Finishing",
      description: "Goals scored above expected goals",
      value: (player) => oneDecimal(player.goals - player.xG),
      tieBreakers: [(player) => player.goals],
      format: formatSigned,
    },
  ],
  defence: [
    {
      title: "Defensive Actions",
      description: "Tackles, blocks, clearances and more, added up",
      value: (player) => player.defensiveActions,
      tieBreakers: [(player) => player.tackles ?? 0],
      format: formatWhole,
    },
    {
      title: "Tackles",
      description: "Tackles made to win the ball",
      value: (player) => player.tackles,
      tieBreakers: [(player) => player.interceptions ?? 0],
      format: formatWhole,
    },
    {
      title: "Interceptions",
      description: "Opponents' passes cut out",
      value: (player) => player.interceptions,
      tieBreakers: [(player) => player.tackles ?? 0],
      format: formatWhole,
    },
    {
      title: "Clearances",
      description: "Balls cleared away from danger",
      value: (player) => player.clearances,
      tieBreakers: [(player) => player.blocks ?? 0],
      format: formatWhole,
    },
    {
      title: "Blocks",
      description: "Opponents' shots blocked",
      value: (player) => player.blocks,
      tieBreakers: [(player) => player.clearances ?? 0],
      format: formatWhole,
    },
    {
      title: "Recoveries",
      description: "Loose balls won back by outfield players",
      value: (player) => (isGoalkeeper(player) ? null : player.recoveries),
      tieBreakers: [(player) => player.tackles ?? 0],
      format: formatWhole,
    },
  ],
  goalkeeping: [
    {
      title: "Clean Sheets",
      description: "League games without conceding",
      value: (player) => player.cleanSheets,
      tieBreakers: [(player) => -(player.goalsConceded ?? 0)],
      format: formatWhole,
    },
    {
      title: "Saves",
      description: "Shots on target stopped",
      value: (player) => player.saves,
      tieBreakers: [(player) => player.savePercentage ?? 0],
      format: formatWhole,
    },
    {
      title: "Goals Prevented",
      description: "Goals kept out beyond the shots' xGOT",
      value: (player) =>
        player.goalsPrevented === null
          ? null
          : oneDecimal(player.goalsPrevented),
      tieBreakers: [(player) => player.saves ?? 0],
      format: formatSigned,
    },
    {
      title: "Save %",
      description: "Shots on target saved, min. half the season",
      value: (player, { minMinutes }) =>
        player.savePercentage === null || player.minutes < minMinutes
          ? null
          : oneDecimal(player.savePercentage),
      tieBreakers: [(player) => player.saves ?? 0],
      format: (value) => `${formatDecimal(value)}%`,
    },
    {
      title: "Goals Conceded per 90",
      description: "Fewest conceded, min. half the season",
      value: (player, { minMinutes }) =>
        player.goalsConceded === null || player.minutes < minMinutes
          ? null
          : Math.round((player.goalsConceded / player.minutes) * 9000) / 100,
      tieBreakers: [(player) => player.minutes],
      format: formatTwoDecimals,
      ascending: true,
    },
    {
      title: "Recoveries",
      description: "Loose balls collected by goalkeepers",
      value: (player) => (isGoalkeeper(player) ? player.recoveries : null),
      tieBreakers: [(player) => player.saves ?? 0],
      format: formatWhole,
    },
  ],
};

// The top players for one stat, ranked as shown
export function getLeaders(players: Player[], stat: LeaderStat) {
  // Half the season: half the most minutes anyone played
  const context = {
    minMinutes: Math.max(0, ...players.map((player) => player.minutes)) / 2,
  };
  const values = new Map(
    players.map((player) => [player, stat.value(player, context)]),
  );
  const shown = (player: Player) => values.get(player) as number;
  const rankBy = (player: Player) =>
    stat.ascending ? -shown(player) : shown(player);

  const top = sortPlayers(
    players.filter((player) => values.get(player) !== null),
    rankBy,
    ...stat.tieBreakers,
  ).slice(0, LEADERS_SHOWN);
  const ranks = sharedRanks(top, rankBy);
  return top.map((player, index) => ({
    player,
    rank: ranks[index],
    value: stat.format(shown(player)),
  }));
}
