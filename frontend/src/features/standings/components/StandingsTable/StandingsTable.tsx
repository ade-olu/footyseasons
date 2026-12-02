import { useEffect, useLayoutEffect, useRef } from "react";
import ClubCrest from "@/components/ui/ClubCrest/ClubCrest";
import FormBadges from "@/components/ui/FormBadges/FormBadges";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import {
  getTableZone,
  type TablePlaces,
  type TableZone,
} from "@/data/tablePlaces";
import { getTableName } from "@/data/tableNames";
import { useRowShuffle } from "@/hooks/useRowShuffle";
import type { Standing, TableCorrection } from "@/types/api";
import type { FormResult } from "@/utils/form";
import { formatGoalDifference } from "@/utils/goalDifference";
import { prefersReducedMotion } from "@/utils/motion";
import { countLabel } from "@/utils/plural";
import "./StandingsTable.scss";

// Columns shown on phones: short (PL, GD, PTS), full (every stat) or form
export type TableView = "short" | "full" | "form";

// Props for the StandingsTable component: the league table (in table order), each club's
// last results (oldest first, keyed by clubId), the season's European and relegation places, and an optional row limit
type StandingsTableProps = {
  standings: Standing[];
  form: Record<number, FormResult[]>;
  places?: TablePlaces;
  limit?: number; // Overview shows the top 5; leave out for the full table
  showGoals?: boolean; // Adds goals for and against (the Standings page)
  view?: TableView; // Phone columns; leave out to fit columns to the width
  orderKey?: string; // Rows shuffle to their new place when it changes (e.g. Overall / Home / Away)
  stickyHeader?: boolean; // Header row sticks under the navbar on phones
  isLoading?: boolean; // Skeleton rows (limit, or 20) instead of standings
  corrections?: TableCorrection[]; // A * beside the points and a note under the table
};

// Club name skeleton widths, varied like real names
const NAME_WIDTHS = ["7em", "9em", "6em", "10em", "8em"];

// Legend labels, in the order they're shown under the table
// (modifier is the BEM class suffix for the row indicator and legend dot)
const ZONES: {
  key: TableZone;
  label: string;
  modifier: string;
}[] = [
  {
    key: "championsLeague",
    label: "Champions League",
    modifier: "champions-league",
  },
  { key: "europaLeague", label: "Europa League", modifier: "europa-league" },
  {
    key: "conferenceLeague",
    label: "Conference League Qualification",
    modifier: "conference-league",
  },
  {
    key: "relegationPlayoff",
    label: "Relegation Qualification",
    modifier: "relegation-playoff",
  },
  { key: "relegation", label: "Relegation", modifier: "relegation" },
];

const RELEGATION_ZONES: TableZone[] = ["relegationPlayoff", "relegation"];

// "8 points deducted", "3 goals not counted", "3 goals conceded not counted"
function correctionNote({ points, goalsFor, goalsAgainst }: TableCorrection) {
  const notes = [];
  if (points < 0) notes.push(`${countLabel(-points, "point")} deducted`);
  if (goalsFor < 0) notes.push(`${countLabel(-goalsFor, "goal")} not counted`);
  if (goalsAgainst < 0) {
    notes.push(`${countLabel(-goalsAgainst, "goal")} conceded not counted`);
  }
  return notes.join(", ");
}

// A row of skeletons in the table's columns, while the standings load
function SkeletonRow({
  showGoals,
  nameWidth,
}: {
  showGoals: boolean;
  nameWidth: string;
}) {
  const stat = (modifier = "") => (
    <td className={`standings-table__stat${modifier}`}>
      <Skeleton width="1.2em" />
    </td>
  );

  return (
    <tr>
      <td className="standings-table__position">
        <Skeleton width="1.2em" />
      </td>
      <th scope="row" className="standings-table__club">
        <span className="standings-table__club-inner">
          <span className="standings-table__crest-slot">
            <Skeleton shape="circle" className="standings-table__crest" />
          </span>
          <span className="standings-table__club-skeleton">
            <Skeleton width={nameWidth} />
          </span>
        </span>
      </th>
      {stat()}
      {stat(" standings-table__result")}
      {stat(" standings-table__result")}
      {stat(" standings-table__result")}
      {showGoals && (
        <>
          {stat(" standings-table__goals")}
          {stat(" standings-table__goals")}
        </>
      )}
      {stat()}
      {stat(" standings-table__points")}
      <td className="standings-table__form">
        <span className="form-badges standings-table__form-list">
          {[1, 2, 3, 4, 5].map((badge) => (
            <Skeleton
              key={badge}
              shape="circle"
              className="standings-table__form-skeleton"
            />
          ))}
        </span>
      </td>
    </tr>
  );
}

