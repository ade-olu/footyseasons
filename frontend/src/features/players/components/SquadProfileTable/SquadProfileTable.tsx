import { useLayoutEffect, useRef, type ReactNode } from "react";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import { useRowShuffle } from "@/hooks/useRowShuffle";
import { getCountry } from "@/features/players/data/countries";
import PlayerInfo, {
  PlayerInfoSkeleton,
} from "@/features/players/components/PlayerInfo/PlayerInfo";
import SortHeader from "@/features/players/components/SortHeader/SortHeader";
import {
  PROFILE_COLUMNS,
  type ProfileSort,
  type SquadProfileRow,
} from "@/features/players/utils/squadProfile";
import { cx } from "@/utils/cx";
import "./SquadProfileTable.scss";

// Props for the SquadProfileTable component: the rows to show, the sorted
// column, whether it's reversed and a handler for sorting by a column
type SquadProfileTableProps = {
  rows: SquadProfileRow[];
  sort: ProfileSort;
  reversed: boolean;
  onSort: (sort: ProfileSort) => void;
  isLoading?: boolean; // 10 skeleton rows instead of players
};

// Player name skeleton widths, varied like real names
const NAME_WIDTHS = [
  "8em",
  "6em",
  "9em",
  "7em",
  "10em",
  "8em",
  "6em",
  "9em",
  "7em",
  "10em",
];

// Props for a Profile header: its column, the sorted one, whether that's
// reversed, a handler, the cell's own classes and its label
type ProfileHeaderProps = {
  column: ProfileSort;
  sort: ProfileSort;
  reversed: boolean;
  onSort: (sort: ProfileSort) => void;
  className?: string;
  children: ReactNode;
};

// A Profile column's sort header
function ProfileHeader({
  column,
  sort,
  reversed,
  onSort,
  className,
  children,
}: ProfileHeaderProps) {
  const descending = Boolean(PROFILE_COLUMNS[column].descending) !== reversed;
  return (
    <SortHeader
      name={PROFILE_COLUMNS[column].name}
      isSorted={column === sort}
      direction={descending ? "descending" : "ascending"}
      isReversed={reversed}
      onSort={() => onSort(column)}
      className={className}
    >
      {children}
    </SortHeader>
  );
}

// Positions shown, most starts first; the rest are in the hover text
const SHOWN_POSITIONS = 3;

// Feet and inches to the nearest inch: 186cm is "6'1""
function formatHeight(heightCm: number) {
  const inches = Math.round(heightCm / 2.54);
  return `${Math.floor(inches / 12)}'${inches % 12}"`;
}

// "$115M", "$30M", "$1.5M", "$800K"
function formatValue(dollars: number) {
  if (dollars >= 100_000_000) {
    return `$${Math.round(dollars / 1_000_000)}M`;
  }
  if (dollars >= 1_000_000) {
    return `$${Number((dollars / 1_000_000).toFixed(1))}M`;
  }
  return `$${Math.round(dollars / 1000)}K`;
}

// A flag and the country's name
function Country({ country }: { country: string }) {
  const { name, flagUrl } = getCountry(country);
  return (
    <span className="squad-profile-table__country">
      {flagUrl && (
        <img
          className="squad-profile-table__flag"
          src={flagUrl}
          alt=""
          loading="lazy"
        />
      )}
      <span className="squad-profile-table__country-name" title={name}>
        {name}
      </span>
    </span>
  );
}

