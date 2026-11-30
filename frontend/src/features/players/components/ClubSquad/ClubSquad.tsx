import { useState } from "react";
import { usePlayers } from "@/api/players";
import Dropdown from "@/components/ui/Dropdown/Dropdown";
import Pager from "@/components/ui/Pager/Pager";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import { getLeagueName, type LeagueCode } from "@/data/leagues";
import { useClubSquad } from "@/features/players/api/clubSquad";
import PlayersTable from "@/features/players/components/PlayersTable/PlayersTable";
import SquadProfileTable from "@/features/players/components/SquadProfileTable/SquadProfileTable";
import StatKey from "@/features/players/components/StatKey/StatKey";
import {
  PHONE_VIEWS,
  PLAYER_COLUMNS,
  STAT_GROUPS,
  type PlayerColumn,
  type StatGroup,
} from "@/features/players/utils/playerColumns";
import {
  playerPosition,
  sharedRanks,
  sortPlayers,
} from "@/features/players/utils/playerStats";
import {
  PROFILE_COLUMNS,
  sortProfileRows,
  type ProfileSort,
} from "@/features/players/utils/squadProfile";
import type { Player } from "@/types/api"; // Types for API responses
import { cx } from "@/utils/cx";
import { countLabel, plural } from "@/utils/plural";
import { seasonLabel } from "@/utils/season";
import "./ClubSquad.scss";

// Players per page
const PAGE_SIZE = 10;

// The players' profiles, then the three stat groups
type SquadView = "profile" | StatGroup;

const VIEWS: { value: SquadView; label: string }[] = [
  { value: "profile", label: "Profile" },
  ...STAT_GROUPS.map(({ value, label }) => ({ value, label })),
];

// Props for the ClubSquad component: the selected league and season start
// year (2025 = 2025/26), the club and its name
type ClubSquadProps = {
  league: LeagueCode;
  season: number;
  clubId: number;
  clubName?: string;
  className?: string;
};

