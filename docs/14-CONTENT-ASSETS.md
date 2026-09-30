# Content and asset specification

## Branding hierarchy

Event: Technitude. Game: Big Shot. Theme: Digital Apocalypse. Organizer identity: Computer Society of India is visible in supplied artwork; confirm the exact authorized local chapter wording and official logo before publication. Do not invent institution, chapter, sponsor, date, venue or coordinator contact from memory.

## Asset inventory

| Asset | Source / preparation | Usage |
| --- | --- | --- |
| Original poster | Supplied `Techinitude.png`; retain unchanged source | Visual reference and landing artwork |
| Web poster variants | Create AVIF/WebP in suitable widths at implementation; retain PNG fallback if required | Responsive hero, width/height reserved |
| CSI/organizer logo | Request official transparent SVG/PNG from organizer | Header/footer; do not crop/rebuild a low-quality logo as official |
| Theme wordmark | Supplied flattened artwork or approved separate asset | Optional landing accent only |
| Fonts | Obtain licensed Rajdhani, Inter, JetBrains Mono WOFF2 files | Self-host with fallback, `font-display:swap` |
| Icons | One consistent line-icon set, 1.75–2 px stroke | Labels always supplied for controls |
| Social share image | Derive from approved poster plus confirmed event title | No missing dates filled with invented values |
| Favicon | Approved simplified mark or plain Big Shot initials | Recognizable at 16/32 px |

Do not put the poster on every screen. Do not embed the full poster as a CSS data URI. Preserve aspect ratio, reserve dimensions, and avoid art containing legible text as a repeated blurred background. A generated or cropped art derivative needs review to avoid clipped logo/theme. Fonts and assets should still work if external CDNs are unavailable.

## Performance budgets (proposed)

Landing hero image ≤400 KB preferred; all above-fold imagery ≤600 KB; quiz route should not download poster art. Initial player JS ≤200 KB gzip target, CSS ≤50 KB gzip target, each subset font ≤80 KB preferred. Measure rather than claim these values. Lazy-load admin and question-editor routes. Never reduce gameplay text quality to save bytes. Layout shift target ≤0.1 and largest-contentful-paint target ≤2.5 s on the selected rehearsal profile, with actual results recorded.

## Voice and copy

Use direct, calm English. Theme appears in headings and artwork; instructions stay literal. Prefer “Join room”, “Submit answer”, “Confirm guess”, “Pause session”. Avoid ambiguous “Enter the void”, “Fire”, “Execute target” or “Terminate” on functional controls. Never shame a wrong answer or use distressing punishment language.

| State | Copy |
| --- | --- |
| Join helper | Get your participant code and entry key from the host. |
| Lobby | You’re in. Waiting for the host to start. |
| Unsaved selection | Choose one answer, then submit. |
| Submission in progress | Saving your answer… |
| Confirmed submission | Answer saved. Waiting for the others. |
| Ambiguous connection | Checking whether your answer was saved… |
| Paused | The host paused this session. Your timer is stopped. |
| Reconnecting | Connection lost. Reconnecting… |
| Guess prompt | Choose one player you think answered incorrectly. |
| Hit | Correct read. One life transferred. |
| Miss | No transfer. Lives stay the same. |
| No valid target | No eligible incorrect answer this round. Lives stay the same. |
| Timeout | No answer was recorded before time expired. |
| Final | Session complete. Your global rank may change as more groups finish. |
| Leaderboard stale | Showing results last updated at {time}. |
| Host stale action | This session changed. Review the latest state before continuing. |

## Date and number formatting

Store time in UTC and milliseconds. Display event dates in approved event timezone (proposed Asia/Kolkata); include timezone when ambiguity matters. Timer seconds use `00:30`; result seconds use two decimals and units; accessible labels expand abbreviations. “3/5 correct” is never displayed without context. Do not display random live counts or simulated rankings in production. Fixtures are marked “Demo” and separated from live results.

## Content ownership

Organizer owns official rules, questions/keys, event facts, identity and awards. Developer owns safe rendering and versioning. Designer owns token application and responsive treatment. Before launch, verify question keys by two human reviewers if possible, freeze approved set versions and retain reserve questions for fair technical replays.
