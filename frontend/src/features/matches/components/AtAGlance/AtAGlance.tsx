import type { ReactNode } from "react";
import { useSeasonData } from "@/api/seasonData";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import { getRoundStats } from "@/features/matches/utils/matchStats";
import type { LeagueCode } from "@/data/leagues";
import "./AtAGlance.scss";

// Props for the AtAGlance component: the selected league and season start year
// (2025 = 2025/26) and the shown matchweek (undefined while loading)
type AtAGlanceProps = {
  league: LeagueCode;
  season: number;
  matchweek?: number;
};

// "All 10 matches of matchweek 38 played."
function playedLine(total: number, played: number, matchweek: number) {
  if (total === 0) return `No matches in matchweek ${matchweek}.`;
  if (played === total)
    return `All ${total} matches of matchweek ${matchweek} played.`;
  if (played === 0)
    return `None of the ${total} matches of matchweek ${matchweek} played yet.`;
  return `${played} of ${total} matches of matchweek ${matchweek} played.`;
}

// The shown matchweek's goals, home wins, draws and away wins
export default function AtAGlance({
  league,
  season,
  matchweek,
}: AtAGlanceProps) {
  const { data, isError } = useSeasonData(league, season);

  // Skeletons while loading, dashes on error
  const empty = isError ? "–" : <Skeleton width="1.2em" />;
  let description: ReactNode = isError ? (
    "Couldn't load the matches."
  ) : (
    <Skeleton width="16em" />
  );
  let tiles: { label: string; value: ReactNode }[] = [
    { label: "Goals", value: empty },
    { label: "Home Wins", value: empty },
    { label: "Draws", value: empty },
    { label: "Away Wins", value: empty },
  ];

  if (data && matchweek !== undefined) {
    const { total, played, stats } = getRoundStats(data.matches, matchweek);

    description = playedLine(total, played, matchweek);
    tiles = stats.map(({ label, value }) => ({ label, value: String(value) }));
  }

  return (
    <SectionCard className="at-a-glance">
      <SectionHeader title="At a glance" description={description} />
      <dl className="at-a-glance__tiles">
        {tiles.map((tile) => (
          <div className="at-a-glance__tile" key={tile.label}>
            <dt className="at-a-glance__label">{tile.label}</dt>
            <dd className="at-a-glance__value">{tile.value}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}
