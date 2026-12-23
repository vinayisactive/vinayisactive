"use client"

import { BaseEdge, getBezierPath, type Edge, type EdgeProps } from "@xyflow/react"

/** When the line at this step starts drawing. */
const drawDelay = (step: number) => 600 + step * 450;

/** When a card should show up: as the line into it (step) is nearly drawn. */
export const arrivalDelay = (step: number) => drawDelay(step) + 600;

export type GrowEdgeType = Edge<{
  /** Distance from the intro: lines draw themselves outward in this order. */
  step: number;
  /** Marks the line into the current job: a soft light keeps drifting along it. */
  live?: boolean;
}, "grow">;

// Faint dashes of shrinking length, stacked on one centre: together they fade out softly at both ends.
const LIGHT_LAYERS = [0.8, 0.9, 0.78, 0.66, 0.54, 0.42, 0.3, 0.18];

/** A curve that draws itself once on load, then stays still unless it is `live`. */
export function GrowEdge({ data, ...props }: EdgeProps<GrowEdgeType>) {
  const [path] = getBezierPath({ ...props, curvature: 0.35 });
  const delay = drawDelay(data?.step ?? 0);

  return (
    <>
      <BaseEdge path={path} pathLength={1} className="grow-edge" style={{ animationDelay: `${delay}ms` }} />
      {data?.live && (
        // Held back until the line is drawn, so the glow never hangs in mid-air.
        <g className="live-group" style={{ animationDelay: `${arrivalDelay(data.step)}ms` }}>
          {LIGHT_LAYERS.map((length, i) => (
            <path
              key={length}
              d={path}
              pathLength={1}
              fill="none"
              className={i === 0 ? "live-light live-halo" : "live-light"}
              style={{ "--length": `${length}px`, animationDelay: `${delay + 1000}ms` } as React.CSSProperties}
            />
          ))}
        </g>
      )}
    </>
  );
}
