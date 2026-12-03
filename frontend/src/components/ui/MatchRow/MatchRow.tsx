import type { ReactNode } from "react";
import ClubCrest from "@/components/ui/ClubCrest/ClubCrest";
import FittedName from "@/components/ui/FittedName/FittedName";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import { getTableName } from "@/data/tableNames";
import {
  isUpcoming,
  kickOffTime,
  statusLabel,
} from "@/utils/matchStatus";
import type { Match, PlayedMatch } from "@/types/api"; // Types for API responses
import type { FormResult } from "@/utils/form";
import { isPlayed } from "@/utils/match";
import { cx } from "@/utils/cx";
import "./MatchRow.scss";

// Props for the MatchRow component: one match, played or not
type MatchRowProps = {
  match: Match;
};

// Props for the row itself: whether to leave out the kick-off time, and the
// club whose result colours the score
type MatchRowOptions = MatchRowProps & {
  hideTime?: boolean;
  resultFor?: number;
};

const RESULT_CLASSES: Record<FormResult, string> = {
  W: "match-row__score--win",
  D: "match-row__score--draw",
  L: "match-row__score--loss",
};

// The club's win, draw or loss in a played match
function resultOf(match: PlayedMatch, clubId: number): FormResult {
  const isHome = match.homeClubId === clubId;
  const goalsFor = isHome ? match.homeGoals : match.awayGoals;
  const goalsAgainst = isHome ? match.awayGoals : match.homeGoals;
  if (goalsFor > goalsAgainst) return "W";
  return goalsFor < goalsAgainst ? "L" : "D";
}

type Side = "home" | "away";

// Club name and crest: the table name, or the short name when it doesn't fit
// ("Valladolid"); on phones the table name, wrapping onto 2 lines
function Club({
  match,
  side,
  lost,
}: MatchRowProps & { side: Side; lost: boolean }) {
  const id = side === "home" ? match.homeClubId : match.awayClubId;
  const name =
    side === "home" ? match.homeClubDisplayName : match.awayClubDisplayName;
  const shortName =
    side === "home" ? match.homeClubShortName : match.awayClubShortName;
  const tableName = getTableName(id, name);
  const shortNames = shortName.length < tableName.length ? [shortName] : [];
  const crestUrl =
    side === "home" ? match.homeClubCrestUrl : match.awayClubCrestUrl;

  return (
    <p
      className={cx(
        `match-row__club match-row__club--${side}`,
        lost && "match-row__club--lost",
      )}
    >
      <span className="match-row__club-name">
        <span className="match-row__name-short">
          <FittedName
            className="match-row__fitted"
            name={tableName}
            shortNames={shortNames}
            title={name}
          />
        </span>
        <span className="match-row__name-phone" title={name}>
          {tableName}
        </span>
      </span>
      <span className="match-row__crest-slot">
        <ClubCrest className="match-row__crest" src={crestUrl} name={name} />
      </span>
    </p>
  );
}

// A club in skeletons: name and crest
function ClubSkeleton({ side }: { side: Side }) {
  return (
    <p className={`match-row__club match-row__club--${side}`}>
      <span className="match-row__club-name">
        <Skeleton width={side === "home" ? "6em" : "5em"} />
      </span>
      <span className="match-row__crest-slot">
        <Skeleton shape="circle" className="match-row__crest" />
      </span>
    </p>
  );
}

// The row in skeletons while the matches load
export function MatchRowSkeleton({ hideTime = false }: { hideTime?: boolean }) {
  return (
    <div
      className={cx("match-row", hideTime && "match-row--no-time")}
      aria-hidden="true"
    >
      {!hideTime && (
        <p className="match-row__time">
          <Skeleton width="2.5em" />
        </p>
      )}
      <ClubSkeleton side="home" />
      <p className="match-row__score">
        <Skeleton width="2em" />
      </p>
      <ClubSkeleton side="away" />
    </div>
  );
}

// One row of the results list: kick-off time, home club, score, away club.
// The losing club's name is muted
export default function MatchRow({
  match,
  hideTime = false,
  resultFor,
}: MatchRowOptions) {
  const played = isPlayed(match);
  const homeLost = played && match.homeGoals < match.awayGoals;
  const awayLost = played && match.awayGoals < match.homeGoals;
  // Postponed and cancelled matches have no kick-off to show
  const hasTime = played || isUpcoming(match) || match.status === "IN_PLAY";

  // Before kick-off: "vs", or on phones, which have no time column, the time
  let score: ReactNode;
  if (played) score = `${match.homeGoals} – ${match.awayGoals}`;
  else if (isUpcoming(match)) {
    score = (
      <>
        <span className="match-row__vs">vs</span>
        <span className="match-row__kick-off">{kickOffTime(match)}</span>
      </>
    );
  } else score = statusLabel(match);

  return (
    <div className={cx("match-row", hideTime && "match-row--no-time")}>
      {!hideTime && (
        <p className="match-row__time">
          {hasTime ? kickOffTime(match) : "–"}
        </p>
      )}
      <Club match={match} side="home" lost={homeLost} />
      <p
        className={cx(
          "match-row__score",
          !played && "match-row__score--unplayed",
          played &&
            resultFor !== undefined &&
            RESULT_CLASSES[resultOf(match, resultFor)],
        )}
      >
        {score}
      </p>
      <Club match={match} side="away" lost={awayLost} />
    </div>
  );
}