// Fixed column widths, shared by the table and its floating header
function TableColumns({ showGoals }: { showGoals: boolean }) {
  return (
    <colgroup>
      <col className="standings-table__col-position" />
      <col />
      <col className="standings-table__col-stat" />
      {Array.from({ length: 3 }, (_, index) => (
        <col
          key={index}
          className="standings-table__col-stat standings-table__col-result"
        />
      ))}
      {showGoals && (
        <>
          <col className="standings-table__col-stat standings-table__col-goals" />
          <col className="standings-table__col-stat standings-table__col-goals" />
        </>
      )}
      <col className="standings-table__col-stat" />
      <col className="standings-table__col-stat standings-table__col-points" />
      <col className="standings-table__col-form" />
    </colgroup>
  );
}

// The column headings, shared by the table and its floating header
function HeaderRow({ showGoals }: { showGoals: boolean }) {
  return (
    <tr>
      <th scope="col" className="standings-table__position">
        #
      </th>
      <th scope="col" className="standings-table__club">
        Club
      </th>
      <th scope="col" className="standings-table__stat">
        <abbr title="Played">PL</abbr>
      </th>
      <th scope="col" className="standings-table__stat standings-table__result">
        <abbr title="Won">W</abbr>
      </th>
      <th scope="col" className="standings-table__stat standings-table__result">
        <abbr title="Drawn">D</abbr>
      </th>
      <th scope="col" className="standings-table__stat standings-table__result">
        <abbr title="Lost">L</abbr>
      </th>
      {showGoals && (
        <>
          <th
            scope="col"
            className="standings-table__stat standings-table__goals"
          >
            <abbr title="Goals for">GF</abbr>
          </th>
          <th
            scope="col"
            className="standings-table__stat standings-table__goals"
          >
            <abbr title="Goals against">GA</abbr>
          </th>
        </>
      )}
      <th scope="col" className="standings-table__stat">
        <abbr title="Goal difference">GD</abbr>
      </th>
      <th scope="col" className="standings-table__stat standings-table__points">
        <abbr title="Points">PTS</abbr>
      </th>
      <th scope="col" className="standings-table__form">
        {/* The Form view on phones has room for the longer label */}
        <span className="standings-table__form-label">Form</span>
        <span className="standings-table__form-label-long">Last 5 matches</span>
      </th>
    </tr>
  );
}

