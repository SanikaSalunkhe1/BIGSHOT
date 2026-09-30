# Component specifications and interaction states

## Global component contract

All component specifications assume a Tailwind implementation while preserving the existing visual/interaction requirements. The documentation describes WHAT the component looks/behaves like, and Tailwind describes HOW it is implemented.

Every interactive component implements default, hover (fine pointer only), focus-visible, pressed, disabled and relevant loading/error/selected states. Keyboard behavior and accessible name are required. Hover never supplies exclusive information. Motion follows [motion policy](13-MOTION-ACCESSIBILITY.md). Use native HTML elements before custom widgets. All dimensions below are CSS pixels; rem equivalents preferred in implementation.

## Buttons

| Variant | Default | Hover | Pressed |
| --- | --- | --- | --- |
| Primary | Accent fill, dark text, transparent 1 px border | Accent-hover fill, restrained shadow, translateY(-1px) | Accent-pressed fill, translateY(0), shadow reduced |
| Secondary | Raised fill, primary text, control border | Hover fill, accent border | Panel fill, no movement |
| Ghost | Transparent, secondary text | Hover fill, primary text | Raised fill |
| Destructive | Danger text, subtle danger-tinted fill, danger border | Slightly brighter tinted fill | Stronger inset tint; never bright flashing red |
| Text link | Accent text, underline in prose | Underline thickness 2 px | Accent-pressed |

Medium button min-height 48, horizontal padding 20, gap 8; small min-height 44, padding 16; large min-height 52, padding 24. Radius 10. Icon 18–20. Full-width on narrow gameplay forms. Transition background/border/color/shadow/transform 140 ms; never `transition: all`. Apply transform only under `hover:hover` and `pointer:fine`. Reduced motion disables translate and decorative shadow animation.

Focus: global 2 px ring with 3 px offset, independent of hover. Disabled: raised fill, muted text, subtle border, `cursor:not-allowed`; add adjacent reason if not obvious. Loading: preserve width, spinner at icon position, label “Saving…” or “Starting…”, `aria-busy=true`, disable repeated local activation but retain server idempotency. Text should not disappear into a spinner-only button. On error restore action and preserve draft; uncertain answer outcome is handled as unknown, not immediate retry with a new command.

Icon-only buttons: 44×44 minimum, 20 px icon, tooltip and accessible name. Close icon must be a real button. Never use decorative crosshairs as the only label for destructive actions.

## Text inputs and selects

Min-height 48; padding 12×14; 16 px type; background raised; border control; radius 10. Labels 14 px semibold above, never placeholder-only. Placeholder uses muted text but does not carry instructions. Hover border secondary; focus ring and accent border; error danger border + icon + message, referenced with `aria-describedby` and `aria-invalid`. Success only when meaningful, not an intrusive check for every keystroke.

Room code uses uppercase visual presentation and monospace 20 px, tracking .12em; normalize on server, allow paste and ignore harmless surrounding whitespace. Participant codes keep editable text; do not block paste. Password show/hide button has changing accessible label. Search includes label, 20 px icon, and clear button appearing only when text exists. On mobile keep inputs ≥16 px to avoid unwanted zoom. Textarea min-height 112, vertical resize, character count at max-length approach.

Native select is acceptable for short choices. Searchable question/participant selectors must use an accessible combobox with arrow navigation, Enter selection, Escape dismiss and clear selected state; do not hand-build a partial ARIA widget casually.

## AnswerOption

Use a native radio group with legend representing the question. Each option is a full-row label with radio input, optional A–D badge, text and selected marker. Min-height 64; padding 16; gap 12; radius 12; left badge 28×28; text 16/1.5. Long text grows vertically. Grid gap 12, two columns only when each remains readable; default single column on phones.

- Default: raised fill, control border, primary text.
- Hover: hover fill and brighter border, no translation (avoid moving a target during selection).
- Focus: visible outline around entire option; native radio keyboard navigation.
- Selected: selected fill, accent inset border, filled radio and “Selected” accessible state; option text remains primary.
- Submitted: chosen option marked “Answer saved”, all choices locked; no green/red correctness reveal before guess settlement.
- Correct/incorrect result: only after settlement, add status icon and explicit “Correct answer”/“Your answer” labels. Never rely on green versus red alone.
- Disabled due to pause/closure: maintain readability; keep reason outside group. A paused existing selection is retained but not auto-submitted on resume.

Submit is separate from selection to prevent accidental answers. Disable Submit until a choice exists. Once submitted, do not permit editing. A saved answer receipt must be visible even if a push event is missed.

## TargetPlayerCard

A native radio-style selectable card: min-height 112; padding 16; name 16 semibold; participant code 12 mono; lives label 14 with heart/shield icon. Grid of five opponents: three columns desktop, two at ≥480, one below 480. Same selected/focus behavior as answers. Show all eligible targets, not only wrong answers. Zero-life/self exclusions are explained; no correctness icon appears before settlement. Confirmation panel repeats selected name and says “You get one guess.” Confirm button min-height 48.

