import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useSeasonData } from "@/api/seasonData";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import type { LeagueCode } from "@/data/leagues";
import { getTableName } from "@/data/tableNames";
import { TABLE_PLACES } from "@/data/tablePlaces";
import ChartLine from "@/features/clubs/components/ChartLine/ChartLine";
import ChartMarker from "@/features/clubs/components/ChartMarker/ChartMarker";
import ChartTooltip from "@/features/clubs/components/ChartTooltip/ChartTooltip";
import {
  useChartScrub,
  type ScrubOptions,
} from "@/features/clubs/hooks/useChartScrub";
import { useEasedValues } from "@/features/clubs/hooks/useEasedValues";
import { useTapOutside } from "@/features/clubs/hooks/useTapOutside";
import { ordinal } from "@/features/clubs/utils/clubDirectory";
import { possessive } from "@/features/clubs/utils/clubPage";
import {
  getPositionByRound,
  type RoundPosition,
} from "@/features/clubs/utils/positionByRound";
import { seasonLabel } from "@/utils/season";
import { cx } from "@/utils/cx";
import { countLabel } from "@/utils/plural";
import "./PositionChart.scss";

// Props for the PositionChart component: the selected league, season and club,
// plus a class for its phone tab
type PositionChartProps = {
  league: LeagueCode;
  season: number;
  clubId: number;
  className?: string;
};

const TITLE = "Position by matchweek";

// Room either side of the line for the tooltip to line up with a 28px marker
const MARKER_OVERHANG = 14;

// "Top of the table for 31 of 38 rounds.", or the highest and lowest places
function summary(rounds: RoundPosition[]) {
  const positions = rounds.map(({ position }) => position);
  const top = positions.filter((position) => position === 1).length;
  const highest = Math.min(...positions);
  const lowest = Math.max(...positions);

  if (top === rounds.length) return "Top of the table after every round.";
  if (top > 0) return `Top of the table for ${top} of ${rounds.length} rounds.`;
  if (highest === lowest) return `${ordinal(highest)} after every round.`;
  return `Highest ${ordinal(highest)}, lowest ${ordinal(lowest)}.`;
}

// "18 Apr"
const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

// "Matchweek 33 · 18 Apr", without a date when the club had no match
function roundLine({ round, match }: RoundPosition) {
  const date = match ? ` · ${shortDate.format(new Date(match.utcDate))}` : "";
  return `Matchweek ${round}${date}`;
}

// "6th, 3 points"
function placeLine({ position, points }: RoundPosition) {
  return `${ordinal(position)}, ${countLabel(points, "point")}`;
}

// "Man United 0–1 Arsenal"
function matchLine({ match }: RoundPosition) {
  if (!match) return "No match this round";
  const home = getTableName(match.homeClubId, match.homeClubDisplayName);
  const away = getTableName(match.awayClubId, match.awayClubDisplayName);
  return `${home} ${match.homeGoals}–${match.awayGoals} ${away}`;
}

// The first place of the bottom relegation run (Elche's 13th isn't a zone)
function relegationStart(league: LeagueCode, season: number, clubs: number) {
  const places = TABLE_PLACES[`${league}-${season}`]?.relegation ?? [];
  let start: number | null = null;
  for (let place = clubs; places.includes(place); place--) start = place;
  return start;
}

// Matchweek labels under the line; phones show only 1, 20 and the last
function axisRounds(total: number) {
  const rounds = [1, 10, 20, 30].filter((round) => round <= total - 4);
  return [...rounds, total].map((round) => ({
    round,
    wide: round === 10 || round === 30,
  }));
}

