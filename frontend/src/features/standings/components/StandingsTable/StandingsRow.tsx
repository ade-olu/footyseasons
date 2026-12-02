import type { Ref } from "react";
import ClubCrest from "@/components/ui/ClubCrest/ClubCrest";
import FormBadges from "@/components/ui/FormBadges/FormBadges";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import { getTableName } from "@/data/tableNames";
import type { Standing } from "@/types/api";
import type { FormResult } from "@/utils/form";
import { formatGoalDifference } from "@/utils/goalDifference";

// Club name skeleton widths, varied like real names
const NAME_WIDTHS = ["7em", "9em", "6em", "10em", "8em"];

// A row of skeletons in the table's columns, while the standings load
export function SkeletonRow({
  showGoals,
  index,
}: {
  showGoals: boolean;
  index: number;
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
            <Skeleton width={NAME_WIDTHS[index % NAME_WIDTHS.length]} />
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

// Props for one club's row: its zone's class suffix, last results (oldest first)
// and whether its points have a correction
type StandingsRowProps = {
  ref?: Ref<HTMLTableRowElement>;
  club: Standing;
  position: number;
  zoneModifier?: string;
  isRelegation: boolean;
  results: FormResult[];
  showGoals: boolean;
  isCorrected: boolean;
};

// One club's row of StandingsTable
export default function StandingsRow({
  ref,
  club,
  position,
  zoneModifier,
  isRelegation,
  results,
  showGoals,
  isCorrected,
}: StandingsRowProps) {
  return (
    <tr
      ref={ref}
      className={isRelegation ? "standings-table__row--relegation" : undefined}
    >
      <td
        className={`standings-table__position${
          zoneModifier ? ` standings-table__position--${zoneModifier}` : ""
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
          <span className="standings-table__club-name">{club.displayName}</span>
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
      <td className="standings-table__stat">{formatGoalDifference(club)}</td>
      <td className="standings-table__stat standings-table__points">
        <span className="standings-table__points-value">
          {club.points}
          {isCorrected && (
            <span className="standings-table__marker" aria-hidden>
              *
            </span>
          )}
        </span>
      </td>
      <td className="standings-table__form">
        <FormBadges className="standings-table__form-list" results={results} />
      </td>
    </tr>
  );
}
