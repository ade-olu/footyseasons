import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useSeasonData } from "@/api/seasonData";
import ChartLine from "@/components/ui/ChartLine/ChartLine";
import ChartTooltip from "@/components/ui/ChartTooltip/ChartTooltip";
import SectionCard from "@/components/ui/SectionCard/SectionCard";
import SectionHeader from "@/components/ui/SectionHeader/SectionHeader";
import Skeleton from "@/components/ui/Skeleton/Skeleton";
import type { LeagueCode } from "@/data/leagues";
import { getTableName } from "@/data/tableNames";
import { useChartScrub, type ScrubOptions } from "@/hooks/useChartScrub";
import { useEasedValues } from "@/hooks/useEasedValues";
import { useTapOutside } from "@/hooks/useTapOutside";
import { cx } from "@/utils/cx";
import { countLabel } from "@/utils/plural";
import { getPositionByRound } from "@/utils/positionByRound";
import "./TitleRace.scss";

// Props for the TitleRace component: the selected league and season start year
type TitleRaceProps = {
  league: LeagueCode;
  season: number;
};

const TITLE = "Title race";
const DESCRIPTION = "Points after every matchweek for the title contenders.";

// The top 3, each with its line colour
const PLACES = ["first", "second", "third"];

// Points between gridlines
const TICK = 30;

// Least room between the totals at the lines' ends, in rem
const TOTAL_GAP = 1.25;

// Matchweek labels under the lines; phones show only 1, 20 and the last
function axisRounds(total: number) {
  const rounds = [1, 10, 20, 30].filter((round) => round <= total - 4);
  return [...rounds, total].map((round) => ({
    round,
    wide: round === 10 || round === 30,
  }));
}

