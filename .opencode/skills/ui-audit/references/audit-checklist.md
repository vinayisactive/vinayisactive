# Audit Checklist

Work through the sections that apply to the surface. Each item is a question with a pass condition; when it fails, it becomes a finding with `file:line` evidence.

## 1. Accessibility and input

- **Contrast**: body text ≥ 4.5:1, large text (≥ 18.66px bold or 24px) ≥ 3:1, UI borders and icons ≥ 3:1. Check colored tags/badges and muted copy specifically.
- **Keyboard**: every action reachable by Tab, in a logical order, with no trap. Enter/Space activate. Escape closes overlays.
- **Focus**: `:focus-visible` is designed and always visible against the background. Never `outline: none` without a replacement.
- **Names**: icon-only controls have `aria-label`; images have meaningful `alt` or empty `alt` when decorative; links describe their destination.
- **Semantics**: real `button`/`a` elements, headings in order, landmarks (`main`, `nav`) present.
- **Touch targets**: ≥ 44×44px effective.
- **Zoom**: 200% zoom does not clip or overlap content.
- **Motion**: `prefers-reduced-motion` disables animated edges, ping dots and camera animation.
- **Forms**: labels tied to inputs, errors announced, autofill not broken.

## 2. Visual system and tokens

- **One scale per property**: shadow, radius, border, spacing. Any value that doesn't come from the scale is a finding.
- **No magic colors**: every color is either a token or carries meaning.
- **Primitive reuse**: the same object (card, pill, button) is built from the same primitive everywhere.
- **Hierarchy**: one primary element per view; if three things shout, none does.
- **Density**: whitespace is intentional and on the grid; nothing is padded "by eye".

## 3. Typography

- **Scale**: a small defined set of sizes, used consistently.
- **Role**: mono for chrome/labels, sans for prose - and the tokens actually render that.
- **Measure**: prose lines ~45-75 characters.
- **Legibility**: nothing essential below 12px; line-height appropriate (tight for display, ~1.5 for prose).
- **Fonts load correctly**: no FOUT with invisible text, no third-party import blocking render.

## 4. Layout and responsive

- **Smallest first**: 320/375px works without horizontal scroll or clipped content.
- **Fixed widths**: no node/panel wider than the viewport it must live in.
- **Viewport units**: `dvh` over `vh`; no `100vw` scrollbar overflow.
- **Reflow**: content wraps rather than shrinks to unreadable.
- **Overlap/z-index**: popovers, badges and handles stack correctly.
- **Zoom/pan surfaces**: nothing that must be interactive is hidden by the canvas transform.

## 5. Interaction states

For each interactive element: default, hover, focus-visible, active, disabled - plus loading, empty, error, and success where data is involved.

- **Affordance matches behavior**: a button does what it looks like it does.
- **Hover is never the only way**: mobile and keyboard users get the same actions.
- **Feedback**: every action has an observable result (no `alert()` as the primary mechanism).
- **Destructive actions** are distinguishable and confirmable.
- **No accidental destruction**: an idle visitor cannot permanently break the layout.

## 6. Motion

- Purpose: motion explains a relationship or a change - otherwise remove it.
- Duration: ~150-300ms for UI, longer only for camera moves.
- Reduced motion respected.
- Nothing animates continuously in the periphery without reason.

## 7. Content and copy

- Placeholder text, links or emails shipped? Any `example.com` is a finding.
- Labels and micro-copy are human, not `Submit`, `Click Here`, `Lorem`.
- Empty and error states say what happened and what to do next.
- Metadata: title and description are real, not duplicated.

## 8. Loading, performance and resilience

- Images sized (`sizes` for `fill`), no layout shift while fonts/calendars load.
- Third-party widgets (e.g. GitHub calendar) have a loading placeholder and a failure state.
- No obvious jank: large node graphs, animated edges, heavy re-renders.
- Works when fonts, network or APIs fail (graceful degradation).

## 9. Code health that leaks into the UI

- Shared defaults instead of duplicated style objects (`defaultEdgeOptions`, primitives).
- Typed node data; semantic ids.
- No mutation of state objects; effects clean up timers.
- Dead components/config either wired up or removed - dead UI code drifts from the live one.
- Third-party style overrides centralized, `!important` minimized.
