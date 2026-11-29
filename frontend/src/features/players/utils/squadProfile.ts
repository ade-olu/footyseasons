import { getCountry } from "@/features/players/data/countries";
import type { Player, SquadPlayer } from "@/types/api"; // Types for API responses

// One row of the squad's Profile table: the player and their profile (missing
// without a Transfermarkt link)
export type SquadProfileRow = {
  player: Player;
  profile: SquadPlayer | undefined;
};

// Profile columns the table can be sorted by
export type ProfileSort =
  | "shirtNumber"
  | "position"
  | "country"
  | "age"
  | "heightCm"
  | "marketValue";

// Positions from the goal outwards, left to right
const POSITION_ORDER = [
  "GK",
  "SW",
  "LB",
  "CB",
  "RB",
  "DM",
  "CM",
  "LM",
  "RM",
  "AM",
  "LW",
  "RW",
  "SS",
  "CF",
];

// Each sortable column: its name and the value to sort by, lowest first, or
// highest first when descending; null goes last
export const PROFILE_COLUMNS: Record<
  ProfileSort,
  {
    name: string;
    value: (profile: SquadPlayer) => number | string | null;
    descending?: boolean;
  }
> = {
  shirtNumber: {
    name: "Shirt number",
    value: (profile) => profile.shirtNumber,
  },
  position: {
    name: "Position",
    value: (profile) => {
      const index = POSITION_ORDER.indexOf(profile.positions[0] ?? "");
      return index === -1 ? null : index;
    },
  },
  country: {
    name: "Country",
    value: (profile) =>
      profile.country === null ? null : getCountry(profile.country).name,
  },
  age: { name: "Age", value: (profile) => profile.age, descending: true },
  heightCm: {
    name: "Height",
    value: (profile) => profile.heightCm,
    descending: true,
  },
  marketValue: {
    name: "Value",
    value: (profile) => profile.marketValue,
    descending: true,
  },
};

// Compares two values of a column; null last whichever way it sorts
function compareValues(
  a: number | string | null,
  b: number | string | null,
  descending = false,
) {
  if (a === null || b === null) {
    return (a === null ? 1 : 0) - (b === null ? 1 : 0);
  }
  const order =
    typeof a === "string" ? a.localeCompare(b as string) : a - (b as number);
  return descending ? -order : order;
}

// Sorted by the column (reversed: the other way round), then by position, most
// starts and name
export function sortProfileRows(
  rows: SquadProfileRow[],
  sort: ProfileSort,
  reversed = false,
) {
  const value = (row: SquadProfileRow, key: ProfileSort) =>
    row.profile ? PROFILE_COLUMNS[key].value(row.profile) : null;

  return [...rows].sort(
    (a, b) =>
      compareValues(
        value(a, sort),
        value(b, sort),
        Boolean(PROFILE_COLUMNS[sort].descending) !== reversed,
      ) ||
      compareValues(value(a, "position"), value(b, "position")) ||
      (b.profile?.starts ?? 0) - (a.profile?.starts ?? 0) ||
      a.player.playerName.localeCompare(b.player.playerName),
  );
}