// The top 3's points after every matchweek, as one line each
export default function TitleRace({ league, season }: TitleRaceProps) {
  const { data, isError } = useSeasonData(league, season);
  const [active, setActive] = useState<number | null>(null);
  // The last round shown, kept while its tooltip fades out
  const [shownRound, setShownRound] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGSVGElement>(null);
  const scrub = useChartScrub();

  // A tap anywhere else closes the tooltip
  useTapOutside(plotRef, active !== null, () => setActive(null));

  const standings = data?.standings.standings ?? [];
  const contenders = standings.slice(0, PLACES.length);
  const points = data
    ? contenders.map((club) =>
        getPositionByRound(data.matches, standings, club.clubId).map(
          (round) => round.points,
        ),
      )
    : [];
  const rounds = points[0]?.length ?? 0;

  // The scale, in whole gridlines, from 0 (or below, after a deduction)
  const all = points.flat();
  const max = Math.max(TICK, Math.ceil(Math.max(0, ...all) / TICK) * TICK);
  const min = Math.min(0, Math.floor(Math.min(0, ...all) / TICK) * TICK);
  const yOf = (value: number) => (max - value) / (max - min);
  const eased = useEasedValues(all.map(yOf), String(rounds));
  const lineYs = (place: number) =>
    eased.slice(place * rounds, (place + 1) * rounds);

  const legend = (
    <ul className="title-race__legend" aria-busy={!data}>
      {data
        ? contenders.map((club, place) => (
            <li key={club.clubId} className="title-race__key">
              <span
                className={cx(
                  "title-race__dot",
                  `title-race__dot--${PLACES[place]}`,
                )}
              />
              {club.displayName}
            </li>
          ))
        : PLACES.map((place) => (
            <li key={place} className="title-race__key">
              <Skeleton width="7em" />
            </li>
          ))}
    </ul>
  );

  const header = (description: string) => (
    <div className="title-race__header">
      <SectionHeader title={TITLE} description={description} />
      {legend}
    </div>
  );

  if (!data && !isError) {
    return (
      <SectionCard className="title-race">
        {header(DESCRIPTION)}
        <Skeleton shape="block" className="title-race__skeleton" />
      </SectionCard>
    );
  }

  if (!data || rounds === 0) {
    return (
      <SectionCard className="title-race">
        <SectionHeader
          title={TITLE}
          description={
            data ? "No matches played yet." : "Couldn't load the matches."
          }
        />
      </SectionCard>
    );
  }

  const total = Math.max(...data.matches.map(({ matchday }) => matchday));

  // Where a round sits, as 0 to 1 across the plot
  const xOf = (round: number) => (round - 1) / Math.max(total - 1, 1);
  const at = (x: number, y: number) =>
    ({ "--x": x, "--y": y }) as CSSProperties;

  const ticks: number[] = [];
  for (let value = min; value <= max; value += TICK) ticks.push(value);

  // Each total sits beside its line's end, pushed down from the one above
  // when they'd overlap
  const ends = contenders
    .map((club, place) => ({ club, place, y: lineYs(place)[rounds - 1] }))
    .sort((a, b) => a.y - b.y);
  const totalTop = (index: number) =>
    `max(${ends
      .slice(0, index + 1)
      .map(
        ({ y }, above) =>
          `calc(var(--top) + var(--range) * ${y} + ${(index - above) * TOTAL_GAP}rem)`,
      )
      .join(", ")})`;

  // Lines and markers drawn 3rd to 1st, so the leader's sit on top
  const drawOrder = [...contenders.keys()].reverse();

  // The clubs at the open round, most points first
  const shown = shownRound ?? rounds;
  const standingsAt = contenders
    .map((club, place) => ({ club, place, value: points[place][shown - 1] }))
    .sort((a, b) => b.value - a.value || a.place - b.place);
  const shownX = xOf(shown);

  const show = (round: number) => {
    setActive(round);
    setShownRound(round);
  };

  // The round nearest the pointer, among those played
  const roundAt = (clientX: number) => {
    const box = lineRef.current!.getBoundingClientRect();
    const round = Math.round(((clientX - box.left) / box.width) * (total - 1));
    return Math.min(Math.max(round + 1, 1), rounds);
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
    const current = active ?? rounds;
    const next = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 1,
      End: rounds,
    }[event.key];
    if (event.key === "Escape") setActive(null);
    if (next === undefined) return;
    event.preventDefault();
    show(Math.min(Math.max(next, 1), rounds));
  };

  const tableName = (club: (typeof contenders)[number]) =>
    getTableName(club.clubId, club.displayName);

  return (
    <SectionCard className="title-race">
      {header(DESCRIPTION)}
      <div
        ref={plotRef}
        className="title-race__plot"
        tabIndex={0}
        aria-label={`${TITLE}. Use the arrow keys to read each matchweek.`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={(event) => scrub.down(event, touch)}
        onPointerUp={() => scrub.up(touch)}
        onPointerCancel={() => scrub.cancel(touch)}
        data-no-drawer-swipe
        onKeyDown={handleKeyDown}
        onBlur={() => setActive(null)}
      >
        {ticks.map((value) => (
          <div key={value} aria-hidden>
            <div className="title-race__gridline" style={at(0, yOf(value))} />
            <span className="title-race__scale" style={at(0, yOf(value))}>
              {value}
            </span>
          </div>
        ))}

        {axisRounds(total).map(({ round, wide }) => (
          <span
            key={round}
            className={cx(
              "title-race__round",
              wide && "title-race__round--wide",
              round === 1 && "title-race__round--first",
              round === total && "title-race__round--last",
            )}
            style={at(xOf(round), 0)}
            aria-hidden
          >
            MW {round}
          </span>
        ))}

        {/* Through the open round, under the lines; stays so it can fade out */}
        {shownRound !== null && (
          <div
            className={cx(
              "title-race__guide",
              active === null && "title-race__guide--hidden",
            )}
            style={at(shownX, 0)}
            aria-hidden
          />
        )}

        {drawOrder.map((place) => (
          <ChartLine
            key={contenders[place].clubId}
            ref={place === 0 ? lineRef : undefined}
            className={cx(
              "title-race__line",
              `title-race__line--${PLACES[place]}`,
            )}
            lines={[
              lineYs(place)
                .map((y, i) => `${i},${y}`)
                .join(" "),
            ]}
            width={Math.max(total - 1, 1)}
          />
        ))}

        {ends.map(({ club, place, y }, index) => (
          <div key={club.clubId} aria-hidden>
            <span
              className={cx(
                "title-race__end",
                `title-race__end--${PLACES[place]}`,
              )}
              style={at(xOf(rounds), y)}
            />
            <span
              className="title-race__total"
              style={{ top: totalTop(index) }}
            >
              {points[place][rounds - 1]}
            </span>
          </div>
        ))}

        {/* Stays after the pointer leaves, so it can fade out */}
        {shownRound !== null && (
          <>
            {drawOrder.map((place) => (
              <span
                key={contenders[place].clubId}
                className={cx(
                  "title-race__marker",
                  `title-race__marker--${PLACES[place]}`,
                  active === null && "title-race__marker--hidden",
                )}
                style={at(shownX, lineYs(place)[shown - 1])}
                aria-hidden
              />
            ))}
            <ChartTooltip
              className={cx(
                "title-race__tooltip",
                shownX > 0.5 && "title-race__tooltip--left",
              )}
              style={at(shownX, 0)}
              title={`Matchweek ${shown}`}
              above={false}
              hidden={active === null}
              x={shownX}
            >
              {standingsAt.map(({ club, place, value }) => (
                <span key={club.clubId} className="title-race__row">
                  <span
                    className={cx(
                      "title-race__dot",
                      "title-race__dot--small",
                      `title-race__dot--${PLACES[place]}`,
                    )}
                  />
                  <span>{tableName(club)}</span>
                  <span className="title-race__points">{value} pts</span>
                </span>
              ))}
            </ChartTooltip>
          </>
        )}

        {/* Read out what the tooltip shows */}
        <span className="title-race__live" aria-live="polite">
          {active !== null &&
            `Matchweek ${shown}: ${standingsAt
              .map(
                ({ club, value }) =>
                  `${tableName(club)} ${countLabel(value, "point")}`,
              )
              .join(", ")}.`}
        </span>
      </div>
    </SectionCard>
  );
}