// Squad table of each player's positions, country, shirt number, age, height
// and value, sortable by each; phones show the shirt number before the name,
// the main position, and the country under it
export default function SquadProfileTable({
  rows,
  sort,
  reversed,
  onSort,
  isLoading = false,
}: SquadProfileTableProps) {
  const tableRef = useRef<HTMLDivElement>(null);
  const rowRef = useRowShuffle<number>(`${sort}-${reversed}`);

  // Every country block takes the widest one's width, so the blocks centre
  // under the header with their flags in a line
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const measure = () => {
      table.style.removeProperty("--country-width");
      const widths = [
        ...table.querySelectorAll("td .squad-profile-table__country"),
      ].map((item) => item.getBoundingClientRect().width);
      const widest = Math.ceil(Math.max(0, ...widths));
      if (widest > 0) table.style.setProperty("--country-width", `${widest}px`);
    };
    measure();
    document.fonts.ready.then(measure);
  }, [rows]);

  // A column's cell classes, medium when it's the sorted one
  const cellClass = (column: ProfileSort, className?: string) =>
    cx(className, column === sort && "squad-profile-table__cell--sorted");

  return (
    <div className="squad-profile-table" ref={tableRef}>
      <table className="squad-profile-table__table">
        {/* Fixed column widths so every row lines up */}
        <colgroup>
          <col className="squad-profile-table__col-player" />
          <col className="squad-profile-table__col-position" />
          <col className="squad-profile-table__col-country squad-profile-table__off-phone" />
          <col className="squad-profile-table__off-phone" />
          <col className="squad-profile-table__col-age" />
          <col className="squad-profile-table__col-height squad-profile-table__off-phone squad-profile-table__hide-medium" />
          <col className="squad-profile-table__col-value" />
          <col className="squad-profile-table__col-end" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="squad-profile-table__player">
              Player
            </th>
            <ProfileHeader
              column="position"
              sort={sort}
              reversed={reversed}
              onSort={onSort}
            >
              <span className="squad-profile-table__wide">Position</span>
              <abbr className="squad-profile-table__phone" title="Position">
                Pos
              </abbr>
            </ProfileHeader>
            <ProfileHeader
              column="country"
              sort={sort}
              reversed={reversed}
              onSort={onSort}
              className="squad-profile-table__country-cell squad-profile-table__off-phone"
            >
              Country
            </ProfileHeader>
            <ProfileHeader
              column="shirtNumber"
              sort={sort}
              reversed={reversed}
              onSort={onSort}
              className="squad-profile-table__off-phone"
            >
              Shirt
            </ProfileHeader>
            <ProfileHeader
              column="age"
              sort={sort}
              reversed={reversed}
              onSort={onSort}
            >
              Age
            </ProfileHeader>
            <ProfileHeader
              column="heightCm"
              sort={sort}
              reversed={reversed}
              onSort={onSort}
              className="squad-profile-table__off-phone squad-profile-table__hide-medium"
            >
              Height
            </ProfileHeader>
            <ProfileHeader
              column="marketValue"
              sort={sort}
              reversed={reversed}
              onSort={onSort}
            >
              Value
            </ProfileHeader>
            <th aria-hidden />
          </tr>
        </thead>
        <tbody aria-busy={isLoading}>
          {isLoading &&
            NAME_WIDTHS.map((nameWidth, index) => (
              <tr key={index}>
                <td className="squad-profile-table__player">
                  <PlayerInfoSkeleton nameWidth={nameWidth} />
                </td>
                <td className="squad-profile-table__position">
                  <Skeleton width="3em" />
                </td>
                <td className="squad-profile-table__country-cell squad-profile-table__off-phone">
                  <Skeleton width="6em" />
                </td>
                <td className="squad-profile-table__off-phone">
                  <Skeleton width="1.2em" />
                </td>
                <td>
                  <Skeleton width="1.2em" />
                </td>
                <td className="squad-profile-table__off-phone squad-profile-table__hide-medium">
                  <Skeleton width="2em" />
                </td>
                <td>
                  <Skeleton width="2.5em" />
                </td>
                <td aria-hidden />
              </tr>
            ))}
          {rows.map(({ player, profile }) => (
            <tr key={player.understatId} ref={rowRef(player.understatId)}>
              <td className="squad-profile-table__player">
                <PlayerInfo
                  player={player}
                  beforeName={
                    <span className="squad-profile-table__shirt-number">
                      {profile?.shirtNumber ?? "–"}
                    </span>
                  }
                  detail={
                    profile?.country ? (
                      <Country country={profile.country} />
                    ) : null
                  }
                />
              </td>
              <td
                className={cellClass(
                  "position",
                  "squad-profile-table__position",
                )}
              >
                {profile && profile.positions.length > 0 ? (
                  <>
                    <span
                      className="squad-profile-table__wide"
                      title={
                        profile.positions.length > SHOWN_POSITIONS
                          ? profile.positions.join(", ")
                          : undefined
                      }
                    >
                      {profile.positions.slice(0, SHOWN_POSITIONS).join(", ")}
                    </span>
                    <span className="squad-profile-table__phone">
                      {profile.positions[0]}
                    </span>
                  </>
                ) : (
                  "–"
                )}
              </td>
              <td
                className={cellClass(
                  "country",
                  "squad-profile-table__country-cell squad-profile-table__off-phone",
                )}
              >
                {profile?.country ? <Country country={profile.country} /> : "–"}
              </td>
              <td
                className={cellClass(
                  "shirtNumber",
                  "squad-profile-table__off-phone",
                )}
              >
                {profile?.shirtNumber ?? "–"}
              </td>
              <td className={cellClass("age")}>{profile?.age ?? "–"}</td>
              <td
                className={cellClass(
                  "heightCm",
                  "squad-profile-table__off-phone squad-profile-table__hide-medium",
                )}
              >
                {profile?.heightCm ? formatHeight(profile.heightCm) : "–"}
              </td>
              <td className={cellClass("marketValue")}>
                {profile?.marketValue ? formatValue(profile.marketValue) : "–"}
              </td>
              <td aria-hidden />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
