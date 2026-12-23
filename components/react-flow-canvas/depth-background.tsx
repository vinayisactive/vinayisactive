"use client"

import { useViewport } from "@xyflow/react"

/** How much of the camera's movement the backdrop follows. Below 1 it reads as farther away. */
const PARALLAX = 0.45;
const DOT_GAP = 26;

/** The far layer: dots that lag behind the cards when panning and zooming. */
export function DepthBackground() {
  const { x, y, zoom } = useViewport();
  const gap = DOT_GAP * zoom ** PARALLAX;

  return (
    <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none bg-(--canvas)">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, var(--canvas-dot) 1px, transparent 1.5px)",
          backgroundSize: `${gap}px ${gap}px`,
          backgroundPosition: `${x * PARALLAX}px ${y * PARALLAX}px`,
        }}
      />
      <div className="absolute inset-0 canvas-light" />
    </div>
  )
}