// A club's league position after every round, as a line on a fixed scale
export default function PositionChart({
  league,
  season,
  clubId,
  className,
}: PositionChartProps) {
  const { data, isError } = useSeasonData(league, season);
  const [active, setActive] = useState<number | null>(null);
  // The last round shown, kept while its tooltip fades out
  const [shownRound, setShownRound] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const scrub = useChartScrub();

  // Keeps the tooltip inside the line's ends, centred on its point where it fits
  useLayoutEffect(() => {
    const plot = plotRef.current;
    const line = lineRef.current;
    const tooltip = tooltipRef.current;
    if (!plot || !line || !tooltip || shownRound === null) return;

    const plotBox = plot.getBoundingClientRect();
    const lineBox = line.getBoundingClientRect();
    const x = parseFloat(tooltip.dataset.x ?? "0");
    const centre = lineBox.left - plotBox.left + x * lineBox.width;
    const width = tooltip.offsetWidth;
    const min = lineBox.left - plotBox.left - MARKER_OVERHANG;
    const max = lineBox.right - plotBox.left + MARKER_OVERHANG - width;
    tooltip.style.left = `${Math.min(Math.max(centre - width / 2, min), max)}px`;
  }, [shownRound]);

  // A tap anywhere else closes the tooltip
  useTapOutside(plotRef, active !== null, () => setActive(null));

  const club = data?.standings.standings.find((row) => row.clubId === clubId);
  const rounds = data
    ? getPositionByRound(data.matches, data.standings.standings, clubId)
    : [];
  const clubs = data?.standings.standings.length ?? 20;

  // Where a place sits, as 0 to 1 down the plot
  const yOf = (position: number) => (position - 1) / Math.max(clubs - 1, 1);
  const lineYs = useEasedValues(rounds.map(({ position }) => yOf(position)));

  if (!data && !isError) {
    return (
      <SectionCard className={className}>
        <SectionHeader title={TITLE} description={<Skeleton width="22em" />} />
        <Skeleton shape="block" className="position-chart__skeleton" />
      </SectionCard>
    );
  }

  if (!data || !club || rounds.length === 0) {
    const status = data
      ? "No matches played yet."
      : "Couldn't load the matches.";
    return (
      <SectionCard className={className}>
        <SectionHeader title={TITLE} description={status} />
      </SectionCard>
    );
  }

  const total = Math.max(...data.matches.map(({ matchday }) => matchday));
  const last = rounds[rounds.length - 1];
  const zoneStart = relegationStart(league, season, clubs);
  const showZone =
    zoneStart !== null &&
    rounds.some(({ position }) => position >= zoneStart);

  // Where a round sits, as 0 to 1 across the plot
  const xOf = (round: number) => (round - 1) / Math.max(total - 1, 1);
  const at = (x: number, y: number) =>
    ({ "--x": x, "--y": y }) as CSSProperties;

  const linePoints = lineYs.map((y, i) => `${i},${y}`).join(" ");
  const gridlines = [...new Set([1, 10, clubs])];
  const shown = shownRound === null ? undefined : rounds[shownRound - 1];

  // The fade's outline, from the line's highest point down to last place, and
  // on past the last round to the gridlines' end
  const fadeTop = Math.min(...lineYs);
  const fadeY = (y: number) =>
    `${((y - fadeTop) / Math.max(1 - fadeTop, 0.001)) * 100}%`;
  const fadeX = (x: number, runOn = "0px") =>
    `calc((100% - var(--run-on)) * ${x} + ${runOn})`;
  const fadeEnd = fadeX(xOf(lineYs.length), "var(--run-on)");
  const fadeShape = [
    ...lineYs.map((y, i) => `${fadeX(xOf(i + 1))} ${fadeY(y)}`),
    `${fadeEnd} ${fadeY(lineYs[lineYs.length - 1])}`,
    `${fadeEnd} 100%`,
    "0 100%",
  ].join(", ");

  // Rounds after the hovered one fade back, unless it's the latest
  const dimmed = active !== null && active < last.round;

  const show = (round: number) => {
    setActive(round);
    setShownRound(round);
  };

  // The round nearest the pointer, among those played
  const roundAt = (clientX: number) => {
    const box = lineRef.current!.getBoundingClientRect();
    const round = Math.round(((clientX - box.left) / box.width) * (total - 1));
    return Math.min(Math.max(round + 1, 1), rounds.length);
  };

  // Touch: sliding a finger scrubs through the rounds; a second tap on the
  // same round closes it
  const touch: ScrubOptions<number> = {
    pointAt: roundAt,
    active,
    shown: shownRound,
    show,
    close: () => setActive(null),
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse") show(roundAt(event.clientX));
    else scrub.move(event, touch);
  };
  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setActive(null);
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    const current = active ?? rounds.length;
    const next = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 1,
      End: rounds.length,
    }[event.key];
    if (event.key === "Escape") setActive(null);
    if (next === undefined) return;
    event.preventDefault();
    show(Math.min(Math.max(next, 1), rounds.length));
  };

  return (
    <SectionCard className={className}>
      <SectionHeader
        title={TITLE}
        description={`${possessive(club.displayName)} league position after every round of ${seasonLabel(season)}. ${summary(rounds)}`}
      />
      <div
        ref={plotRef}
        className={cx("position-chart", dimmed && "position-chart--dimmed")}
        style={shown && ({ "--dim-x": xOf(shown.round) } as CSSProperties)}
        tabIndex={0}
        aria-label={`${TITLE}. Use the arrow keys to read each round.`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={(event) => scrub.down(event, touch)}
        onPointerUp={() => scrub.up(touch)}
        onPointerCancel={() => scrub.cancel(touch)}
        data-no-drawer-swipe
        onKeyDown={handleKeyDown}
        onBlur={() => setActive(null)}
      >
        {/* Relegation zone, only for a club that was in it */}
        {showZone && (
          <div
            className="position-chart__zone"
            style={
              {
                "--top": yOf(zoneStart - 0.5),
                "--bottom": yOf(clubs + 0.5),
              } as CSSProperties
            }
            aria-hidden
          />
        )}

        <div
          className="position-chart__fade"
          style={{ "--top": fadeTop } as CSSProperties}
          aria-hidden
        >
          <div
            className="position-chart__fade-shape"
            style={{ clipPath: `polygon(${fadeShape})` }}
          />
        </div>

        {gridlines.map((place) => (
          <div key={place} aria-hidden>
            <div
              className="position-chart__gridline"
              style={at(0, yOf(place))}
            />
            <span className="position-chart__scale" style={at(0, yOf(place))}>
              {ordinal(place)}
            </span>
          </div>
        ))}

        {axisRounds(total).map(({ round, wide }) => (
          <span
            key={round}
            className={cx(
              "position-chart__round",
              wide && "position-chart__round--wide",
              round === 1 && "position-chart__round--first",
              round === total && "position-chart__round--last",
            )}
            style={at(xOf(round), 0)}
            aria-hidden
          >
            MW {round}
          </span>
        ))}

        <div className="position-chart__line-dim">
          <ChartLine
            ref={lineRef}
            className="position-chart__line"
            lines={[linePoints]}
            width={Math.max(total - 1, 1)}
          />
        </div>

        {/* The latest round, with its position */}
        <ChartMarker
          className="position-chart__marker position-chart__marker--latest"
          style={at(xOf(last.round), lineYs[last.round - 1])}
          accent
        >
          {last.position}
        </ChartMarker>

        {/* Stays after the pointer leaves, so it can fade out */}
        {shown && (
          <>
            <ChartMarker
              className="position-chart__marker"
              style={at(xOf(shown.round), lineYs[shown.round - 1])}
              accent={shown === last}
              active
              hidden={active === null}
            >
              {shown.position}
            </ChartMarker>
            <ChartTooltip
              ref={tooltipRef}
              className="position-chart__tooltip"
              style={at(xOf(shown.round), lineYs[shown.round - 1])}
              title={roundLine(shown)}
              summary={placeLine(shown)}
              detail={matchLine(shown)}
              above={yOf(shown.position) > 0.5}
              hidden={active === null}
              x={xOf(shown.round)}
            />
          </>
        )}

        {/* Read out what the tooltip shows */}
        <span className="position-chart__live" aria-live="polite">
          {active !== null &&
            shown &&
            `${roundLine(shown)}: ${placeLine(shown)}. ${matchLine(shown)}.`}
        </span>
      </div>
    </SectionCard>
  );
}
