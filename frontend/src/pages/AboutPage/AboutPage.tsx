import { ChevronRight as ArrowRightIcon } from "reicon-react";
import PageBanner from "@/components/ui/PageBanner/PageBanner";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import { LEAGUES } from "@/data/leagues";
import { PAGES, type LeaguePagePath } from "@/data/pages";
import { EARLIEST_SEASON, LATEST_SEASON } from "@/hooks/useSelection";
import { pageTitle } from "@/utils/pageTitle";
import { seasonLabel } from "@/utils/season";
import "./AboutPage.scss";

const PORTFOLIO_URL = "https://adeolu.dev";
const REPO_URL = "https://github.com/ade-olu/footyseasons";

// Each league page's tile text
const PAGE_DESCRIPTIONS: Record<LeaguePagePath, string> = {
  "": "Champion, awards, title race and final day.",
  "/standings": "The final table, with home, away and form views.",
  "/matches": "Every result, round by round, and the match of the season.",
  "/player-stats":
    "Season leaders and stats for every player.",
  "/clubs": "Every club’s results, league position, squad and trophies.",
};

// Each source links to its site
const SOURCES = [
  {
    name: "football-data.org",
    url: "https://www.football-data.org/",
    gives: "Results and tables from 2023/24.",
  },
  {
    name: "Understat",
    url: "https://understat.com/",
    gives:
      "Results and tables before 2023/24, and player stats with xG and xA.",
  },
  {
    name: "FotMob",
    url: "https://www.fotmob.com/",
    gives:
      "Player and manager photos, and defending and goalkeeping stats from 2016/17.",
  },
  {
    name: "Transfermarkt",
    url: "https://github.com/dcaribou/transfermarkt-datasets",
    gives: "Line-ups, formations, managers, birth dates, heights and values.",
  },
  {
    name: "FootyLogos",
    url: "https://footylogos.com/",
    gives: "Club crests.",
  },
  {
    name: "Wikipedia",
    url: "https://en.wikipedia.org/",
    gives: "Season awards, trophies, European places and points deductions.",
  },
];

const TOOLS = [
  "React",
  "TypeScript",
  "Vite",
  "SCSS",
  "TanStack Query",
  "Express",
  "SQLite",
  "Python",
  "Vercel",
  "Figma",
];

// Non-breaking spaces keep each league name on one line
const LEAGUE_NAMES = LEAGUES.map(({ name }) =>
  name.replaceAll(" ", " "),
);

// What the app covers, where its data comes from and how it's built
export default function AboutPage() {
  const leaguePages = PAGES.filter((page) => page.isLeaguePage);
  const leagues = `${LEAGUE_NAMES.slice(0, -1).join(", ")} and ${LEAGUE_NAMES.at(-1)}`;

  return (
    <>
      <title>{pageTitle("About")}</title>

      <PageBanner
        className="about-page__banner"
        title="Every season of the top 5 leagues"
        description={`Tables, results, player stats and club histories for the ${leagues}, from ${seasonLabel(EARLIEST_SEASON)} to today.`}
      />

      <SectionCard className="about-page__card">
        <SectionHeader
          title="What’s in it"
          description="Each page shows the league and season you pick."
        />
        <ul className="about-page__pages">
          {leaguePages.map(({ path, name, icon: Icon }) => (
            <li key={path} className="about-page__page">
              <span className="about-page__page-icon">
                <Icon aria-hidden />
              </span>
              <div>
                <h3 className="about-page__item-name">{name}</h3>
                <p className="about-page__page-description">
                  {PAGE_DESCRIPTIONS[path]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>

      <div className="about-page__row">
        <SectionCard className="about-page__card">
          <SectionHeader
            title="Data and credits"
            description="Where the numbers, photos and crests come from."
          />
          <ul className="about-page__sources">
            {SOURCES.map(({ name, url, gives }) => (
              <li key={name}>
                <a
                  className="about-page__item-name about-page__link"
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {name}
                </a>
                <p className="about-page__source-description">{gives}</p>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard className="about-page__card about-page__built">
          <SectionHeader
            title="How it’s built"
            description={
              <>
                Made by{" "}
                <a
                  className="about-page__link about-page__author"
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Tobi
                </a>{" "}
                with these tools.
              </>
            }
          />
          <ul className="about-page__tools">
            {TOOLS.map((tool) => (
              <li key={tool} className="about-page__tool">
                {tool}
              </li>
            ))}
          </ul>
          <a
            className="about-page__repo"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
          >
            View the code on GitHub
            <ArrowRightIcon className="about-page__repo-icon" aria-hidden />
          </a>
        </SectionCard>
      </div>

      <footer className="about-page__small-print">
        <p>
          FootySeasons is a non-commercial project, not affiliated with any
          league, club or data provider. Crests, photos and data belong to their
          owners.
        </p>
        <p>
          Covers {seasonLabel(EARLIEST_SEASON)} to {seasonLabel(LATEST_SEASON)}.
          No cookies, no tracking.
        </p>
      </footer>
    </>
  );
}
