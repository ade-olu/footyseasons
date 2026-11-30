import { useState } from "react";
import { CupStar as TrophyIcon } from "reicon-react";
import { User as UserIcon } from "reicon-react"; // Placeholder shown when there's no photo
import ClubCrest from "@/components/ui/ClubCrest/ClubCrest";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import "./AwardCard.scss";

// Club the winner played (or managed) for
type AwardClub = {
  name: string;
  crestUrl: string | null;
};

// Props for the AwardCard component: the award, its winner and the stats line in the green pill
type AwardCardProps = {
  award: string;
  winner: string;
  club: AwardClub;
  stats: string;
  photoUrl?: string | null; // Person icon when missing or broken
};

// The card in skeletons while the awards load
export function AwardCardSkeleton() {
  return (
    <article className="award-card" aria-hidden="true">
      <p className="award-card__award">
        <TrophyIcon className="award-card__award-icon" weight="Filled" />
        <Skeleton width="10em" />
      </p>
      <div className="award-card__body">
        <div className="award-card__details">
          <div className="award-card__winner">
            <p className="award-card__name">
              <Skeleton width="8em" />
            </p>
            <p className="award-card__club">
              <Skeleton shape="circle" className="award-card__crest-skeleton" />
              <span className="award-card__club-name">
                <Skeleton width="7em" />
              </span>
            </p>
          </div>
          <p className="award-card__stats">
            <Skeleton width="7em" />
          </p>
        </div>
        <div className="award-card__photo" />
      </div>
    </article>
  );
}

// Dark card showing one season award winner
export default function AwardCard({
  award,
  winner,
  club,
  stats,
  photoUrl,
}: AwardCardProps) {
  // Photo that failed to load
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  return (
    <article className="award-card">
      <h3 className="award-card__award">
        <TrophyIcon className="award-card__award-icon" weight="Filled" aria-hidden />
        {award}
      </h3>
      <div className="award-card__body">
        <div className="award-card__details">
          <div className="award-card__winner">
            <p className="award-card__name" title={winner}>
              {winner}
            </p>
            <p className="award-card__club">
              <ClubCrest
                className="award-card__crest"
                src={club.crestUrl}
                name={club.name}
                onDark
              />
              <span className="award-card__club-name" title={club.name}>
                {club.name}
              </span>
            </p>
          </div>
          <p className="award-card__stats">{stats}</p>
        </div>
        <div className="award-card__photo">
          {photoUrl && failedUrl !== photoUrl ? (
            <img
              className="award-card__photo-img"
              src={photoUrl}
              alt={winner}
              loading="lazy"
              onError={() => setFailedUrl(photoUrl)}
            />
          ) : (
            <UserIcon className="award-card__photo-icon" aria-hidden />
          )}
        </div>
      </div>
    </article>
  );
}
