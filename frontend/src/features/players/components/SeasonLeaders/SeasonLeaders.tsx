import { useRef, useState } from "react";
import { usePlayers } from "@/api/players";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import { getLeagueName, type LeagueCode } from "@/data/leagues";
import LeaderCard from "@/features/players/components/LeaderCard/LeaderCard";
import {
  LEADER_GROUPS,
  LEADER_STATS,
  getLeaders,
  type LeaderGroup,
} from "@/features/players/utils/leaderStats";
import { seasonLabel } from "@/utils/season";
import "./SeasonLeaders.scss";

// Props for the SeasonLeaders component: the selected league and season start year (2025 = 2025/26)
type SeasonLeadersProps = {
  league: LeagueCode;
  season: number;
};

// Six leaderboards for attack, defence or goalkeeping, picked with a toggle
export default function SeasonLeaders({ league, season }: SeasonLeadersProps) {
  const { data, isError } = usePlayers(league, season, "goals", "all");
  const [group, setGroup] = useState<LeaderGroup>("attack");
  const gridRef = useRef<HTMLDivElement>(null);

  // A new tab starts the phone carousel at its first card
  function changeGroup(value: LeaderGroup) {
    setGroup(value);
    gridRef.current?.scrollTo({ left: 0 });
  }

  // Stats no one has this season (Goals Prevented before 2018/19) are left out
  const cards = LEADER_STATS[group]
    .map((stat) => ({ stat, leaders: data && getLeaders(data.players, stat) }))
    .filter(({ leaders }) => leaders?.length !== 0);

  const leagueName = getLeagueName(league);
  const unavailable =
    group !== "attack" && data !== undefined && !data.hasDefensiveStats;

  return (
    <section className="season-leaders" aria-label="Season leaders">
      <div className="season-leaders__header">
        <SectionHeader
          title="Season leaders"
          description={`The top 5 in each stat across the ${seasonLabel(season)} ${leagueName}.`}
        />
        <SegmentedControl
          className="season-leaders__toggle"
          options={LEADER_GROUPS}
          value={group}
          onChange={changeGroup}
          label="Stats shown"
          fit="content"
          maxPadding={24}
        />
      </div>
      {unavailable ? (
        <SectionCard className="season-leaders__unavailable">
          <h3 className="season-leaders__unavailable-title">
            No {group === "defence" ? "defensive" : "goalkeeping"} stats for{" "}
            {seasonLabel(season)}
          </h3>
          <p className="season-leaders__unavailable-text">
            Defending and goalkeeping stats start in 2016/17. Attack stats cover
            every season.
          </p>
        </SectionCard>
      ) : (
        <div className="season-leaders__grid" ref={gridRef}>
          {cards.map(({ stat, leaders }) => (
            <LeaderCard
              key={stat.title}
              title={stat.title}
              description={stat.description}
              leaders={leaders}
              isError={isError}
            />
          ))}
        </div>
      )}
    </section>
  );
}
