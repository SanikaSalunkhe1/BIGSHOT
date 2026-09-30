# UI design system — Digital Apocalypse, quiet edition

## Contents

1. Visual principles and surface hierarchy
2. Color tokens
3. Typography
4. Spacing and grids
5. Shape, borders, shadows and layering
6. Responsive behavior
7. CSS foundation
8. Design acceptance rules

## 1. Visual principles

The poster supplies industrial atmosphere, green energy and silver contrast. The application supplies calm reading surfaces. Treat green as a signal, not a wallpaper color. Keep approximately 80% of a typical screen neutral, 15% secondary surfaces/text and at most 5% bright accent; these proportions are art-direction targets rather than pixel requirements.

No mandatory light mode in MVP. Dark mode is deliberately designed, not produced by inverting colors. Use slightly softened white for body text. Never reduce all text opacity to make a screen “cinematic”. Aesthetic restraint must not lower contrast.

Surface hierarchy: canvas → panel → raised/interactable surface → focus/selection. Landing may use art; gameplay and admin always have opaque panels. One prominent CTA per action region. Do not place large luminous boxes next to each other.

## 2. Color tokens

| Token | Value | Intended use |
| --- | --- | --- |
| `--bg-canvas` | `#0B100E` | Full page background |
| `--bg-panel` | `#121A16` | Main cards, question surface, header |
| `--bg-raised` | `#19231D` | Inputs, answer options, secondary cards |
| `--bg-hover` | `#223027` | Hover fill for neutral controls |
| `--bg-selected` | `#223E2A` | Selected answer/target background |
| `--text-primary` | `#E7EEE8` | Headings and body |
| `--text-secondary` | `#B3C0B7` | Descriptions and metadata |
| `--text-muted` | `#8D9F92` | Secondary labels; must still pass contrast |
| `--text-on-accent` | `#0B160D` | Text/icons on bright green button |
| `--accent` | `#8DDF7A` | Primary CTA and selected markers |
| `--accent-hover` | `#A4E995` | Primary hover |
| `--accent-pressed` | `#75CA62` | Primary active |
| `--accent-line` | `#3D7B49` | Decorative energy line, not body text |
| `--border-subtle` | `#2C3A30` | Nonessential separators |
| `--border-control` | `#667D6C` | Visible interactive input boundary |
| `--focus` | `#BCF4AB` | Keyboard focus ring |
| `--success` | `#8DDF7A` | Success icon + textual label |
| `--warning` | `#E5C779` | Short-time warning, recovery caution |
| `--danger` | `#F29C9C` | Errors and destructive action text |
| `--info` | `#9BCADD` | Neutral technical notice |
| `--overlay` | `rgba(3,7,5,.78)` | Dialog scrim |

Bright poster-like neon `#75FF42` may appear only in decorative artwork or a tiny static landing accent. It is not the default text/button color. Status backgrounds use 10–14% tint over opaque panel, always with an icon/label and a tested foreground. Do not apply opacity to an entire enabled button. Disabled appearance uses explicit muted colors; preserve readable reason text outside the disabled control.

Use `--border-control` for boundaries a user needs to identify. The darker subtle border is intentionally decorative and must not be the sole indicator of an input, focus, selected answer or error. Compute WCAG contrast on actual composited pairs during implementation; never assume green is accessible on every dark shade.

## 3. Typography

Proposed web fonts: **Rajdhani** semibold/bold for short display titles and **Inter** for all readable UI; **JetBrains Mono** for room codes/timer digits only. These are web substitutions, not poster font identification. Confirm license files when acquiring fonts; self-host WOFF2 subsets and keep system fallbacks. No network font dependency during live play.

| Role | Desktop | Mobile | Weight / line height / tracking |
| --- | --- | --- | --- |
| Hero title | 72 px maximum | 42 px typical, 36 px at 320 | 700 / 1.03 / -0.02em |
| Page H1 | 40 px | 30 px | 700 / 1.15 / -0.015em |
| H2 | 30 px | 26 px | 600 / 1.2 / -0.01em |
| H3 / section title | 22 px | 20 px | 600 / 1.3 / 0 |
| Question prompt | 24 px | 20 px | Inter 600 / 1.45 / 0 |
| Body / option text | 16 px | 16 px | 400 or 500 / 1.55 / 0 |
| Button / input | 16 px | 16 px | 600 / 1.25 / 0 |
| Small metadata | 14 px | 14 px | 400 / 1.45 / 0 |
| Eyebrow | 12 px | 12 px | 600 / 1.4 / 0.12em, uppercase short labels only |
| Timer | 32 px | 28 px | Mono 600 / 1.1 / -0.02em |
| Projector rows | 28 px | Not used | 600 / 1.25 / 0 |

