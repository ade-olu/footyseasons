import { Link } from "react-router-dom";
import { ChevronRight as ArrowRightIcon } from "reicon-react";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import { getLeagueName, type LeagueCode } from "@/data/leagues";
import { clubPath } from "@/features/clubs/utils/clubPage";
import { seasonLabel } from "@/utils/season";
import "./NoSeason.scss";

// Props for the NoSeason component: the league, the season the club missed,
// the club and the season to link to
type NoSeasonProps = {
  league: LeagueCode;
  season: number;
  club: { clubId: number; displayName: string };
  linkSeason: number;
};

// Card for a season the club wasn't in the league, linking to another
export default function NoSeason({
  league,
  season,
  club,
  linkSeason,
}: NoSeasonProps) {
  return (
    <SectionCard className="no-season">
      <SectionHeader
        title={`No ${seasonLabel(season)} season for ${club.displayName}`}
        description={`They weren't in the ${getLeagueName(league)} that season, so there are no results or squad to show.`}
      />
      <Link
        className="no-season__link"
        to={clubPath(league, club, linkSeason)}
      >
        Go to {seasonLabel(linkSeason)}
        <ArrowRightIcon className="no-season__link-icon" aria-hidden />
      </Link>
    </SectionCard>
  );
}
