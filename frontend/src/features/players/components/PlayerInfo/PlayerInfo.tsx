import ClubCrest from "@/components/ui/ClubCrest/ClubCrest";
import FittedName from "@/components/ui/FittedName/FittedName";
import PlayerPhoto from "@/components/ui/PlayerPhoto/PlayerPhoto";
import { getTableName } from "@/data/tableNames";
import { currentClub } from "@/features/players/utils/playerStats";
import type { ReactNode } from "react";
import type { Player } from "@/types/api"; // Types for API responses
import { cx } from "@/utils/cx";
import { shortPlayerNames } from "@/utils/playerNames";
import "./PlayerInfo.scss";

// Props for the PlayerInfo component: the player, a larger size for a leader,
// light text for dark backgrounds, a line to show under the name instead of
// the club (null for none) and something to show before the name
type PlayerInfoProps = {
  player: Player;
  size?: "small" | "large";
  onDark?: boolean;
  detail?: ReactNode;
  beforeName?: ReactNode;
};

// Photo, name ("B. Fernandes" when the full one doesn't fit) and current club
export default function PlayerInfo({
  player,
  size = "small",
  onDark = false,
  detail,
  beforeName,
}: PlayerInfoProps) {
  const club = detail === undefined ? currentClub(player) : undefined;

  return (
    <div
      className={cx(
        `player-info player-info--${size}`,
        onDark && "player-info--on-dark",
      )}
    >
      <PlayerPhoto
        className="player-info__photo"
        src={player.photoUrl}
        name={player.playerName}
      />
      <div className="player-info__details">
        {beforeName ? (
          <p className="player-info__name-row">
            {beforeName}
            <FittedName
              className="player-info__name"
              name={player.playerName}
              shortNames={shortPlayerNames(player)}
            />
          </p>
        ) : (
          <FittedName
            className="player-info__name"
            name={player.playerName}
            shortNames={shortPlayerNames(player)}
          />
        )}
        {detail && <p className="player-info__club">{detail}</p>}
        {club && (
          <p className="player-info__club">
            <ClubCrest
              className="player-info__crest"
              src={club.crestUrl}
              name={club.displayName}
              onDark={onDark}
            />
            <span className="player-info__club-name" title={club.displayName}>
              {getTableName(club.clubId, club.displayName)}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