// Squad section: the club's players in a sortable table of their profiles, or
// general, defence or goalkeeping stats, 10 per page
export default function ClubSquad({
  league,
  season,
  clubId,
  clubName,
  className,
}: ClubSquadProps) {
  const players = usePlayers(league, season, "goals", "all");
  const squad = useClubSquad(clubId, season);
  const [view, setView] = useState<SquadView>("profile");
  const [sort, setSort] = useState<PlayerColumn>("goals");
  const [profileSort, setProfileSort] = useState<ProfileSort>("position");
  // A second click on the sorted column reverses it
  const [reversed, setReversed] = useState(false);
  const [page, setPage] = useState(1);

  // Another club or season starts again from page 1
  const key = `${league}-${season}-${clubId}`;
  const [shownKey, setShownKey] = useState(key);
  if (key !== shownKey) {
    setShownKey(key);
    setPage(1);
  }

  // A new view sorts by its own stat
  function changeView(value: SquadView) {
    setView(value);
    setPage(1);
    setReversed(false);
    const group = STAT_GROUPS.find((item) => item.value === value);
    if (group) setSort(group.sort);
  }

  function changeSort(value: PlayerColumn) {
    setReversed(value === sort && !reversed);
    setSort(value);
    setPage(1);
  }

  function changeProfileSort(value: ProfileSort) {
    setReversed(value === profileSort && !reversed);
    setProfileSort(value);
    setPage(1);
  }

  // Defence and goalkeeping start in 2016/17: older seasons go back to general
  const hasDefensiveStats = players.data?.hasDefensiveStats !== false;
  if (!hasDefensiveStats && (view === "defence" || view === "goalkeeping")) {
    changeView("general");
  }

  const group = STAT_GROUPS.find((item) => item.value === view);
  const isProfile = !group;
  const columns = (group ?? STAT_GROUPS[0]).columns.map(
    (key) => PLAYER_COLUMNS.find((item) => item.key === key)!,
  );
  const column = PLAYER_COLUMNS.find((item) => item.key === sort)!;
  const phoneColumns =
    PHONE_VIEWS.find((item) => item.value === view)?.columns ?? [];

  // The club's players; goalkeeping shows its goalkeepers only
  const clubPlayers = (players.data?.players ?? []).filter((player) =>
    player.clubs.some((item) => item.clubId === clubId),
  );
  const shown =
    view === "goalkeeping"
      ? clubPlayers.filter((player) => playerPosition(player)?.value === "goalkeepers")
      : clubPlayers;
  const noun = view === "goalkeeping" ? "goalkeeper" : "player";

  // Stats: players without the stat go last, unranked
  const value = (player: Player) => column.value(player) as number;
  const sorted = sortPlayers(
    shown.filter((player) => column.value(player) !== null),
    value,
    ...column.tieBreakers,
  );
  const ranks = sharedRanks(sorted, value);
  const ranked = sorted.map((player, index) => ({ player, rank: ranks[index] }));
  const statRows = [
    ...(reversed ? ranked.reverse() : ranked),
    ...sortPlayers(
      shown.filter((player) => column.value(player) === null),
      (player) => player.minutes,
    ).map((player) => ({ player, rank: null })),
  ];

  // Profile: by position unless another column is picked
  const profiles = new Map(
    (squad.data?.players ?? []).map((item) => [item.understatId, item]),
  );
  const profileRows = sortProfileRows(
    shown.map((player) => ({
      player,
      profile: profiles.get(player.understatId),
    })),
    profileSort,
    reversed,
  );

  const rowCount = shown.length;
  const pageCount = Math.max(1, Math.ceil(rowCount / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const first = (currentPage - 1) * PAGE_SIZE;
  const last = Math.min(first + PAGE_SIZE, rowCount);
  const range = `${first + 1}–${last}`;

  const isLoaded = players.data && (!isProfile || squad.data);
  const isError = players.isError || (isProfile && squad.isError);

  const viewOptions = VIEWS.map((item) => ({
    ...item,
    disabled:
      !hasDefensiveStats &&
      (item.value === "defence" || item.value === "goalkeeping"),
  }));

  const sortName = isProfile
    ? PROFILE_COLUMNS[profileSort].name
    : column.name;
  const order =
    isProfile && profileSort === "position"
      ? "by position"
      : `sorted by ${sortName.toLowerCase()}`;
  const description =
    players.data && clubName
      ? `The ${countLabel(rowCount, noun)} who played for ${clubName} in the ${seasonLabel(season)} ${getLeagueName(league)}, ${order}.`
      : undefined;

  return (
    <SectionCard className={cx("club-squad", className)}>
      {/* Title beside the view toggle; on phones a view dropdown below it */}
      <div className="club-squad__header">
        <SectionHeader
          title="Squad"
          description={
            description ?? (isError ? undefined : <Skeleton width="26em" />)
          }
        />
        <SegmentedControl
          className="club-squad__view-toggle"
          options={viewOptions}
          value={view}
          onChange={changeView}
          label="Squad view"
          fit="content"
          maxPadding={24}
        />
      </div>
      <div className="club-squad__controls">
        <Dropdown
          className="club-squad__view-dropdown"
          options={viewOptions}
          value={view}
          onChange={changeView}
          ariaLabel="Squad view"
          label="View"
          align="left"
        />
      </div>

      {isLoaded ? (
        <div className="club-squad__results">
          {isProfile ? (
            <SquadProfileTable
              rows={profileRows.slice(first, first + PAGE_SIZE)}
              sort={profileSort}
              reversed={reversed}
              onSort={changeProfileSort}
            />
          ) : (
            <PlayersTable
              rows={statRows.slice(first, first + PAGE_SIZE)}
              columns={columns}
              sort={sort}
              reversed={reversed}
              onSort={changeSort}
              phoneColumns={phoneColumns}
              showClub={false}
            />
          )}
          <div className="club-squad__footer">
            <p className="club-squad__count" aria-live="polite">
              {rowCount === 0 ? (
                `No ${plural(0, noun)}`
              ) : (
                <>
                  <span className="club-squad__count-long">Showing </span>
                  {range} of {rowCount}
                  <span className="club-squad__count-long">
                    {" "}
                    {plural(rowCount, noun)}
                  </span>
                </>
              )}
            </p>
            <Pager
              page={currentPage}
              pageCount={pageCount}
              onChange={setPage}
            />
          </div>
          {!isProfile && (
            <StatKey
              columns={columns}
              sort={sort}
              phoneColumns={phoneColumns}
              showNotRecorded={view !== "general"}
            />
          )}
        </div>
      ) : isError ? (
        <p className="club-squad__status">Couldn't load the squad.</p>
      ) : (
        <div className="club-squad__results">
          {isProfile ? (
            <SquadProfileTable
              rows={[]}
              sort={profileSort}
              reversed={reversed}
              onSort={changeProfileSort}
              isLoading
            />
          ) : (
            <PlayersTable
              rows={[]}
              columns={columns}
              sort={sort}
              reversed={reversed}
              onSort={changeSort}
              phoneColumns={phoneColumns}
              showClub={false}
              isLoading
            />
          )}
        </div>
      )}
    </SectionCard>
  );
}