Body fallback: `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. Display fallback: `Rajdhani, Inter, ui-sans-serif, sans-serif`. Mono fallback: `"JetBrains Mono", ui-monospace, monospace`. Use `font-variant-numeric: tabular-nums` on all score/time columns. Avoid uppercase sentences, justified text, dense tracking, condensed option labels or text shadows on functional text. Reading measure: prose at most 65ch, questions 52ch. Long names wrap to two lines in cards; tables may truncate visually with accessible full names available on focus/details, not hover alone.

## 4. Spacing and grid

Use an explicit 4 px rhythm: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Do not randomly use 13/17/23 px margins. One exception is a pixel-adjusted icon alignment when visually tested.

- App max width 1200 px; public landing may reach 1280 px. Player game content max 880 px; readable question region max 760 px. Forms max 480 px.
- Desktop gutters 32 px, tablet 24 px, mobile 16 px (12 px only at 320 if required).
- Desktop 12-column grid with 24 px gaps; tablet 8 columns/20 px; mobile 4 columns/16 px. Simple feature layouts may use native 1/2/3-column CSS grid instead of forcing all cards onto 12 columns.
- Section vertical padding: landing 80 px desktop / 48 px mobile; application 32 / 24.
- Card padding: 24 px desktop, 20 px tablet, 16 px mobile.
- Label → field 8 px; field → helper 6 px; field group gap 20 px; form → submit 24 px.
- Heading → intro 12 px; intro → content 24 px; card heading → body 16 px.
- Header height 72 px desktop, 64 px mobile; fixed headers require matching content offset and scroll padding.
- Admin sidebar 240 px wide at ≥1200; 208 px between 1024–1199; below 1024 becomes a drawer.

## 5. Geometry, depth and layering

Radii: small 6 px (chips), medium 10 px (inputs/buttons), large 16 px (cards/dialogs), pill 999 px (compact badges only). Main cards use 1 px subtle border. Answer/target controls use 1 px control border, 2 px accent inset selected indicator to avoid layout movement. No sharp cut corner on a clickable target if it removes clickable area; decorative corner brackets stay outside text.

Shadows: panel `0 8px 24px rgba(0,0,0,.18)` only when depth helps; modal `0 24px 64px rgba(0,0,0,.45)`; primary hover glow `0 0 0 1px rgba(141,223,122,.18), 0 4px 16px rgba(141,223,122,.10)`. Never glow paragraphs or every card.

Layer tokens: base 0, raised 10, sticky header 20, dropdown 30, overlay 40, dialog 50, toast 60. Portal popovers inside dialogs to the dialog layer. Focus outlines must not be clipped by overflow or obscured under a sticky bar.

## 6. Breakpoints

| Width | Layout behavior |
| --- | --- |
| 320–479 | Single column; full-width primary action; no sidebars; long content scrolls naturally |
| 480–767 | Single-column gameplay; slightly wider cards; header compact |
| 768–1023 | Two-column answer options if short; targets 2–3 columns; admin drawer |
| 1024–1199 | Full header; two-column hero; admin sidebar; game remains contained |
| ≥1200 | Maximum content width; admin dense tables; targets three columns maximum |
| Projector 1920×1080 | Dedicated display route, larger scale and at most 10 rows without scrolling |

Support 200% text zoom and 400% browser zoom/reflow. No fixed card height for variable question content. Use `min-height: 100svh`/`100dvh` thoughtfully; allow scroll when keyboards or zoom reduce available space. Bottom action bar uses `padding-bottom: max(16px, env(safe-area-inset-bottom))` and content reserve so it covers nothing.


## Tailwind integration

- Semantic CSS variables in `src/styles/global.css` remain the canonical source of truth.
- Tailwind utilities consume those variables.
- Responsive breakpoints follow the documented specification.
- Spacing follows the existing 4px rhythm.
- Typography remains based on the documented font roles.
- Tailwind arbitrary values must not replace semantic tokens.
- Component styling should preferably be expressed through Tailwind utilities.
- `global.css` handles document-level styling.
- No duplicate design tokens are introduced into Tailwind config unless they reference the same canonical CSS variables.

## 7. CSS foundation example

```css
:root {
  color-scheme: dark;
  --bg-canvas: #0b100e;
  --bg-panel: #121a16;
  --bg-raised: #19231d;
  --bg-hover: #223027;
  --bg-selected: #223e2a;
  --text-primary: #e7eee8;
  --text-secondary: #b3c0b7;
  --text-muted: #8d9f92;
  --accent: #8ddf7a;
  --accent-hover: #a4e995;
  --accent-pressed: #75ca62;
  --text-on-accent: #0b160d;
  --border-subtle: #2c3a30;
  --border-control: #667d6c;
  --focus: #bcf4ab;
  --radius-control: 10px;
  --radius-card: 16px;
  --ease-ui: cubic-bezier(.2,.7,.2,1);
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg-canvas); color: var(--text-primary); }
button, input, select, textarea { font: inherit; }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
button { touch-action: manipulation; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .decorative-motion { animation: none; transform: none; }
}
```

Treat the full table as canonical; extend CSS with its remaining tokens. Use semantic variables rather than scattered hex codes. Browser native focus remains available if token CSS fails.

## 8. Acceptance

The theme is recognizable through poster art, green signal, dark metallic palette and short display typography. A screenshot of the question screen must still look clear with all imagery removed. No text overlaps poster typography or logo. All essential information has text, not color alone. No unavailable event detail is fabricated to fill visual space. Verify full interactive states from the component file rather than approving only the idle screen.

## Static palette calculations

Calculated from the specified sRGB hex pairs using the WCAG relative-luminance formula. These are token calculations, not an audit of a rendered website.

| Pair | Contrast ratio | Intended threshold |
| --- | --- | --- |
| Primary text / panel | 15.01:1 | 4.5:1 normal text |
| Secondary text / panel | 9.40:1 | 4.5:1 normal text |
| Muted text / raised | 5.78:1 | 4.5:1 normal text |
| Primary-button text / accent fill | 11.43:1 | 4.5:1 normal text |
| Control border / raised | 3.63:1 | 3:1 essential boundary |
| Focus ring / selected fill | 9.31:1 | 3:1 focus visibility |

Still test every real hover/error/tinted/overlay combination after implementation, including adjacent surfaces and actual text sizes.
