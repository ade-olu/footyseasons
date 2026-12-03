import { Link } from "react-router-dom";
import { ChevronRight as ChevronIcon } from "reicon-react";
import ClubCrest from "@/components/ui/ClubCrest/ClubCrest";
import FittedName from "@/components/ui/FittedName/FittedName";
import FormBadges from "@/components/ui/FormBadges/FormBadges";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import {
  ordinal,
  type DirectoryClub,
} from "@/features/clubs/utils/clubDirectory";
import { shortClubNames } from "@/features/clubs/utils/clubPage";
import { EARLIEST_SEASON, LATEST_SEASON } from "@/hooks/useSelection";
import "./ClubCard.scss";

const TOTAL_SEASONS = LATEST_SEASON - EARLIEST_SEASON + 1;

// Props for the ClubCard component: the club's row, the name to show for this screen width and its page
type ClubCardProps = DirectoryClub & {
  name: string;
  to: string;
};

// The card in skeletons while the clubs load
export function ClubCardSkeleton({ nameWidth }: { nameWidth: string }) {
  return (
    <article className="club-card" aria-hidden="true">
      <div className="club-card__top">
        <Skeleton shape="circle" className="club-card__crest" />
        <div className="club-card__top-right">
          <ChevronIcon className="club-card__chevron" />
        </div>
      </div>
      <div className="club-card__info">
        <p className="club-card__name">
          <Skeleton width={nameWidth} />
        </p>
        <p className="club-card__seasons">
          <Skeleton width="7em" />
        </p>
      </div>
      <dl className="club-card__stats">
        {["Finish", "Points"].map((label) => (
          <div key={label} className="club-card__stat">
            <dt className="club-card__stat-label">{label}</dt>
            <dd className="club-card__stat-value">
              <Skeleton width="1.5em" />
            </dd>
          </div>
        ))}
      </dl>
      <span className="form-badges club-card__form">
        {[1, 2, 3, 4, 5].map((badge) => (
          <Skeleton
            key={badge}
            shape="circle"
            className="club-card__form-skeleton"
          />
        ))}
      </span>
    </article>
  );
}

// A club in the directory: crest, tag, name, seasons, finish, points and form
export default function ClubCard({
  club,
  name,
  to,
  seasonsInLeague,
  form,
  tag,
}: ClubCardProps) {
  const stats = [
    {
      label: "Finish",
      value: club.position === null ? "–" : ordinal(club.position),
    },
    { label: "Points", value: club.points },
  ];

  return (
    <article className="club-card">
      <div className="club-card__top">
        <ClubCrest
          className="club-card__crest"
          src={club.crestUrl}
          name={club.displayName}
        />
        <div className="club-card__top-right">
          {tag && <span className="club-card__tag">{tag}</span>}
          <ChevronIcon className="club-card__chevron" aria-hidden />
        </div>
      </div>

      <div className="club-card__info">
        {/* The link covers the whole card; a shorter name when this one doesn't fit */}
        <h3 className="club-card__name">
          <Link className="club-card__link" to={to} viewTransition>
            <FittedName
              className="club-card__name-text"
              name={name}
              shortNames={shortClubNames(club).filter(
                (shortName) => shortName.length < name.length,
              )}
              title={club.displayName}
            />
          </Link>
        </h3>
        <p className="club-card__seasons">
          {seasonsInLeague} of {TOTAL_SEASONS} seasons
        </p>
      </div>

      {/* dt = label, dd = value; CSS shows the value first */}
      <dl className="club-card__stats">
        {stats.map(({ label, value }) => (
          <div key={label} className="club-card__stat">
            <dt className="club-card__stat-label">{label}</dt>
            <dd className="club-card__stat-value">{value}</dd>
          </div>
        ))}
      </dl>

      <FormBadges className="club-card__form" results={form} />
    </article>
  );
}
