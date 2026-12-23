# AGENTS.md

## Project

Personal portfolio site for Vinay Chaudhary, rendered as a single interactive node graph: the home page is a full-screen [React Flow](https://reactflow.dev) (`@xyflow/react`) canvas whose custom nodes hold the intro card, experience cards, GitHub calendar, and social links.

Stack: Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 (via `@tailwindcss/postcss`, no Tailwind config file)

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)
- There is no test suite.

## Layout

- `app/` — App Router entry: `page.tsx` (client component mounting the canvas), `layout.tsx`, `globals.css`
- `components/react-flow-canvas/react-flow-canvas.tsx` — the canvas: node/edge state, click-to-focus, nav panel (read-only: no editor)
- `components/nodes/home-nodes/home-nodes.tsx` — custom node components and the `nodeTypes` map
- `components/nodes/home-nodes/home-nodes-config.ts` — node positions and edges data (desktop and mobile variants)
- `hooks/use-media-query.ts` — media query hook; switches the canvas between desktop and mobile layouts and disables camera motion
- `static/graph-bg.ts` — unused backgrounds; the canvas backdrop is `components/react-flow-canvas/depth-background.tsx`
- `public/` — images (pfp and company logos)

Path alias: `@/*` maps to the repo root.

## Conventions

- **No on-canvas editor**: the public site is read-only. Change positions by hand in `home-nodes-config.ts`; do not add server actions that write files.
- **Node ids are referenced elsewhere**: nav/focus logic in `react-flow-canvas.tsx` hardcodes `git`, `twitter` and `e3`. Renaming a node id means updating those too.
- **Visual style**: monochrome with depth in three layers: a dim canvas that lags the camera (`depth-background.tsx`), soft gray curves (no dots or arrows), and white cards floating above. Use `.float` for cards (`.float-lift` for hover) and `.float-low` for pills, from `globals.css`; no hard borders or offset shadows.
- **Graph layout**: a left-to-right workflow. Lines leave a card on the right (`out`) and enter on the left (`in`), never from top or bottom, except on phones and tablets (below `lg`), which put socials (X, GitHub) on their own lines above the intro, and projects and experience in a column each below it. Every line there is wavy except the links between job cards, which are straight (shared column centre, `next`/`prev` ports). Details open in `DetailSheet`. Job cards share the same top `y` and keep their natural heights; single lines join side midpoint to side midpoint, so they curve. Edges use the `grow` type (`grow-edge.tsx`), which draws them once on load; each card fades in as its line arrives (`withArrival`, opacity and blur only so port positions measure correctly). Only the line into the current job is `live` (a slow green light); keep it the sole looping motion on the lines.
- Client components start with `"use client"`.
