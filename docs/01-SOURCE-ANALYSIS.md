# Source analysis and design translation

## Evidence boundaries

| Source | Observed content | Consequence |
| --- | --- | --- |
| `Technitude_Big_Shot_Tech_Workflow.pdf`, pages 1–2 | Six players, five questions, five starting lives, designated Big Shot | Core game model |
| PDF page 3 | Registration, group setup, answer/guess/result cycles, completion | End-to-end flow |
| PDF page 4 | Ten screen categories and host/player/projector setup | Route coverage |
| PDF pages 5–6 | Server authority; lives descending, correctness descending, time ascending | Backend and leaderboard contract |
| PDF pages 7–8 | Reconnect, zero lives, void/reset, export, unresolved choices | Recovery and decision register |
| `Techinitude.png`, visually inspected | CSI seal, “DIGITAL APOCALYPSE”, dark towers, cables, lightning, green beam, distressed metal title, green brush lettering | Art direction only; no gameplay rule inferred |

The poster is 1122 × 1402 pixels in the supplied copy. Its typography appears custom/distressed; the exact font cannot be identified reliably from the flattened image. Font choices in this pack are deliberate web substitutes, not claimed matches. Palette hex values are designed interface tokens based on the visible poster, not a claim of exact pixel extraction.

## Poster anatomy

- **Composition:** central circular CSI medallion and vertical green beam; roughly symmetrical industrial towers frame the centre. Dense edges surround a brighter focal axis.
- **Color:** near-black and charcoal dominate; pale silver forms the metallic lettering; vivid green appears in energy lines, terminals, and “Apocalypse”. Warm tones are almost absent.
- **Material:** distressed metal, rain-like highlights, smoke, cables, reflective ground. This is cinematic industrial science fiction rather than a generic neon gradient.
- **Hierarchy:** organizational seal above a large two-line theme title, then atmospheric depth. The artwork communicates mood; it contains no visible game time, venue, ticket price or registration instructions.
- **Shape:** circles, thin beams, hard angled machinery, vertical structures, jagged letter edges. Translate into thin rules, quiet corner details and one circular emblem, not angular text containers everywhere.

## Website interpretation

| Poster feature | Website translation | Comfort limit |
| --- | --- | --- |
| Electric green beam | Primary action, selected control border, small active indicator | Green fill on one principal CTA per region |
| Black industrial scenery | Blue-green charcoal page canvas and opaque raised cards | Never place question text over scenery |
| Distressed silver title | Restrained display heading with off-white fill | Distress only in approved image artwork |
| Green brush lettering | Small theme wordmark from approved artwork or readable plain-text label | Do not use brush fonts for navigation, buttons or answers |
| Circular CSI emblem | Approved organizer mark near branding | Do not redraw or invent a replacement logo |
| Cables and terminals | Static corner linework and faint grid on landing hero | No persistent scanlines over content |
| Lightning and glow | Optional single entrance fade, small static CTA glow | No flashes, flicker, strobing, pulsing body copy |
| Symmetry and central focus | Centred hero, contained quiz card | Reading surfaces keep simple rectangular geometry |

## Visual direction statement

“An underground command centre after the digital collapse: calm charcoal panels, crisp pale text, precise green signals, and a cinematic poster presence at the entrance.”

Use the poster prominently on the landing page and sparingly in the lobby. The player quiz, guess screen, results, and admin interface have solid backgrounds. This creates thematic continuity without asking a player to read small text through detailed artwork.

## Explicit exclusions

No full-screen video, animated lightning, WebGL background, particle swarm, matrix rain, custom cursor, flashing timer, green paragraphs, letter-by-letter question reveal, scroll hijacking, random glitch navigation, auto-playing sound, or decorative screen shake. The intended result is attractive and comfortable, not visually aggressive.

## Source conflict handling

The PDF includes recommendations and choices rather than a fully frozen rulebook. Preserve its fixed values and mark additional decisions as proposed. Never infer that the poster’s apocalypse theme implies elimination, combat, extra lives, rounds, or a different scoring formula.
