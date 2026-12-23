"use client"

import { useEffect, useState } from "react"

/** Experiment: the last few active days, stacked beside the GitHub card, branching off one trunk. */

export type ActiveDay = { date: string; count: number; level: number };

const COUNT = 3;
// The calendar's own light-theme greens, so each card matches its square.
const LEVEL_COLORS = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
const STEP_MS = 420;
// Card height and space between cards; then how far right the lines reach, where the trunk runs, and its bend.
const WIDE = { row: 44, gap: 20, reach: 64, trunk: 28, bend: 16, chips: 252 };
// Phones and tablets: tighter, so the days peek in from the right edge of the screen.
const SMALL = { row: 30, gap: 8, reach: 29, trunk: 14, bend: 7, chips: 130 };
const TOP = 4; // the trunk leaves the graph card near its top
/** How far the compact timeline sticks out past its card. */
export const COMPACT_TIMELINE_WIDTH = SMALL.reach + SMALL.chips;

// Dates are plain calendar days, so format them in UTC to avoid shifting by a day.
const formatDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** The most recent days with any activity, oldest first. */
export function useActiveDays(username: string) {
  const [days, setDays] = useState<ActiveDay[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    // The same source as the calendar. It includes private work, as a count per day and nothing more.
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() as Promise<{ contributions: ActiveDay[] }> : null))
      .then((result) => {
        if (result) setDays(result.contributions.filter((day) => day.count > 0).slice(-COUNT));
      })
      .catch(() => {}); // down or offline: there is simply no timeline
    return () => controller.abort();
  }, [username]);

  return days;
}

export function ActivityTimeline({ days, onHover, compact = false }: { days: ActiveDay[]; onHover: (date: string | null) => void; compact?: boolean }) {
  const { row, gap, reach, trunk, bend, chips } = compact ? SMALL : WIDE;
  const height = days.length * (row + gap) - gap;
  const delay = (index: number, extra = 0) => ({ animationDelay: `calc(var(--appear, 0ms) + ${500 + index * STEP_MS + extra}ms)` });

  // Wide: part of the node, its width held while loading so the canvas is fitted with room for it.
  // Compact: hung outside the node, so the view is framed exactly as if it were not there.
  return (
    <div className={compact ? "absolute bottom-0 left-full top-9 flex items-center" : "flex w-[316px] shrink-0 items-center self-center"}>
      {days.length > 0 && (
        // Each path runs from the card down the shared trunk to its day; the last one bends in instead of branching.
        <svg aria-hidden="true" width={reach} height={height} className="shrink-0 overflow-visible">
          {days.map((day, index) => {
            const y = row / 2 + index * (row + gap);
            const start = `M 0 ${TOP} H ${trunk - bend} Q ${trunk} ${TOP} ${trunk} ${TOP + bend}`;
            const end = index === days.length - 1 && index > 0
              ? `V ${y - bend} Q ${trunk} ${y} ${trunk + bend} ${y} H ${reach}`
              : `V ${y} H ${reach}`;
            return (
              <path
                key={day.date}
                d={`${start} ${end}`}
                pathLength={1}
                fill="none"
                stroke="var(--edge)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="grow-edge"
                style={delay(index)}
              />
            );
          })}
        </svg>
      )}
      <ol aria-label="Recent GitHub activity, newest last" className="flex shrink-0 flex-col" style={{ width: chips, gap }}>
        {days.map((day, index) => {
          const latest = index === days.length - 1;

          return (
            <li key={day.date} style={{ height: row }}>
              <div
                tabIndex={0}
                onPointerEnter={() => onHover(day.date)}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(day.date)}
                onBlur={() => onHover(null)}
                className={`drop float-low flex h-full w-full items-center ${compact ? "gap-2 px-2" : "gap-2.5 px-3"} ${latest ? "bg-black text-white" : "bg-white text-black"}`}
                style={delay(index, 500)}
              >
                <span aria-hidden="true" className={`${compact ? "h-2.5 w-2.5 rounded-xs" : "h-3.5 w-3.5 rounded-sm"} shrink-0`} style={{ background: LEVEL_COLORS[day.level] }} />
                <time dateTime={day.date} className={`flex-1 whitespace-nowrap font-mono font-bold ${compact ? "text-xs" : "text-sm"}`}>{formatDay.format(new Date(day.date))}</time>
                <span className={`text-xs tabular-nums ${latest ? "text-gray-300" : "text-gray-500"}`}>{day.count}
                  {/* The narrow cards show the number alone; screen readers still hear what it counts. */}
                  <span className={compact ? "sr-only" : undefined}> {day.count === 1 ? "contribution" : "contributions"}</span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  )
}
