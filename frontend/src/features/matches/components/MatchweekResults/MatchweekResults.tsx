import { useSeasonData } from "@/api/seasonData";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import MatchRow, { MatchRowSkeleton } from "@/components/ui/MatchRow/MatchRow";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import MatchweekPicker from "@/features/matches/components/MatchweekPicker/MatchweekPicker";
import RoundStats from "@/features/matches/components/RoundStats/RoundStats";
import { groupByDay } from "@/features/matches/utils/matchDays";
import { getLeagueName, type LeagueCode } from "@/data/leagues";
import { formatDay } from "@/utils/date";
import "./MatchweekResults.scss";

// Props for the MatchweekResults component: the selected league and season start year
// (2025 = 2025/26), the shown matchweek (undefined while loading) and a change handler
type MatchweekResultsProps = {
  league: LeagueCode;
  season: number;
  matchweek?: number;
  onChange: (matchweek: number) => void;
};

// Matches page "Results" section: one matchweek's matches as a list, grouped by day
export default function MatchweekResults({
  league,
  season,
  matchweek,
  onChange,
}: MatchweekResultsProps) {
  const { data, isError } = useSeasonData(league, season);
  const leagueName = getLeagueName(league);

  if (isError) {
    return (
      <SectionCard className="matchweek-results">
        <div className="matchweek-results__header">
          <SectionHeader title="Results" />
        </div>
        <p className="matchweek-results__status">Couldn't load the matches.</p>
      </SectionCard>
    );
  }

  if (!data || matchweek === undefined) {
    return (
      <SectionCard className="matchweek-results">
        <div className="matchweek-results__header">
          <SectionHeader
            title="Results"
            description={<Skeleton width="20em" />}
          />
          <div className="matchweek-results__round">
            <Skeleton
              shape="block"
              className="matchweek-results__picker-skeleton"
            />
          </div>
        </div>
        <div className="matchweek-results__days" aria-busy="true">
          <section className="matchweek-results__day">
            <p className="matchweek-results__date">
              <Skeleton width="10em" />
            </p>
            <ul className="matchweek-results__list">
              {Array.from({ length: 10 }, (_, index) => (
                <li className="matchweek-results__item" key={index}>
                  <MatchRowSkeleton />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SectionCard>
    );
  }

  const { matches, standings } = data;
  const total = Math.max(0, ...matches.map((match) => match.matchday));
  const days = groupByDay(
    matches.filter((match) => match.matchday === matchweek),
  );

  // "The final round of the 2025/26 Premier League season."
  const label = standings.season.label;
  const isLast = matchweek === total && standings.championClubId !== null;
  const round = isLast
    ? "The final round"
    : matchweek === 1
      ? "The opening round"
      : `Matchweek ${matchweek}`;

  return (
    <SectionCard className="matchweek-results">
      <div className="matchweek-results__header">
        <SectionHeader
          title="Results"
          description={`${round} of the ${label} ${leagueName} season.`}
        />
        {total > 0 && (
          <div className="matchweek-results__round">
            <MatchweekPicker
              matchweek={matchweek}
              total={total}
              onChange={onChange}
            />
            {/* At a glance, in short, on phones */}
            <div className="matchweek-results__round-stats">
              <RoundStats
                league={league}
                season={season}
                matchweek={matchweek}
              />
            </div>
          </div>
        )}
      </div>
      {days.length > 0 ? (
        // Keyed by matchweek so a new one fades in
        <div
          className="matchweek-results__days"
          key={`${league}-${season}-${matchweek}`}
        >
          {days.map((day) => (
            <section className="matchweek-results__day" key={day.date}>
              <h3 className="matchweek-results__date">{formatDay(day.date)}</h3>
              <ul className="matchweek-results__list">
                {day.matches.map((match) => (
                  <li className="matchweek-results__item" key={match.matchId}>
                    <MatchRow match={match} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="matchweek-results__status">No matches in this season.</p>
      )}
    </SectionCard>
  );
}
