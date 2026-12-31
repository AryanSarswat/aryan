# Design: Aryan Sarswat

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial, built live by agents
- Shape: one scrolling page (hero, Career, Work, About, Skills, Writing, Contact); essays keep their own pages. Old routes like `#/work` scroll to their section.
- Theme: Trace (replaces Almanac): night by default, day as `.theme-light` from the switch in the dock, remembered between visits. Code-editor calm: blue-grey paper, one blue accent, amber for school spans, monospace for agent and file names only.
- Job: hire. Nav: section links in the bottom dock, beside the agents' live log; there is no top bar. Footer: the mast, back to top.

## Tokens
`src/styles/tokens.css` is the source of truth. The roles (night):
```css
@theme {
  --color-paper: #0f131a;  --color-paper-2: #141a23;  --color-paper-3: #1b222d;  --color-sheet: #151b24;
  --color-ink: #e7eaf0;  --color-ink-2: #c9ced8;  --color-muted: #8c95a4;
  --color-rule: #252c38;  --color-rule-2: #3a4352;
  --color-accent: #7fb0ff;  --color-accent-ink: #0c1320;  --color-focus: #a6c8ff;  --color-span: #e2a650;
  --font-display: "Geist";  --font-body: "Geist";  --font-outlier: "Geist Mono";
  --radius-pill: 4px;  --dock-h: 52px;
}
```
Agent colours: planner = accent, builder = ink, writer violet, tester green (per theme, in `globals.css`).

## Controls
- Primary: accent fill, accent-ink text, 48px height; secondary: ink outline, same size
- Response: anything pressable reacts within 220ms. Buttons light up and grow 4% on hover and shrink 3% when pressed; list rows fill edge to edge and nudge their title 6px. Hover styles apply only to pointers that hover, and reduced motion keeps the colour and drops the movement.
- On/off settings use `Switch` (sliding knob, `role="switch"`, applies at once), the one fully round control.
- Links: body face, accent underline on hover, never an arrow suffix

## Motion
- The set pieces: the agents' build, the Career flythrough (scroll-driven, 3D, filling the window behind the text), the Work ring (drag, inertia, snap). Everything else moves only in response to the reader.
- The build is on demand: each `[data-build]` part joins its agent's queue as it scrolls in (`src/lib/agentBuild.ts`). Writer types text, builder boxes blocks in and places 3D pieces (`data-built`), planner logs the plan, tester measures contrast and control names live, then reveals the section's signature.
- Once per page per session; reduced motion, Skip and repeat visits build instantly but still fill the log.
- The build should be seen: cursors travel 450ms and text writes for up to 1s. A part in view waits at most 1.8s for its agent (0.6s when that agent has a queue), then wipes in by itself in 400ms; it never plays twice.
- The flythrough is a place, not a backdrop: aurora over a grid valley, dust that streaks with scroll speed, and one lit trail joining the plates. Plates glow blue for work and amber for school, and dissolve before the camera passes them, the stage dims behind the text, and the camera leans slightly with the mouse.
- 3D runs only at 60rem+ with motion allowed and WebGL2, and loads a screen before it is needed; otherwise the HTML lists show.

## Page rules
- The hero carries the role, one sentence and three buttons, and is only as tall as they need, so Career starts on the first screen. No figures here; they live in Career and Work. A hairline frame holds it: role and time above, headline below.
- Career reads newest first. The Work ring always lists every project by name below it.
- Pointer targets are at least 24px, 44px for standalone controls on phones.
- One container (`--container`, `--gutter`), one rule weight per seam, no cards, no shadows.
- Sections are `<section id class="page-section">` with a `page-head` h2 at display size; items inside are h3.
- Every built part carries `data-agent`, and its file comes from the nearest `data-src`, so blame labels name who built it and where its content lives.
- Labels are body-face at `--text-sm`, sentence case; figures in Geist Mono with tabular numerals.