## LifeCount, RoleBadge and Timer

LifeCount shows icon plus numeric count and label (“5 lives”), never five unlabeled decorative hearts as the sole value. Counts may reach 10. Badge background is muted, text primary. A brief post-settlement +1/−1 textual annotation lasts 2 seconds, but the updated count remains. No bouncing hearts during answering.

RoleBadge: “Big Shot” in small accent-tinted chip; normal participant label neutral. Padding 4×8, min-height 24, radius 6. Do not use a bright badge large enough to compete with the question.

Timer: compact label “Time left” 12/14 plus mono value 28/32, progress bar 4 high. Normal neutral text; ≤10 sec warning; ≤5 sec warning plus “5 seconds left”, no flashing. Progress bar may decrease linearly but reduced motion updates discretely once per second. Timer uses full textual seconds, not color-only urgency.

## Cards and panels

Panel radius 16, border subtle, padding 24/16. Static panels do not hover-lift. Interactive navigation cards may brighten border and translateY(-2px) over 160 ms; no whole-card navigation when nested controls would conflict. Section heading 20/22; body 16; footer gap 16. Decoration is limited to one 24 px corner bracket or 2 px vertical line at ≤30% opacity.

## Tables and leaderboard

Header row 48 high, body row min-height 60, padding 12×16, dividers subtle. Text left aligned, numeric metrics right aligned, tabular digits. Rank width 64, lives 88, correctness 112, time 128; name flexes. Current participant row uses selected tint plus “You” label. Top three may have small rank badges, but use no gold/blue palette unrelated to theme and no podium taking half the screen.

Header controls have visible sort state when sorting is allowed. Public leaderboard always explains official ordering; alternate display sort must never be confused with official rank. Mobile uses compact ranked cards with all three metrics, or an explicitly labeled horizontally scrollable table if necessary. Preserve semantic table for desktop and avoid duplicate simultaneously accessible views. Empty table: “Results appear after the first group finishes.” Loading: stable placeholders; failure: retain last data, show “Could not update” and timestamp.

## Status banner and connection indicator

Banner padding 12×16, radius 10, icon 20, text 14/1.45, optional action at right or next row. Neutral/info, warning and danger use tinted background plus text. Pause banner names phase/reason where appropriate and states that timer is stopped. Offline banner states “Connection lost. Reconnecting…” and does not claim an answer was saved. Tiny connection dot must have adjacent text; no constantly pulsing dot.

## Dialogs and drawers

Dialog width min(480 px, viewport−32 px); large editor max 720; padding 24/20; radius 16; scrim overlay. Title 22, body 16, button row gap 12 and top margin 24. Destructive dialog lists exact room/round and consequences, requires reason, and uses explicit label “Cancel session” rather than “Yes”. Place Cancel before destructive action; mobile may stack while preserving DOM reading order.

Trap focus only while modal is open, restore focus to trigger, support Escape except while a committed operation is being reconciled, provide an explicit close control. Click-outside may dismiss harmless dialogs; do not discard unsaved form data without warning. Never auto-focus the destructive button. A mobile drawer uses same principles, width min(320 px, 88vw), no background scrolling.

## Toasts, tooltips, menus and tabs

Toasts for secondary confirmations only, max three visible; 360 px max width; 16 px padding; bottom-right desktop, above safe-area bottom mobile. Auto-dismiss informational toasts after 5 seconds, pause timeout on hover/focus; errors remain until dismissed or resolved. Critical game state appears inline, not only in a toast. Use polite live region, avoid repeated announcements.

Tooltip appears after 400 ms hover/focus, remains while pointer enters it, dismisses on Escape; 12–14 px type, max width 240. Never hide essential rules inside tooltip. Menus use native/accessible menu behavior with keyboard and outside-click handling. Tabs use arrow navigation and visible selected underline 2 px; do not substitute tabs for links that navigate unrelated routes.

## Skeleton, spinner, empty and error states

Skeletons reproduce layout using static muted blocks; no shimmering during gameplay. Spinner is 16–20 px, one restrained rotation; reduced motion uses static status icon and text. Loading over 10 seconds offers Retry and host-help guidance. Empty states use a 32 px line icon, concise headline, explanatory sentence and one relevant CTA. Full-page errors include safe retry/back route and request ID; no stack trace or internal credential data.

## Progress and pagination

Round progress uses “Question 2 of 5” plus five small segments; active segment accent, completed segment neutral/accent tint, future muted. Segments are decorative when duplicate text exists. Pagination includes current page, previous/next with 44 px targets, disabled reasons implicit at boundaries. Leaderboard auto-updates preserve selected page and do not steal focus.
