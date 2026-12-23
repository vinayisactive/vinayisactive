---
name: ui-design-system
description: The visual language, tokens and component conventions of the vinayisactive portfolio UI (Next.js + React Flow node canvas). Use whenever you touch UI in this repo - styling a component, adding or editing a node, adjusting the canvas, spacing, typography, shadows, colors, motion - or when reviewing visual consistency, even if the request never mentions a design system.
---

# UI Design System

This repo has a strong visual point of view and no formal token layer yet. Your job is to keep the language coherent as it grows: every value you add should either reuse an existing pattern or introduce a deliberate, named one.

Think like a design-systems engineer, not a page builder. Fewer elements, stronger hierarchy, primitives before pages, states designed before decoration.

## The language

Soft monochrome with depth, diagram-first:

- Ink on paper. Black `#000` and white `#fff` carry the design; color is reserved for meaning (status dots, tags, links).
- Three layers: dim parallax canvas (far), soft gray left-to-right curves (middle), floating white cards (near).
- Soft layered shadows through `.float` and `.float-low` in `app/globals.css`; hairline borders, never hard black ones.
- Radius: 16px cards, 12px pills and chrome, 8px inside cards.
- Monospace-forward for labels, pills and chrome; sans for prose.
- Motion is sparse and mechanical: edges draw themselves once on load, then stay still, the camera moves on focus. Nothing bounces.

## Tokens

De facto values today. When you touch one, converge on the canonical column:

| Token | Today | Canonical |
| --- | --- | --- |
| Card elevation | `.float` | `.float`, plus `.float-lift` for hover |
| Pill elevation | `.float-low` | `.float-low` |
| Hairline | `--hairline` | `1px solid var(--hairline)` |
| Canvas / dots / edges | `--canvas`, `--canvas-dot`, `--edge` | same |
| Ink / paper | `#000` / `#fff` | `#000` / `#fff` |
| Muted text | `gray-500` | `#6b7280` |
| Type scale | 10/12/14/16/18/24 | 12/14/16/18/24 (avoid 10px for anything read) |
| Spacing | mixed | 4pt grid: 4/8/12/16/24/32 |

Anything outside this table is a one-off: justify it or replace it.

## Component inventory

| Component | File | Notes |
| --- | --- | --- |
| `IntroductionNode` | `components/nodes/home-nodes/home-nodes.tsx` | Plain card, 580px (327px on phones), pfp on the right / below |
| `ExperienceNode` | same | 480px card (327px on phones), logo, dates in the header + bullet details |
| `ProjectNode` | same | 240px card; Live link and About toggle always visible |
| `GithubNode` | same | Contribution calendar + floating GitHub pill |
| `TwitterNode` | same | Black pill linking to X |
| Canvas chrome | `components/react-flow-canvas/react-flow-canvas.tsx` | Nav widget (bottom-right), `Controls`, editing toolbar |

## Files and data flow

```
home-nodes-config.ts ──► react-flow-canvas.tsx ──► home-nodes.tsx
  nodeData               read-only canvas           nodeTypes
  desktopNodes/Edges     nav panel
  mobileNodes/Edges
```

- `home-nodes-config.ts` is the single source of layout truth. There is no on-canvas editor; edit positions there by hand.
- `static/graph-bg.ts` holds the dot-grid background.
- Path alias `@/*` maps to the repo root.

## Making a UI change

1. Read `react-flow-canvas.tsx`, `home-nodes.tsx`, `home-nodes-config.ts` first. The UI is one integrated surface; a local fix that ignores the canvas usually regresses it.
2. Decide: reuse an existing recipe, extend one, or introduce a new primitive. Prefer reuse; if you introduce a primitive, give it a name and use it everywhere.
3. Implement on the smallest surface. Copy the class recipe of the closest existing component rather than inventing a near-duplicate.
4. If node positions changed: edit them by hand in `home-nodes-config.ts`.
5. Verify: `npm run dev`, check 1440px and 375px, tab through with the keyboard, then `npm run lint`.

## Adding a node type

1. Add its data type and component in `home-nodes.tsx`.
2. Register it in the `nodeTypes` map.
3. Render `<Ports />`; edges reference its ids via `sourceHandle`/`targetHandle`.
4. Add data to `nodeData` and entries to `desktopNodes` and `mobileNodes` (single 327px column shown below `md`; re-space it if card heights change).
5. If the id is referenced by the nav logic in `react-flow-canvas.tsx`, update those references.

## Rules

- Two elevations: `.float` and `.float-low`. If a new value is needed, add a token, not another arbitrary class.
- Interactive element ⇒ hover, focus-visible, active, disabled states; icon-only ⇒ `aria-label`.
- Color must mean something. Do not add a second accent color.
- Mono for chrome, sans for prose. Never 10px for content that must be read.
- Prefer `h-dvh` over `h-screen`; test at 375px before calling it done.
- Respect `prefers-reduced-motion`; animate relationships, not everything.
- Third-party overrides live in one place. `!important` only when the library leaves no alternative, and keep the pattern consistent.
- Never mutate node objects in state updaters; return new ones.

## Known drift to fix when nearby

- `--font-mono` maps to Geist Sans on purpose; change that one token in `app/globals.css` to give labels a mono face.
- Tablet widths (768-1023px) still use the desktop graph, zoomed far out.