// League table: position, club, played, W/D/L, optional GF/GA, goal difference, points and form
export default function StandingsTable({
  standings,
  form,
  places,
  limit,
  showGoals = false,
  view,
  orderKey,
  stickyHeader = false,
  isLoading = false,
  corrections = [],
}: StandingsTableProps) {
  const rows = limit === undefined ? standings : standings.slice(0, limit);

  const rowRef = useRowShuffle<number>(orderKey);

  const tableRef = useRef<HTMLTableElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  // The Full view scrolls sideways, so its header can't stick to the page:
  // a copy of the header row sticks instead
  const hasFloatingHeader = stickyHeader && view === "full";

  // Keeps the floating header level with the table as it scrolls sideways
  useEffect(() => {
    const scroll = scrollRef.current;
    const floating = floatingRef.current;
    if (!scroll || !floating) return;
    const sync = () => {
      floating.scrollLeft = scroll.scrollLeft;
    };
    sync();
    scroll.addEventListener("scroll", sync, { passive: true });
    return () => scroll.removeEventListener("scroll", sync);
  }, [hasFloatingHeader]);

  const previousView = useRef(view);

  // Fades the table in when the phone columns change (Short / Full / Form)
  useLayoutEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    if (prefersReducedMotion()) return;
    tableRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      easing: "ease-out",
    });
  }, [view]);

  // Position is null if the table hasn't been ranked; fall back to the row order
  const zoneOf = (club: Standing, index: number) => {
    const zone = getTableZone(places, club.position ?? index + 1);
    return ZONES.find(({ key }) => key === zone);
  };

  // The European competitions are always listed; the relegation
  // zones only when a shown row is in them, so the overview's top 5 doesn't list them
  const legend = ZONES.filter(
    ({ key }) =>
      !RELEGATION_ZONES.includes(key) ||
      rows.some((club, index) => zoneOf(club, index)?.key === key),
  );

  // In table order, for the shown rows only
  const notes = rows.flatMap((club) => {
    const correction = corrections.find(({ clubId }) => clubId === club.clubId);
    return correction
      ? [{ club, text: `${club.displayName}: ${correctionNote(correction)}` }]
      : [];
  });
  const isCorrected = (clubId: number) =>
    notes.some(({ club }) => club.clubId === clubId);

  return (
    <div
      className={`standings-table${view ? ` standings-table--${view}` : ""}${
        stickyHeader
          ? hasFloatingHeader
            ? " standings-table--floating-header"
            : " standings-table--sticky-header"
          : ""
      }`}
    >
      {/* Screen readers use the table's own header row */}
      {hasFloatingHeader && (
        <div
          className="standings-table__floating-header"
          ref={floatingRef}
          aria-hidden
        >
          <table className="standings-table__table">
            <TableColumns showGoals={showGoals} />
            <thead>
              <HeaderRow showGoals={showGoals} />
            </thead>
          </table>
        </div>
      )}
      {/* Scrolls sideways instead of squashing the columns on narrow screens */}
      <div className="standings-table__scroll" ref={scrollRef}>
        <table ref={tableRef} className="standings-table__table">
          <TableColumns showGoals={showGoals} />
          <thead>
            <HeaderRow showGoals={showGoals} />
          </thead>
          <tbody aria-busy={isLoading}>
            {isLoading &&
              Array.from({ length: limit ?? 20 }, (_, index) => (
                <SkeletonRow
                  key={index}
                  showGoals={showGoals}
                  nameWidth={NAME_WIDTHS[index % NAME_WIDTHS.length]}
                />
              ))}
            {rows.map((club, index) => {
              const position = club.position ?? index + 1;
              const zone = zoneOf(club, index);
              const results = form[club.clubId] ?? [];

              return (
                <tr
                  key={club.clubId}
                  ref={rowRef(club.clubId)}
                  className={
                    zone?.key === "relegation"
                      ? "standings-table__row--relegation"
                      : undefined
                  }
                >
                  <td
                    className={`standings-table__position${
                      zone ? ` standings-table__position--${zone.modifier}` : ""
                    }`}
                  >
                    {position}
                  </td>
                  <th scope="row" className="standings-table__club">
                    <span className="standings-table__club-inner">
                      <span className="standings-table__crest-slot">
                        <ClubCrest
                          src={club.crestUrl}
                          name={club.displayName}
                          className="standings-table__crest"
                        />
                      </span>
                      <span className="standings-table__club-name">
                        {club.displayName}
                      </span>
                      {/* Shorter name on phones, e.g. "Man United" */}
                      <span className="standings-table__club-name standings-table__club-name--short">
                        {getTableName(club.clubId, club.displayName)}
                      </span>
                    </span>
                  </th>
                  <td className="standings-table__stat">{club.gamesPlayed}</td>
                  <td className="standings-table__stat standings-table__result">
                    {club.wins}
                  </td>
                  <td className="standings-table__stat standings-table__result">
                    {club.draws}
                  </td>
                  <td className="standings-table__stat standings-table__result">
                    {club.losses}
                  </td>
                  {showGoals && (
                    <>
                      <td className="standings-table__stat standings-table__goals">
                        {club.goalsFor}
                      </td>
                      <td className="standings-table__stat standings-table__goals">
                        {club.goalsAgainst}
                      </td>
                    </>
                  )}
                  <td className="standings-table__stat">
                    {formatGoalDifference(club)}
                  </td>
                  <td className="standings-table__stat standings-table__points">
                    <span className="standings-table__points-value">
                      {club.points}
                      {isCorrected(club.clubId) && (
                        <span className="standings-table__marker" aria-hidden>
                          *
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="standings-table__form">
                    <FormBadges
                      className="standings-table__form-list"
                      results={results}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!isLoading && (places || notes.length > 0) && (
        <div className="standings-table__footer">
          {/* Legend only when the season's places are known */}
          {places && (
            <ul className="standings-table__legend">
              {legend.map(({ key, label, modifier }) => (
                <li key={key} className="standings-table__legend-item">
                  <span
                    className={`standings-table__legend-dot standings-table__legend-dot--${modifier}`}
                  />
                  {label}
                </li>
              ))}
            </ul>
          )}
          {notes.length > 0 && (
            <ul className="standings-table__notes">
              {notes.map(({ club, text }) => (
                <li key={club.clubId} className="standings-table__note">
                  * {text}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
