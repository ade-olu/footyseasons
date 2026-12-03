import { useLayoutEffect, useRef, useState, type ComponentType } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import Navbar from "./components/layout/Navbar/Navbar";
import "./styles/App.scss";
import Sidebar from "./components/layout/Sidebar/Sidebar";
import LoadError from "./components/ui/LoadError/LoadError";
import type { LeagueCode } from "./data/leagues";
import { PAGES, type LeaguePagePath } from "./data/pages";
import { useDrawerSwipe } from "./hooks/useDrawerSwipe";
import { useSelection } from "./hooks/useSelection";
import OverviewPage from "./pages/OverviewPage/OverviewPage";
import StandingsPage from "./pages/StandingsPage/StandingsPage";
import MatchesPage from "./pages/MatchesPage/MatchesPage";
import PlayerStatsPage from "./pages/PlayerStatsPage/PlayerStatsPage";
import ClubsPage from "./pages/ClubsPage/ClubsPage";
import ClubPage from "./pages/ClubPage/ClubPage";
import AboutPage from "./pages/AboutPage/AboutPage";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";

// Each league page in PAGES and its component; a page missing here won't compile
const LEAGUE_PAGES: Record<
  LeaguePagePath,
  ComponentType<{ league: LeagueCode; season: number }>
> = {
  "": OverviewPage,
  "/standings": StandingsPage,
  "/matches": MatchesPage,
  "/player-stats": PlayerStatsPage,
  "/clubs": ClubsPage,
};

function App() {
  // Selected league and season, read from and written to the URL
  const { league, season, isLeaguePage, setLeague, setSeason, pathTo } =
    useSelection();
  // Sidebar drawer below laptop width
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { pathname, state } = useLocation();
  // The navbar's title on pages without a league; none on the 404 page
  const pageName = isLeaguePage
    ? undefined
    : PAGES.find((page) => page.path === pathname)?.name;
  const navigationType = useNavigationType();
  // Tab links keep the scroll
  const keepScroll = (state as { keepScroll?: boolean } | null)?.keepScroll;

  // Start each new page at the top, before it's painted (and captured for the
  // crossfade); Back and Forward keep the browser's scroll
  useLayoutEffect(() => {
    if (navigationType !== "POP" && !keepScroll) window.scrollTo(0, 0);
  }, [pathname, navigationType, keepScroll]);

  function closeMenu() {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  // Swipe right to open the drawer, left to close it
  useDrawerSwipe(isMenuOpen, () => setIsMenuOpen(true), closeMenu);

  return (
    <div className="app">
      {/* Sidebar section */}
      <Sidebar
        selectedLeague={league}
        selectedSeason={season}
        isLeaguePage={isLeaguePage}
        onSelectLeague={setLeague}
        pathTo={pathTo}
        isOpen={isMenuOpen}
        onClose={closeMenu}
      />
      {/* Main content section */}
      <main className="app__main">
        {/* Navbar section */}
        <Navbar
          showSelection={isLeaguePage}
          title={pageName}
          selectedLeague={league}
          selectedSeason={season}
          onSelectSeason={setSeason}
          menuButtonRef={menuButtonRef}
          isMenuOpen={isMenuOpen}
          onOpenMenu={() => setIsMenuOpen(true)}
        />
        {/* Page content */}
        <section className="app__content">
          <Routes>
            {/* Home goes to the selected league's Overview */}
            <Route path="/" element={<Navigate to={pathTo("")} replace />} />
            {/* About page route */}
            <Route path="/about" element={<AboutPage />} />
            {/* League pages, e.g. /premier-league/standings; unknown ones 404 */}
            <Route
              path="/:league"
              element={isLeaguePage ? <Outlet /> : <NotFoundPage />}
            >
              {Object.entries(LEAGUE_PAGES).map(([path, Page]) => {
                const element = <Page league={league} season={season} />;
                // Overview is the league's index route
                return path === "" ? (
                  <Route key="overview" index element={element} />
                ) : (
                  <Route key={path} path={path.slice(1)} element={element} />
                );
              })}
              {/* A club's page or one of its tabs */}
              <Route
                path="clubs/:clubId/:slug?/:tab?"
                element={<ClubPage league={league} season={season} />}
              />
            </Route>
            {/* 404 page route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </section>
        {/* Retry bar when part of the page failed to load */}
        <LoadError />
      </main>
    </div>
  );
}

export default App;
