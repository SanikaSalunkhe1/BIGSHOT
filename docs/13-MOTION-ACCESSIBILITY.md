# Motion, accessibility and visual comfort

## Motion table

| Interaction | Standard | Reduced motion |
| --- | --- | --- |
| Button hover | 140 ms color/border/shadow; primary lift 1 px | Color/border only |
| Navigation card hover | 160 ms border, up to 2 px lift | Border only |
| Dialog entrance | 180 ms opacity + 4 px vertical offset | Immediate or ≤80 ms opacity |
| Round state change | 180 ms fade, no lateral slide | Immediate |
| Landing entrance | Once, 240 ms opacity; no text delay | Immediate |
| Life change | Static +1/−1 label, fade after 2 sec | Same text without animation |
| Leaderboard refresh | Rows replace in place, optional 120 ms background cue | Immediate, no moving reorder animation |
| Timer progress | Derived continuously, max 4 render updates/sec | Discrete 1-second updates |
| Loading spinner | 800 ms rotation, only while waiting | Static icon + live text |

Use `cubic-bezier(.2,.7,.2,1)` for UI transitions. No spring/bounce effects in scored play. Never animate size/layout of answer controls. Avoid infinite decorative animation entirely. Sound defaults off; no audio is needed for gameplay comprehension. Do not introduce vibration without explicit opt-in and a tested accessible alternative.

## Accessibility requirements

- Target WCAG 2.2 AA where applicable. Text contrast ≥4.5:1 for normal text and ≥3:1 for qualifying large text; essential component boundaries/focus indicators ≥3:1 against adjacent colors. Verify actual rendered states.
- Use native buttons, inputs, radios, headings, lists and tables. One H1 per page/screen context; heading hierarchy follows meaning.
- All controls usable without pointer. Tab reaches controls in reading order; radios support arrow keys; Enter/Space operate native controls. No keyboard trap outside a dismissible modal.
- Minimum 44×44 hit area is this project's comfort target, exceeding the smaller WCAG AA target-size minimum in many cases. Space neighboring targets at least 8 px where possible.
- Visible focus never removed, clipped or hidden beneath headers/sticky footers. Skip link appears on focus.
- Forms have persistent labels, required indicators in text, specific error messages and error summary for multi-field forms. Preserve entered data.
- Do not announce every timer tick. Use polite announcements at question start, 10 sec, 5 sec, submitted confirmation and closure. Critical network loss may use one alert; suppress repeated identical messages.
- Move focus to new question heading only after authoritative phase change; do not steal focus for presence updates or standings reorders. On modal close restore trigger focus.
- Poster is decorative when adjacent text provides all relevant meaning: `alt=""`; if used as the only theme communication, alt can be “Digital Apocalypse event artwork with a CSI emblem and green-lit industrial city.” Do not claim event details absent from it.
- Progress, life changes, role, warning and answer outcome use text/icons in addition to color.
- Support text zoom, reflow and OS reduced motion. Test forced-colors mode; keep system outlines and semantic boundaries available. `prefers-contrast:more` may strengthen borders, not substitute for base contrast.

## Timed-game accommodation

Timing is part of the competition mechanic. Do not simply claim a blanket WCAG exemption. Organizers must document whether the timing is essential and provide an accommodation/practice path or separate timing category where feasible. Never silently give one scored player extra time while comparing their total time under identical ranking rules. Publish the approved timing policy and label practice results unscored.

## Visual comfort checklist

Read body text for five minutes at ordinary screen brightness. No bright animation should compete for attention. Background texture must disappear completely behind question/forms. The white/green mix should be softened but still pass contrast. Glows occupy small areas. Error red is muted and accompanied by explanation. Brightness does not spike at phase transitions. Screen remains calm when timer drops below five seconds.

## Manual validation matrix

Keyboard-only join→play→result; VoiceOver on Safari; NVDA on a supported desktop browser if available; Android Chrome with large font; iOS Safari on a small phone; 320 px viewport; 200% text zoom; 400% browser zoom; OS reduced motion; forced colors; actual event projector. Record browser/device/version and defects. Automated axe checks complement these tests and do not prove complete conformance.
