import Skeleton from "@/components/ui/Skeleton/Skeleton";
import { useRowShuffle } from "@/hooks/useRowShuffle";
import PlayerInfo, {
  PlayerInfoSkeleton,
} from "@/features/players/components/PlayerInfo/PlayerInfo";
import SortHeader from "@/features/players/components/SortHeader/SortHeader";
import {
  columnClass,
  type PlayerColumn,
  type PlayerColumnDefinition,
} from "@/features/players/utils/playerColumns";
import { playerPosition } from "@/features/players/utils/playerStats";
import type { Player } from "@/types/api"; // Types for API responses
import "./PlayersTable.scss";

// One row: the player and their rank in the sorted list (null when the sorted
// stat isn't recorded)
export type PlayersTableRow = {
  player: Player;
  rank: number | null;
};

// Props for the PlayersTable component: the rows to show, the stat columns, the
// sorted one and whether it's reversed (lowest first), a handler for sorting by
// a column, the columns shown on phones and whether to show each player's club
type PlayersTableProps = {
  rows: PlayersTableRow[];
  columns: PlayerColumnDefinition[];
  sort: PlayerColumn;
  reversed: boolean;
  onSort: (column: PlayerColumn) => void;
  phoneColumns: PlayerColumn[];
  showClub?: boolean;
  isLoading?: boolean; // 10 skeleton rows instead of players
};

// Player name skeleton widths, varied like real names
const NAME_WIDTHS = ["8em", "6em", "9em", "7em", "10em"];

// The player's value as shown, "–" when not recorded
function formatValue(column: PlayerColumnDefinition, player: Player) {
  const value = column.value(player);
  return value === null ? "–" : column.format(value);
}

// Player stats table: rank, player, position and stat columns, sorted by one of them
export default function PlayersTable({
  rows,
  columns,
  sort,
  reversed,
  onSort,
  phoneColumns,
  showClub = true,
  isLoading = false,
}: PlayersTableProps) {
  const rowRef = useRowShuffle<number>(`${sort}-${reversed}`);

  return (
    <div className="players-table">
      <table className="players-table__table">
        {/* Fixed column widths so every row lines up */}
        <colgroup>
          <col className="players-table__col-rank" />
          <col />
          <col className="players-table__col-stat players-table__cell--hide-wide players-table__cell--off-phone" />
          {columns.map((column) => (
            <col
              key={column.key}
              className={`players-table__col-stat players-table__col-${column.key}${columnClass(column, sort, phoneColumns)}`}
            />
          ))}
          <col className="players-table__col-end" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="players-table__rank">
              #
            </th>
            <th scope="col" className="players-table__player">
              Player
            </th>
            <th
              scope="col"
              className="players-table__stat players-table__cell--hide-wide players-table__cell--off-phone"
            >
              <abbr title="Position">Pos</abbr>
            </th>
            {columns.map((column) => (
              <SortHeader
                key={column.key}
                name={column.name}
                isSorted={column.key === sort}
                direction={reversed ? "ascending" : "descending"}
                isReversed={reversed}
                onSort={() => onSort(column.key)}
                className={`players-table__stat${columnClass(column, sort, phoneColumns)}`}
              >
                <abbr title={column.name}>{column.label}</abbr>
              </SortHeader>
            ))}
            <th aria-hidden />
          </tr>
        </thead>
        <tbody aria-busy={isLoading}>
          {isLoading &&
            Array.from({ length: 10 }, (_, index) => (
              <tr key={index}>
                <td className="players-table__rank">
                  <Skeleton width="1.2em" />
                </td>
                <td className="players-table__player">
                  <PlayerInfoSkeleton
                    nameWidth={NAME_WIDTHS[index % NAME_WIDTHS.length]}
                    showClub={showClub}
                  />
                </td>
                <td className="players-table__stat players-table__cell--hide-wide players-table__cell--off-phone">
                  <Skeleton width="1.2em" />
                </td>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`players-table__stat${columnClass(column, sort, phoneColumns)}`}
                  >
                    <Skeleton width="1.2em" />
                  </td>
                ))}
                <td aria-hidden />
              </tr>
            ))}
          {rows.map(({ player, rank }) => (
            <tr key={player.understatId} ref={rowRef(player.understatId)}>
              <td className="players-table__rank">{rank ?? "–"}</td>
              <td className="players-table__player">
                <PlayerInfo
                  player={player}
                  detail={showClub ? undefined : null}
                />
              </td>
              <td className="players-table__stat players-table__position players-table__cell--hide-wide players-table__cell--off-phone">
                {playerPosition(player)?.code ?? "–"}
              </td>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`players-table__stat${columnClass(column, sort, phoneColumns)}`}
                >
                  {formatValue(column, player)}
                </td>
              ))}
              <td aria-hidden />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
