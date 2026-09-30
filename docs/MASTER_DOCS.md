# Technitude Big Shot - Complete Master Planning & Guidelines

---

<!-- SECTION: AGENTS.md -->

# Repository instructions for implementation agents

## Mission

Implement Technitude Big Shot in MERN with JavaScript, using this planning pack and the Digital Apocalypse poster. This file governs a future application repository when copied there; it does not mean application source already exists.

## Required reading

Read README and `docs/03-DECISIONS.md` first. For every feature read the corresponding PRD, game/API/database/UI/testing documents. Treat approved rule records as authoritative; preserve explicit user changes and update dependent docs. Distinguish source facts from proposals. Never invent event logistics or quietly replace six players/five rounds.

## Engineering rules

- JavaScript ES modules; use JSDoc where contracts are complex. No unrequested TypeScript migration.
- Server decides phase, time, correctness, lives and ranking.
- Use guarded transaction services, unique indexes and idempotency for mutations.
- REST owns writes; sockets carry authorized versioned updates. Do not build a second scoring engine in socket handlers.
- Sanitize projections by allowlist. Never send keys/future questions/private contact/credentials to public or player clients.
- Keep identity from authentication, not client participant IDs. Room code alone never authorizes a seat.
- Persist state before acknowledging; reconcile uncertain submissions through receipts/snapshots.
- Keep audit history for voids/restarts and immutable question versions.
- Use same-origin credential handling, validated payloads, explicit event ownership and CSRF protection.
- Preserve unrelated user work; avoid destructive database cleanup, history rewriting or unrequested deployment.

## UI rules

Use semantic design tokens, Rajdhani/Inter/mono roles or approved fallbacks, exact spacing scale and accessible native controls. Poster art belongs primarily on landing; all gameplay text sits on opaque panels. No flashing/glitch/particle wallpaper, neon body copy, custom cursor or auto-playing audio. Build hover/focus/selected/disabled/loading/error states alongside default. Respect reduced motion, keyboard and narrow screens.

## Workflow

1. Inspect existing repository and current instructions before edits.
2. Identify requirement IDs and unresolved choices for the requested feature.
3. Implement smallest complete feature slice with real contract integration.
4. Run meaningful targeted tests, including race/security checks where behavior warrants.
5. Review affected UI states and mobile layout where applicable.
6. Report changes, verification and remaining blockers accurately.

Do not claim tests or screenshots exist if they were not run. Do not mark organizer proposals approved. Do not install dependencies or new services without considering existing project choices. No personal skill is installed by these project documents.

## Definition of done

Feature acceptance criteria pass; correct authorization/idempotency/error/recovery behavior exists; matching tests and documentation reflect actual behavior; no unexplained scoring or design divergence. Consult `docs/22-HANDOFF-CHECKLIST.md` before release.


---

<!-- SECTION: README.md -->

# Technitude · Big Shot — MERN project blueprint

**Theme:** Digital Apocalypse · **Language:** JavaScript · **Status:** implementation plan, not a built application · **Prepared:** 30 September 2026

Build an organizer-controlled, real-time six-player quiz for Technitude. Use the supplied Digital Apocalypse poster as the visual reference, with a restrained dark interface suitable for long sessions. The Big Shot role transfers lives by identifying another participant who answered incorrectly. Completed games feed a shared event leaderboard.

## Start here

1. Read [source analysis](docs/01-SOURCE-ANALYSIS.md) and [PRD](docs/02-PRD.md).
2. Freeze proposed rules in [decisions](docs/03-DECISIONS.md), particularly fixed-role fairness and timing.
3. Read [game engine](docs/04-GAME-RULES.md), [architecture](docs/05-ARCHITECTURE.md), [database](docs/06-DATABASE.md), and [API](docs/07-API.md).
4. Build from [design system](docs/10-DESIGN-SYSTEM.md), [components](docs/11-COMPONENTS.md), and [screens](docs/12-SCREENS.md).
5. Follow [implementation plan](docs/17-IMPLEMENTATION-PLAN.md) and [testing](docs/16-TESTING.md).
6. Give an implementation assistant [AGENTS.md](AGENTS.md), [SKILL.md](SKILL.md), and the relevant feature document. SKILL.md is a portable project instruction document supplied with this plan; no personal skill installation is claimed.

## Deliverable boundary

This pack specifies requirements, proposed engineering decisions, interface details, and acceptance criteria. It does not include production source code, installed dependencies, a deployed website, a working database, or a visual prototype. CSS and JSON snippets are specification examples. Targets require validation on the built system. Unconfirmed organizer choices remain visibly marked; no invented date, venue, prize, sponsor, contact, or event rule is treated as fact.

## Document map

| File | Purpose |
| --- | --- |
| [01 Source analysis](docs/01-SOURCE-ANALYSIS.md) | Poster observations, PDF facts, provenance |
| [02 PRD](docs/02-PRD.md) | Personas, scope, requirement IDs, acceptance |
| [03 Decisions](docs/03-DECISIONS.md) | Proposed defaults, alternatives, organizer approvals |
| [04 Game rules](docs/04-GAME-RULES.md) | State machine, time, scoring, atomic transitions |
| [05 Architecture](docs/05-ARCHITECTURE.md) | MERN services, responsibilities, request flow |
| [06 Database](docs/06-DATABASE.md) | Collections, fields, indexes, consistency |
| [07 API](docs/07-API.md) | REST contract, authorization, schemas, errors |
| [08 Realtime](docs/08-REALTIME.md) | Socket events, snapshots, reconnection |
| [09 Security](docs/09-SECURITY.md) | Authentication, anti-cheat, privacy, audit |
| [10 Design system](docs/10-DESIGN-SYSTEM.md) | Theme, colors, type, layout, CSS tokens |
| [11 Components](docs/11-COMPONENTS.md) | Dimensions, hover, focus, selected and error states |
| [12 Screens](docs/12-SCREENS.md) | Every route and state, desktop/mobile composition |
| [13 Motion and accessibility](docs/13-MOTION-ACCESSIBILITY.md) | Motion limits, keyboard, screen readers, comfort |
| [14 Content and assets](docs/14-CONTENT-ASSETS.md) | Copy, branding, poster usage, font and image pipeline |
| [15 Frontend](docs/15-FRONTEND.md) | React boundaries, state, forms, routing |
| [16 Testing](docs/16-TESTING.md) | Functional, concurrency, security, visual test matrix |
| [17 Implementation](docs/17-IMPLEMENTATION-PLAN.md) | Ordered milestones, backlog, completion gates |
| [18 Operations](docs/18-OPERATIONS.md) | Local setup, deployment, backup, event runbook |
| [19 Traceability](docs/19-TRACEABILITY.md) | Workflow requirements mapped to documents/tests |
| [20 Risk register](docs/20-RISKS.md) | Fairness, leaks, outages, design and delivery risks |
| [21 Sources](docs/21-SOURCES.md) | Official technical references and source boundaries |
| [22 Handoff](docs/22-HANDOFF-CHECKLIST.md) | Release checklist and implementation prompts |
| [23 Document validation](docs/23-DOCUMENT-VALIDATION.md) | Checks performed on this pack and remaining verification |
| [SKILLS](SKILLS.md) | Task-specific workflows and team competencies |
| [AGENTS](AGENTS.md) | Coding-agent repository instructions |
| [SKILL](SKILL.md) | Project workflow entry point |

## Recommended development sequence

Ship a tested server game engine before decorating the UI. Build one complete six-player game, then operator recovery, then finish the poster-inspired public experience. Keep the role, timing, scoring and privacy rules consistent across the database, API, frontend and operations.

## Naming

Use **Technitude** for the event (PDF spelling), **Big Shot** for the game, and **Digital Apocalypse** for the creative theme (poster text). The uploaded image filename `Techinitude.png` is not authority for a different event spelling. Confirm the official event wordmark before launch.


---

<!-- SECTION: SKILL.md -->

---
name: technitude-big-shot-project
description: Implement or review the Technitude Big Shot MERN JavaScript project using its game rules, poster-inspired UI specifications, API contracts, and recovery tests. Use for project-specific frontend, backend, realtime, design, and QA tasks.
---

# Technitude Big Shot project workflow

This is a portable project-level instruction file requested as part of the Markdown planning pack. Use it with the adjacent documents in a coding workspace. It is not an installed personal ChatGPT skill and makes no tool-access or deployment claims.

## Read the relevant specification

- Begin with [README](README.md), [AGENTS](AGENTS.md), and [decisions](docs/03-DECISIONS.md).
- For scope and acceptance read [PRD](docs/02-PRD.md) and [traceability](docs/19-TRACEABILITY.md).
- For backend read [game rules](docs/04-GAME-RULES.md), [architecture](docs/05-ARCHITECTURE.md), [database](docs/06-DATABASE.md), [API](docs/07-API.md), [realtime](docs/08-REALTIME.md), and [security](docs/09-SECURITY.md).
- For UI read [source analysis](docs/01-SOURCE-ANALYSIS.md), [design system](docs/10-DESIGN-SYSTEM.md), [components](docs/11-COMPONENTS.md), [screens](docs/12-SCREENS.md), [accessibility](docs/13-MOTION-ACCESSIBILITY.md), [assets](docs/14-CONTENT-ASSETS.md), and [frontend](docs/15-FRONTEND.md).
- For verification and release read [tests](docs/16-TESTING.md), [roadmap](docs/17-IMPLEMENTATION-PLAN.md), [operations](docs/18-OPERATIONS.md), [risks](docs/20-RISKS.md), [sources](docs/21-SOURCES.md) and [handoff](docs/22-HANDOFF-CHECKLIST.md).

## Execute

Translate the requested feature into requirement IDs. Check approved rules before choosing behavior. Implement JavaScript MERN boundaries with server-owned scoring and time. Reuse design tokens and accessible components. Verify relevant normal, error, duplicate-command and recovery paths. Document deviations and ask for an organizer decision only when an unresolved choice changes real competition behavior.

## Preserve invariants

Keep six players, five rounds, five starting lives, fixed-role default, no miss penalty, nonnegative lives and conserved total 30. Keep answer keys hidden until settlement. Keep one valid scored attempt per event under the proposed policy. Use a transaction-capable database, persisted deadlines, versioned snapshots and audited correction paths. Never let decorative theme effects interfere with reading or timely input.

## Return evidence

Summarize implemented behavior, tests actually run, relevant screenshots if captured, and remaining organizer/release decisions. Do not claim production readiness from this plan alone.


---

<!-- SECTION: SKILLS.md -->

# Project skills and work guides

These are project documentation workflows and team competency guidelines. They are not automatically installed tools or claims that a skill has been activated. The root SKILL.md is the portable entry point.

| Skill / competency | Read first | Expected output |
| --- | --- | --- |
| Product and game analysis | PRD, decisions, game rules | Approved requirement/rule delta with acceptance tests |
| MERN backend | Architecture, database, API, security | Validated transactional services and endpoints |
| Realtime synchronization | Game rules, realtime | Role-safe snapshots, version reconciliation and reconnect handling |
| React UI implementation | Frontend, screens, components | Responsive real-data screens covering all states |
| Poster-based design | Source analysis, tokens, motion/assets | Recognizable theme with readable low-motion UI |
| Integrity testing | Testing, database | Race/retry/ledger test evidence |
| Accessibility review | Components, accessibility, screens | Keyboard/screen-reader/zoom findings and fixes |
| Event operations | Operations, risks, handoff | Rehearsal record, backup restore and host runbook |

## Workflow files

- [Backend implementation guide](skills/BACKEND-WORKFLOW.md)
- [Frontend and design guide](skills/FRONTEND-WORKFLOW.md)
- [QA and event-readiness guide](skills/QA-WORKFLOW.md)

## Team allocation

If working alone, complete one vertical slice before expanding features. If several people work together, agree shared contracts first and assign clear feature ownership. Code review must examine hidden correctness leaks and scoring races as carefully as UI appearance. No delegation or external communication is automatically authorized by this document.


---

<!-- SECTION: skills/BACKEND-WORKFLOW.md -->

# Backend implementation workflow

## Inputs

Read game rules, database, API, realtime and security under `../docs/`. Identify source requirement and decision IDs. Obtain approved rules for scored use; use clearly synthetic fixtures for development.

## Procedure

1. Define shared payload validators and enums; reject unknown writable fields.
2. Implement pure correctness, eligibility, life-delta and rank calculations with deterministic fixtures.
3. Create schema/index migration and replica-set integration environment.
4. Implement auth and event/seat authorization before exposing commands.
5. Implement command receipts and session aggregate guards; use one transaction for each domain transition plus ledger/outbox.
6. Implement deadline closing, no-target settlement, guess expiry and completion.
7. Build positive-allowlist projections for public, player, Big Shot and host.
8. Add durable outbox dispatcher, snapshot reads and startup pause/recovery.
9. Add operator controls with reason, confirmation contract, expectedVersion and audit.
10. Test duplicate/concurrent/late commands and cross-room access before frontend integration.

## Review questions

Can two requests transfer two lives? Can a close race accept a late answer? Can a participant submit as someone else? Can a frontend payload expose the answer key? Can a crash create half a leaderboard group? Can an old round command mutate a replacement attempt? If any answer is yes or unknown, the feature is not ready.

## Output

Working service changes, passing relevant tests, endpoint/schema changes documented, and known limitations. Never substitute hand-edited scores for a ledger reconciliation.


---

<!-- SECTION: skills/FRONTEND-WORKFLOW.md -->

# Frontend and theme implementation workflow

## Inputs

Read source analysis, design system, components, screens, motion/accessibility and frontend architecture. Inspect the original poster. Use the provided tokens rather than guessing a generic cyberpunk theme.

## Procedure

1. Establish global.css
2. Establish semantic design tokens
3. Configure Tailwind to consume the tokens
4. Build shared UI primitives using Tailwind
5. Build feature screens using shared primitives
6. Validate responsive states
7. Validate accessibility states
8. Validate reduced motion
9. Validate visual consistency against docs/10 and docs/11
3. Build the player vertical slice first: join → lobby → question → guess/wait → round result → session result.
4. Bind to authorized server snapshots; use only local draft selection and display clock on client.
5. Add offline/unknown-submission/paused/revoked/cancelled states without fake success.
6. Build host screens and projector with role-aware routes.
7. Add landing artwork and tasteful branding after functional readability is stable.
8. Review 320–1440 px layouts, long content, keyboard focus, text zoom and reduced motion.
9. Compare screenshots against token/component specifications; correct contrast, spacing and clipping.

## Do not

Do not imitate lightning with flashes, texture answer text, use green paragraphs, animate target positions, auto-submit selected radio controls, reveal correctness before settlement, or display mock leaderboard rows as real results.

## Output

Accessible responsive screens, clear integration contracts, visual evidence actually captured, and a list of missing official assets/content. Do not label a design complete if only its idle desktop state exists.


---

<!-- SECTION: skills/QA-WORKFLOW.md -->

# QA and event-readiness workflow

## Inputs

Read testing, traceability, operations, risks and handoff documents. Use synthetic test identities and an isolated rehearsal event.

## Procedure

1. Verify rule version and application commit; identify critical game invariants.
2. Run pure-rule tests and database concurrency tests on a replica set.
3. Use six independent browser contexts and an organizer context for the complete game.
4. Exercise correct/missed/expired guesses, timeouts, zero lives and exact ties.
5. Interrupt network and process at controlled points; verify receipts, state restoration and ledger totals.
6. Test credential revocation, cross-room access, public serializers and CSV escaping.
7. Review all core UI states on phones, keyboard, screen reader, zoom and projector.
8. Run actual-network load rehearsal; record latency and reconnect evidence.
9. Restore backup into separate environment and reconcile valid result counts.
10. Produce release evidence with pass/fail, defects, owners and accepted limitations.

## Output format

For each failed test record test ID, environment, steps, expected/actual, evidence, severity and reproducibility. Distinguish an untested condition from a passed test. Block scored release for integrity, answer leakage, unrecoverable state or inaccessible core actions. Do not delete real participant data to make tests pass.


---

<!-- SECTION: docs/01-SOURCE-ANALYSIS.md -->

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


---

<!-- SECTION: docs/02-PRD.md -->

# Product requirements document

## Product goal

Run Big Shot throughout an event day without spreadsheets controlling live gameplay. An organizer prepares groups; participants answer synchronously; one Big Shot guesses a wrong-answer participant; the server settles lives and publishes trustworthy results.

## Users and tasks

| Role | Main goal | Available surfaces |
| --- | --- | --- |
| Visitor | Understand game and find check-in | Landing, rules, join, public standings |
| Registered participant | Join assigned seat and play | Lobby, question, waiting, round result, final result |
| Big Shot | Play normally plus submit one guess each round | Participant screens plus private guess controls |
| Host | Register, group, operate and recover sessions | Admin dashboard and session controller |
| Event administrator | Manage hosts, content, corrections and exports | All admin tools |
| Spectator | Read standings on a phone or projector | Leaderboard and display route |

Big Shot is a session role, not an elevated account role. Hosts can operate only their authorized event. A host is trusted with answers; participant routes never inherit host privileges.

## Scope

**MVP:** source-specified six-player game, five questions, fixed Big Shot, single-select MCQ question sets, organizer registration, secure seat claiming, multi-room isolation, timing, answer locking, guess settlement, live standings, admin pause/reconnect/void/restart/cancel, audit and CSV.

**Later:** free-text questions with an approved normalization policy, rotating roles, alternative scoring, public self-registration, event payments, certificates, sponsor CMS, multilingual copy, complex analytics, multiple concurrent events per deployment. These must not silently expand MVP scope.

## Functional requirements

| ID | Requirement | Acceptance |
| --- | --- | --- |
| FR-01 | Register a participant with event-scoped unique ID and name | Duplicate normalized ID returns a field error; contact remains optional and private |
| FR-02 | Display waiting pool with search and assignment status | Players in an active session cannot be assigned elsewhere |
| FR-03 | Create room with exactly six distinct participants, one member as Big Shot, five published questions | Start is blocked for missing seats, role, questions or valid credentials |
| FR-04 | Join by room code and individual secret | Guessing a public participant ID cannot claim a seat |
| FR-05 | Start all participants with five lives | First snapshot shows all six at five and rules are frozen |
| FR-06 | Open the same current question to all six | No future question or answer key appears in participant payloads |
| FR-07 | Accept one final answer per seat per active round | Repeated same command returns saved receipt; a changed second answer is rejected |
| FR-08 | Close answers on six submissions or deadline | Missing responses become timed-out incorrect responses with full allowed duration |
| FR-09 | Allow one eligible Big Shot guess after answers lock | Own seat and ineligible targets cannot be selected; other players cannot invoke action |
| FR-10 | Transfer exactly one life for a correct eligible guess | Target -1 and Big Shot +1 occur in one transaction; total lives remain 30 |
| FR-11 | Show settled round outcome and permit controlled progression | Host cannot advance before settlement; no hidden correctness leaks before guess |
| FR-12 | Complete after five settled logical rounds | Exactly six completed results are committed atomically |
| FR-13 | Rank all valid completed event attempts | Lives DESC, correct DESC, time ASC; ties follow published rule |
| FR-14 | Restore seat/session after disconnect or refresh | Latest authorized snapshot restores phase, deadline and saved receipt |
| FR-15 | Pause/resume and repair safely | Time stops for entire room; every intervention has actor, reason and history |
| FR-16 | Void/replay round and restart/cancel session | Old attempts are retained and excluded; clients discard obsolete round versions |
| FR-17 | Export public standings as CSV | Column set excludes contact and secret credentials; formula injection handled |
| FR-18 | Provide phone and projector layouts | Playable at 320 CSS px and readable on actual event projector |
| FR-19 | Admin access and question management | Authorization is enforced at every endpoint and socket subscription |
| FR-20 | Audited technical/tie decisions | Organizer resolution is recorded separately from unmodified raw metrics |

## Nonfunctional requirements and targets

These are proposed engineering budgets, not measured outcomes.

- **Integrity:** no duplicate accepted answers, settlements or completed results under retries and races.
- **Durability:** committed answers survive process restart; clients are never told “Saved” before commit.
- **Load rehearsal:** 20 concurrent rooms (120 players), 5 hosts, 20 spectators; adjust after organizer attendance estimate. This is a test scenario, not a capacity promise.
- **Latency:** target p95 command acknowledgement under 500 ms on the rehearsed event network; committed state reaches connected clients within 1 second in normal conditions; publish standings within 2 seconds of completion.
- **Recovery:** client resync target under 5 seconds after network becomes available; backend startup recovery target under 30 seconds in rehearsal.
- **Accessibility:** target WCAG 2.2 AA for applicable content and controls; add reduced-motion support beyond minimum where practical. Conduct manual tests, not only automated scans.
- **Comfort:** all active-play text is untextured, high contrast, and motion-free except restrained state feedback.
- **Maintainability:** JavaScript ES modules with JSDoc for contracts, shared validation, pure scoring functions, clear service boundaries.
- **Privacy:** collect only necessary data; public screens contain display name/approved ID and scores, never contact information or credentials.

## Success measures

100% of rehearsal games reconcile to the response/guess ledger; no cross-room data leak; every deliberate failure scenario has an operator recovery path; all six real devices finish an end-to-end rehearsal. Record completion rate, reconnect count, answer rejection reasons and host intervention rate without logging answer secrets into general telemetry.

## Release definition

All critical requirements above have passing automated or signed manual evidence. Organizer decisions are frozen. Backup/restore and actual-network rehearsal succeed. No unresolved critical gameplay, security or accessibility defect remains. A beautiful landing page alone is not an MVP.


---

<!-- SECTION: docs/03-DECISIONS.md -->

# Decision register and proposed rulebook

Status labels: **SOURCE** = explicit supplied workflow; **PROPOSED** = usable planning default requiring organizer confirmation; **DEFERRED** = outside MVP. Development may use proposed fixtures, but publish rules and run scored sessions only after organizer sign-off.

| ID | Topic | Planned decision | Status / reason |
| --- | --- | --- | --- |
| D01 | Player/question/life counts | 6 / 5 / 5 | SOURCE |
| D02 | Big Shot | One host-selected player for entire session | PROPOSED, matches primary PDF flow |
| D03 | Wrong guess | No life change | SOURCE default; configurable variants deferred |
| D04 | Answer duration | 30 seconds per question, same for every scored room | PROPOSED; values 15–120 s supported only before event rule freeze |
| D05 | Guess duration | 20 seconds active time; expiry becomes NO_GUESS, no transfer | PROPOSED |
| D06 | Zero-life target | Excluded from eligible targets; still answers all remaining questions | PROPOSED |
| D07 | No incorrect eligible target | Skip guess with NO_WRONG_ELIGIBLE_TARGET; no transfer | PROPOSED interpretation of PDF edge case |
| D08 | Exact metric ties | Shared competition rank: 1, 2, 2, 4 | PROPOSED; separate prize tie-break record if needed |
| D09 | Multiple attempts | One scored completed attempt per participant per event; voided/cancelled attempts may be replayed | PROPOSED |
| D10 | Question format | Four-option single-select MCQ with exactly one correct option | PROPOSED MVP narrowing of PDF options/input |
| D11 | Question exposure | Show answer/correctness only after guess settles; do not reveal future questions | PROPOSED, protects guess integrity |
| D12 | Progression | Server closes answer phase; host opens next question after round result | PROPOSED |
| D13 | Time metric | Server processing time minus question start minus paused intervals; timeout charges full answer duration | PROPOSED authoritative metric, no client latency adjustment |
| D14 | Disconnect | Answer timer continues unless host pauses room; Big Shot loss during guess automatically pauses room pending host action | PROPOSED |
| D15 | Question fairness | Use organizer-approved comparable five-question sets; keep scoring/timers identical | PROPOSED; difficulty cannot be guaranteed by code |
| D16 | Operator recovery | Host may record Big Shot's verbally stated choice with reason only while connected/active guess is restored; audit proxy actor | PROPOSED, follows PDF restore/submit option |
| D17 | Round void | Supersede current logical round attempt, reverse its effects by recomputation, replay with an unused approved replacement question | PROPOSED |
| D18 | Session reset | Cancel/supersede old attempt; create new session identity with explicit participant reassignment | PROPOSED; never erase prior history |
| D19 | Contact fields | Off by default; optional college label; no phone/email required to play | PROPOSED privacy default |
| D20 | Public identity | Approved display name + public participant code; no private contact | SOURCE privacy requirement with proposed presentation |
| D21 | Art use | Supplied poster as approved-reference artwork; confirm usage rights and official CSI logo asset | PROPOSED launch check |
| D22 | Event metadata | Date, venue, coordinator contact, official spelling and prizes unset | ORGANIZER INPUT, do not fabricate |

## Fairness issue requiring explicit acceptance

A fixed Big Shot can gain lives while other players can only retain or lose them. With lives as the first global ranking key, the chosen role gives a structural ranking advantage. A five-round rotation across six people is also unequal. This plan preserves the provided game format; it does not claim that the competition is role-neutral.

Before launch, organizers must either accept and publish that asymmetry, create separately explained awards by role, or approve a changed format (for example an equal-opportunity multi-session format). Any change needs revised scoring, schemas, UI, tests and a new rule version. Do not quietly add a sixth round or change the primary sort order.

## Sign-off record

For each proposed decision record: owner, selected value, decision date, reason, affected documents, `rulesVersion`, and approval status. Freeze event rules before the first scored session. A mid-event incompatible rule change creates a new competition category; do not merge incomparable results.

## Configuration policy

Counts are fixed in MVP. Timers, published labels, event identity and host assignments are configured before play. Store the frozen rule snapshot on sessions; do not let changing an environment variable change an in-progress game. Unsupported alternate penalty/rotation values fail validation rather than being silently ignored.


---

<!-- SECTION: docs/04-GAME-RULES.md -->

# Authoritative game engine

## Invariants

1. Exactly six unique seats, five logical rounds, and one fixed Big Shot.
2. All lives are nonnegative integers; life sum is always 30 under the default rules.
3. A player may submit one accepted response per round attempt, including the Big Shot.
4. One settlement per active round attempt; a guess cannot be applied twice.
5. A room has one current phase and one monotonically increasing `stateVersion`.
6. Only active, non-superseded round attempts contribute to final metrics.
7. Exactly six valid result rows exist for a completed scored session. Cancelled sessions contribute none.
8. Correctness, lives, time and ranks are server-owned. Client-provided versions are concurrency guards, not authority.

## State model

Persist `phase` and an orthogonal `paused` flag. Pause does not replace the underlying phase. Never invent a separate client-only transition.

```mermaid
stateDiagram-v2
  [*] --> WAITING
  WAITING --> QUESTION_ACTIVE: host starts
  QUESTION_ACTIVE --> ANSWERS_LOCKED: six answers or deadline
  ANSWERS_LOCKED --> BIG_SHOT_GUESS: eligible incorrect target exists
  ANSWERS_LOCKED --> ROUND_RESULT: no eligible incorrect target
  BIG_SHOT_GUESS --> ROUND_RESULT: accepted guess or expiry
  ROUND_RESULT --> QUESTION_ACTIVE: host next, rounds remain
  ROUND_RESULT --> COMPLETED: fifth round settled
  WAITING --> CANCELLED: host cancels
  QUESTION_ACTIVE --> CANCELLED: host cancels
  ANSWERS_LOCKED --> CANCELLED: host cancels
  BIG_SHOT_GUESS --> CANCELLED: host cancels
  ROUND_RESULT --> CANCELLED: host cancels
```

`NEXT_QUESTION` from the PDF is implemented as a guarded host command, not a durable extra state. `ANSWERS_LOCKED` is a short durable checkpoint: if a process dies there, recovery can safely continue. Round replay returns to `QUESTION_ACTIVE` with a new round-attempt ID after an audited void transaction. Completion occurs automatically after the fifth settlement; the round-result UI can appear briefly before the final view without delaying durable completion.

## Transition contract

| From | Command/trigger | Guard | Atomic effects |
| --- | --- | --- | --- |
| WAITING | start | six ready seats, valid set, role, no participant lock conflict | freeze rules/questions; initialize lives; open round 1; set deadline |
| QUESTION_ACTIVE | answer | authenticated seat; current attempt; unpaused; before deadline; no prior answer | store answer and server time; increment count and version |
| QUESTION_ACTIVE | close | count 6 or deadline reached | create timeout responses; phase ANSWERS_LOCKED |
| ANSWERS_LOCKED | resolve closure | all six response records exist | compute private eligibility; open guess with deadline or settle no-target |
| BIG_SHOT_GUESS | guess | current Big Shot/proxy host; eligible seat; unpaused; before deadline | insert guess; settle lives; phase ROUND_RESULT or complete fifth round |
| BIG_SHOT_GUESS | expiry | deadline reached; no accepted guess | insert NO_GUESS settlement with zero delta |
| ROUND_RESULT | next | fewer than five settled rounds; unpaused | increment logical round; create attempt; publish one question |
| active | pause | operator or permitted Big Shot disconnect policy | freeze active clock; store remaining duration and pause start |
| paused | resume | host authorization; valid phase | close pause interval; recalculate deadline; version increment |
| current round | void/replay | host reason; not completed; replacement available | supersede attempt; recompute derived lives; open replacement attempt |
| nonterminal | cancel | host reason and explicit confirmation | mark cancelled; release locks; revoke join credentials; no scores |

For a pause racing with a deadline, settle already-expired work before accepting pause. Never extend an expired answer phase by a late pause. Invalid state commands return conflict plus an authorized snapshot.

## Response timing

Use UTC epoch milliseconds for persisted wall-clock times. Capture `serverReceivedAt` in the authoritative command handler after authorization; recompute phase/deadline within the transactional validation. Acceptance requires processing timestamp strictly before the stored deadline; equal-to-deadline loses to timeout. Network latency is part of the metric under D13. The UI must never promise that pressing Submit before the displayed zero guarantees acceptance.

For an accepted answer:

`responseTimeMs = clamp(receivedAt - openedAt - pausedMsBefore(receivedAt), 0, answerDurationMs)`

Timeout response: `selectedOptionId = null`, `isCorrect = false`, `responseTimeMs = answerDurationMs`. A slow submitted answer counts its full elapsed time whether correct or incorrect. Sum five valid response times for final `totalTimeMs`. Exclude voided attempts entirely. Use integer milliseconds for ranking; display seconds to two decimals with an explanation that ranking uses milliseconds.

Pause is room-wide; never pause one participant's clock. On resume, preserve previously accepted submissions and calculate the new deadline from persisted remaining duration. A server timer is only a wake-up mechanism: durable deadline and guards determine truth. Monitor host clock synchronization; a detected major clock jump pauses affected rooms for operator recovery.

## Answer processing sequence

1. Authenticate actor, validate payload, confirm seat assignment and credential generation.
2. Locate prior idempotency receipt; identical replay returns original receipt, changed payload with same key is a conflict.
3. In transaction, conditionally update session using current state/attempt/version and valid phase/deadline. All response writers and close/pause/guess writers touch the same session document so competing transactions conflict and retry against new truth.
4. Insert response with unique session + roundAttempt + participant index; increment submission count.
5. Store receipt and minimal audit/event outbox record in the same commit. On six answers, close through the same guarded transition service.
6. Acknowledge committed state; emit only role-safe projection. Bounded transaction retries handle write conflicts; no partial acknowledgement.

## Guess and settlement

Eligible selection cards are the other five seats with lives greater than zero. Do not filter cards by answer correctness. If at least one eligible seat is wrong, show all eligible targets. Selecting a correct-answer target yields `MISS` and zero deltas; selecting an incorrect target yields `HIT`, target -1 and Big Shot +1. If every eligible seat is correct, skip with `NO_WRONG_ELIGIBLE_TARGET`. Never award a life without deducting one.

A settlement transaction inserts the unique settlement record, validates the target's recorded response, writes both life deltas, updates session version/phase, and writes the outbox. Retry returns the prior outcome. Hidden correctness must remain absent from player snapshots until settlement, including the submitting player's own correctness, because the Big Shot also answers and could infer results.

## Voids, restarts and corrections

- **Void current round:** allowed before completion and before a subsequent round opens. Mark its attempt superseded; recompute lives from five plus earlier valid settlements; discard its metrics; keep raw evidence. Replay that logical round with an unused reserve question. If no fair reserve exists, cancel the session for organizer review. Never re-use an exposed correct answer in a scored replay without explicit policy.
- **Older-round defect:** cancel/restart the active session; do not mutate historical rounds while later rounds depend on their lives.
- **Restart:** cancel the old session and create a replacement with `supersedesSessionId`, new room code and fresh seat claims. Return the same six participants to eligible status through one transaction.
- **Completed-session defect:** administrator voids the completed session with reason, invalidates its six standings rows and releases scored-attempt eligibility in one transaction. Raw responses survive. Rebuild standings and publish a new leaderboard version.
- **Technical score correction:** not a free-form edit of lives/time. Void/replay or record an explicitly approved separate award resolution. Preserve raw ranking metrics.

## Completion and ranking

Complete the fifth round and insert six results within one transaction; set each participant's scored-session marker and release active-session locks. Ranking is an event-wide query on valid completed results with frozen compatible rules. Sort by `finalLives DESC`, `correctCount DESC`, `totalTimeMs ASC`; use public participant code as deterministic display order only, not as a hidden score tie-break. Competition rank is one plus the number of results strictly better in the three scoring metrics. Shared ties do not disappear because names sort differently.

Example: A(7,3,92000), B(6,5,70000), C(6,5,70000), D(6,4,40000) have ranks 1,2,2,4. A ranks first even with fewer correct answers. That is the supplied scoring priority, not a weighted formula.


---

<!-- SECTION: docs/05-ARCHITECTURE.md -->

# MERN JavaScript architecture

## Chosen structure

Use React with Vite for the browser app, Node.js + Express for HTTP, Socket.IO for live notifications, MongoDB with Mongoose for persistence, and shared JavaScript validation/contracts. Use ES modules throughout; no TypeScript requirement. Select supported package releases at implementation and commit a lockfile; this plan does not invent “latest” version numbers.

One long-running Node service handles API, sockets, deadline processing and outbox dispatch in MVP. Serve frontend and API under one origin through a reverse proxy. MongoDB must run as a replica set or suitable managed cluster because the design uses multi-document transactions. A standalone database does not satisfy the architecture.

```mermaid
flowchart TD
  UI[React: player, host, display] --> HTTP[Express commands and snapshots]
  UI <--> RT[Socket.IO projections]
  HTTP --> Engine[Game transition service]
  RT --> Auth[Connection authorization]
  Engine --> DB[(MongoDB replica set)]
  Jobs[Deadline and outbox workers] --> Engine
  Jobs --> DB
  DB --> Projector[Role-safe projection builder]
  Projector --> RT
```

## Responsibilities

| Layer | Owns | Must not own |
| --- | --- | --- |
| React | Render snapshots, local form drafts, derived display clock | Official time, correctness, scoring |
| HTTP controller | Parse, authenticate, authorize, validate | Inline scoring logic |
| Game service | State guards, transaction boundaries, rules | DOM, socket-specific business logic |
| Repository | Queries, indexes, transaction access | Role policy hidden in arbitrary queries |
| Projection service | Public/player/host payload allowlists | Sending database documents wholesale |
| Socket layer | Authorized subscriptions, committed notifications | Independent state engine |
| Deadline worker | Find expired active phases, invoke guarded commands | Browser-based timers as authority |
| Outbox worker | Deliver committed versioned notifications | Claims of guaranteed one-time network delivery |
| Audit service | Durable operator actions and correction reasons | Passwords, tokens or general answer logging |

## Command transport decision

Use REST for authoritative writes, including submit answer and guess. Use Socket.IO for push snapshots/events and resync requests. This avoids maintaining two different write implementations. If socket commands are later added, they must call exactly the same command service with identical validators/idempotency rules.

## Planned monorepo

```text
big-shot/
  apps/
    web/src/
      app/                 # router, providers, boundaries
      features/            # auth, join, lobby, game, leaderboard, admin
      components/          # accessible shared UI
      styles/              # global CSS, Tailwind configuration
      lib/                 # HTTP, socket, clock, formatting
    server/src/
      config/
      modules/             # participants, sessions, questions, results, auth
      game/                # transitions, scoring, eligibility, clocks
      models/
      middleware/
      realtime/            # auth, rooms, projection serializers
      jobs/                # deadlines, outbox, recovery
      audit/
  packages/contracts/      # JS schemas, enums, error codes, JSDoc
  tests/                   # integration, browser, load fixtures
  scripts/                 # seed, backup, replay verification
  docs/
  AGENTS.md
  package.json             # npm workspaces and scripts
```

This is a proposed application tree; the planning pack itself does not create these source directories.

## Request flow

A player chooses an option locally, then POSTs the final selection with a command ID and round-attempt ID. Server resolves the authenticated seat, validates current phase, commits answer/receipt/outbox, and returns `saved`. A private snapshot updates that player's saved state; room participants receive permitted shared state. When the sixth response commits or the deadline expires, the server closes answers and opens or skips the guess phase. The server settles lives and emits the next version. No browser is asked to decide correctness.

## Recovery and delivery

Persist all accepted writes and deadlines. On startup, mark nonterminal rooms paused for operator recovery rather than letting downtime silently consume the game; preserve last durable remaining-time calculation, flag uncertain outage time for host review and void/replay when fairness is unclear. An outbox entry written in the same transaction as a transition bridges database commit and socket delivery. Outbox retries may duplicate events, so clients use versions and fetch a snapshot on gaps. A periodic snapshot refresh resolves silent missed pushes.

## Scaling boundary

Start with one backend instance and test actual load. If adding instances, use a compatible socket adapter, shared authentication/rate-limit state, deadline leases with fencing, and database state guards across workers. Sticky routing may be required when long-polling is enabled. Verify adapter recovery support; do not assume Redis pub/sub stores missed packets. Redis is optional future infrastructure, not a hidden MVP dependency.

## Architecture decisions

- Database truth over in-memory game objects: process restarts must be recoverable.
- REST commands plus push updates: simpler retry/debug contract.
- Sessions carry frozen question/rule versions: content edits cannot mutate active games.
- React + Vite + JavaScript + Tailwind CSS + semantic CSS variables/global.css: React -> Tailwind component/layout styling -> global.css semantic tokens + base/global behavior. Tailwind handles composition while global.css is the canonical source of truth for design tokens.
- Same-origin deployment: simplifies credentialed HTTP/socket access and cookie policy.
- No offline answer queue that claims acceptance: late requests still obey server deadlines.


---

<!-- SECTION: docs/06-DATABASE.md -->

# Database model and integrity

## Conventions

Use MongoDB ObjectIds internally, opaque public IDs at API boundaries, UTC dates, integer milliseconds and integer lives. Include `createdAt`/`updatedAt` on mutable records. Use event-scoped IDs. Validate lengths and enums before Mongoose, then enforce schema/index constraints as the final guard. References use internal IDs; serializers expose only permitted fields.

## Collections

| Collection | Main fields | Required constraints |
| --- | --- | --- |
| events | slug, title, themeLabel, timezone, rulesVersion, rulesSnapshot, status, leaderboardVersion, approvedMetadata | Unique slug; timezone Asia/Kolkata proposed |
| organizers | emailNormalized, passwordHash, role, eventIds, enabled, credentialVersion | Unique normalized email; no public signup |
| authSessions | tokenHash, actorType, actorId, eventId, gameSessionId?, participantId?, generation, expiresAt, revokedAt | Unique tokenHash; TTL expiresAt, also check expiration on every request |
| participants | eventId, participantCode, name, displayName, college?, privateContact?, activeSessionId?, completedScoredSessionId? | Unique eventId + normalized participantCode; names not unique |
| questionSets | eventId, title, version, status, fiveQuestionVersionIds, reserveQuestionVersionIds, difficultyLabel | Published set immutable; exactly five distinct primary questions |
| questionVersions | questionId, version, prompt, options[{id,text}], correctOptionId, explanation?, authorId, status | Unique questionId + version; exactly four unique options, one key |
| gameSessions | eventId, publicCode, phase, paused, stateVersion, currentRoundNumber, currentRoundAttemptId, bigShotParticipantId, ruleSnapshot, questionSnapshot, seats, openedAt, deadlineAt, pauseIntervals, submittedCount, startedAt, endedAt, supersedesSessionId? | Unique publicCode; six unique seats at start; conditional version writes |
| roundAttempts | sessionId, logicalRoundNumber, attemptNumber, questionSnapshot, openedAt, closedAt, status, supersededBy?, voidReason? | Unique sessionId + logicalRoundNumber + attemptNumber |
| responses | sessionId, roundAttemptId, participantId, selectedOptionId?, isCorrect, responseTimeMs, receivedAt?, timedOut, commandId | Unique sessionId + roundAttemptId + participantId |
| guesses | sessionId, roundAttemptId, bigShotParticipantId, targetParticipantId?, outcome, lifeDeltas, actorId, proxyReason?, settledAt | Unique sessionId + roundAttemptId; includes no-guess/no-target settlement |
| results | eventId, sessionId, participantId, finalLives, correctCount, totalTimeMs, valid, rulesVersion, completedAt | Unique sessionId + participantId; partial unique eventId + participantId where valid=true |
| commandReceipts | actorId, commandId, action, requestHash, result, createdAt, expiresAt | Unique actorId + commandId; retention through event and review window |
| outbox | aggregateId, stateVersion, eventType, projectionRefs, publishedAt?, attempts, nextAttemptAt | Unique aggregateId + stateVersion + eventType |
| auditEvents | eventId, sessionId?, actorId, action, reason?, beforeVersion, afterVersion, commandId, timestamp, metadata | Append-only application access; eventId + timestamp index |
| awardResolutions | eventId, participantIds, decision, reason, decidedBy, createdAt | Separate from raw scoring; administrative access |
| seatClaims | sessionId, participantId, claimSecretHash, generation, expiresAt, consumedAt? | One active generation per seat; secret never returned after issue except initial delivery |

`gameSessions.seats` embeds six bounded entries: participantId, displayNameSnapshot, startingLives, currentLives, ready, credentialGeneration. Presence is advisory and may be ephemeral; authoritative ready/credential state is stored. Do not store socket IDs as player identity. Keep private question answers in server-side session snapshots and strip them with explicit projection builders.

## Relationship map

```mermaid
erDiagram
  EVENT ||--o{ PARTICIPANT : registers
  EVENT ||--o{ GAME_SESSION : hosts
  GAME_SESSION ||--|{ ROUND_ATTEMPT : contains
  ROUND_ATTEMPT ||--o{ RESPONSE : records
  ROUND_ATTEMPT ||--o| GUESS : settles
  PARTICIPANT ||--o{ RESPONSE : submits
  GAME_SESSION ||--o{ RESULT : produces
  PARTICIPANT ||--o{ RESULT : earns
```

## Key indexes

- Participants: `{ eventId: 1, participantCode: 1 }` unique; `{ eventId: 1, activeSessionId: 1 }` for waiting pool. Normalize codes before storage.
- Sessions: `{ publicCode: 1 }` unique; `{ phase: 1, paused: 1, deadlineAt: 1 }` for deadlines; `{ eventId: 1, createdAt: -1 }` for admin history.
- Responses: `{ sessionId: 1, roundAttemptId: 1, participantId: 1 }` unique.
- Guesses: `{ sessionId: 1, roundAttemptId: 1 }` unique.
- Results: `{ eventId: 1, valid: 1, finalLives: -1, correctCount: -1, totalTimeMs: 1, participantId: 1 }` for ordering. Use partial unique `{ eventId: 1, participantId: 1 }` with `valid: true` to enforce one scored result per event.
- Audit: `{ eventId: 1, timestamp: -1 }`; outbox: `{ publishedAt: 1, nextAttemptAt: 1 }`; receipts and auth sessions: TTL expiry with explicit server expiry validation.

Create and verify indexes before accepting live traffic. Do not rely on development auto-indexing as the production migration process.

## Transaction boundaries

**Assign/start:** read six eligible participants; conditionally acquire each active-session marker; validate no valid prior score; create/freeze session. Abort all assignment changes if any seat conflicts.

**Answer/close/guess/pause:** all mutate the same session aggregate in the transaction as their child records. Version predicates and database conflict retries serialize competing decisions. A unique response index alone does not prevent “answer accepted after close” without a shared aggregate guard.

**Complete:** write final settlement and six result records, participant scored markers, session status, leaderboard version and outbox atomically. The leaderboard cannot observe half a group.

**Void completed session:** mark results invalid, remove matching scored markers, mark session voided-for-scoring metadata, increment standings version, audit. Keep terminal game history intact; `COMPLETED` plus `scoringValidity=VOID` distinguishes played history from valid competition results.

## Stored versus derived

Store raw responses/settlements and final metrics. Derive rank at query time from all valid event results; never persist rank as an immutable fact. Current lives are a materialized convenience that must reconcile with the valid ledger. Display names may be snapshotted to preserve event records; changing a name after play requires audit and a clear choice about public historical display.

## Validation ranges

Participant code: 3–20 uppercase alphanumeric/hyphen characters. Name/display name: 1–80 trimmed Unicode characters. Room code: 6 uppercase characters from a collision-resistant human-readable alphabet; retry generation on unique collision. Question prompt: 1–1000 characters; option: 1–240; explanation: at most 1500. Command IDs: UUID. Lives: 0–10 for the fixed five-round format (Big Shot can reach 10); correct count: 0–5; total time: 0–5×answerDurationMs. Database timestamps, roles and IDs cannot be supplied as arbitrary client patch fields.

## Data lifecycle

Proposed retention: remove optional contact data within 30 days after the event, preserve minimal scores/audit for 90 days unless organizers approve another schedule. This is an operational proposal, not a legal claim. Exports and backups follow the same retention decision. Expired credentials are unusable even before TTL cleanup. Use explicit migration scripts with dry-run counts and rollback notes; seed fixtures only in development/test.


---

<!-- SECTION: docs/07-API.md -->

# REST API contract

Base path `/api/v1`. JSON over HTTPS; same-origin credentials. All mutations validate authentication, event membership, role, resource ownership, payload schema, current state and idempotency. Payloads below are specification examples.

## Envelope

Success: `{ "data": { ... }, "meta": { "requestId": "opaque", "serverNow": 0, "stateVersion": 12 } }`.

Failure: `{ "error": { "code": "PHASE_CONFLICT", "message": "This round has closed.", "fieldErrors": {} }, "meta": { "requestId": "opaque" } }`.

Use 200 reads/replays; 201 creation; 400 malformed syntax; 401 unauthenticated; 403 forbidden; 404 unavailable resource; 409 duplicate/state/version conflict; 422 well-formed but invalid fields; 429 throttled; 503 temporarily unavailable. Do not leak stack traces. Unauthorized resource lookups may return 404 to avoid enumeration. Errors must have stable codes independent of display copy.

## Route inventory

| Method and path | Actor | Request / result |
| --- | --- | --- |
| GET `/public/events/:slug` | Public | Approved branding, published rules and event metadata only |
| GET `/public/events/:slug/leaderboard` | Public | Paged rows, rank, metrics, standings version, updatedAt |
| POST `/auth/login` | Public throttled | email/password → secure host session cookie |
| GET `/auth/me` | Authenticated | Actor identity, authorized role/event IDs, CSRF token |
| POST `/auth/logout` | Authenticated | Revoke credential and disconnect subscriptions |
| POST `/join/claim` | Public throttled | roomCode + participantCode + claimSecret → player cookie and authorized snapshot |
| GET `/player/session` | Player | Own active session projection; no arbitrary seat override |
| POST `/sessions/:id/ready` | Assigned player | ready boolean for own seat |
| POST `/sessions/:id/answers` | Assigned player | commandId, roundAttemptId, optionId → saved receipt |
| POST `/sessions/:id/guesses` | Current Big Shot | commandId, roundAttemptId, targetParticipantId → settled result |
| GET `/sessions/:id/snapshot` | Assigned player / authorized host | Role-specific projection |
| GET `/admin/participants` | Host | Search/status/cursor/limit; private fields authorized only |
| POST `/admin/participants` | Host | participantCode, name, displayName, optional college/contact |
| PATCH `/admin/participants/:id` | Host | Allowed profile fields plus expectedVersion; no scored identity edits without admin audit |
| GET `/admin/sessions` | Host | Filter phase, event, date, cursor |
| POST `/admin/sessions` | Host | six participant IDs, Big Shot ID, questionSetVersionId |
| POST `/admin/sessions/:id/seat-claims` | Host | Issue/rotate one seat's secret; return once |
| POST `/admin/sessions/:id/start` | Host | commandId, expectedVersion |
| POST `/admin/sessions/:id/pause` | Host | commandId, expectedVersion, reason |
| POST `/admin/sessions/:id/resume` | Host | commandId, expectedVersion, reason |
| POST `/admin/sessions/:id/next` | Host | commandId, expectedVersion; only settled nonfinal round |
| POST `/admin/sessions/:id/proxy-guess` | Host | target ID, current attempt, commandId, reason |
| POST `/admin/sessions/:id/void-round` | Host | current attempt, replacementQuestionVersionId, reason, expectedVersion |
| POST `/admin/sessions/:id/restart` | Host | reason, expectedVersion; old session cancelled, replacement created |
| POST `/admin/sessions/:id/cancel` | Host | reason, expectedVersion; zero standings contribution |
| POST `/admin/sessions/:id/void-results` | Administrator | completed session, reason; invalidate all six results |
| GET `/admin/sessions/:id/results` | Host | Raw metrics and integrity summary |
| GET `/admin/question-sets` | Host | Versions and status |
| POST `/admin/question-sets` | Administrator | Draft metadata and question version references |
| POST `/admin/questions` | Administrator | Draft prompt/options/key/explanation |
| PATCH `/admin/questions/:id` | Administrator | Draft edits only; published updates create new version |
| POST `/admin/question-sets/:id/publish` | Administrator | Freeze set after validation |
| GET `/admin/audit` | Host | Authorized event actions, paginated |
| GET `/admin/leaderboard.csv` | Host | Public column CSV, audit export |
| POST `/admin/award-resolutions` | Administrator | participant IDs, decision, reason; no raw score overwrite |
| GET `/health/live` | Infrastructure | Process liveness, no secrets |
| GET `/health/ready` | Infrastructure | Database/index/worker readiness, minimal public detail |

Event selection for admin calls comes from an authorized `eventId` query/body field; validate membership on every call. Never trust an event ID simply because it came from a host screen. Lists use cursor pagination, default 25 and maximum 100; return nextCursor and deterministic order. Leaderboard rows retain global ranks when a search/filter is applied.

## Example answer

```json
{
  "commandId": "97d68c4c-729a-4e98-b88e-5f1f797d8341",
  "roundAttemptId": "round-attempt-opaque-id",
  "optionId": "B"
}
```

Do not accept `isCorrect`, `lives`, `elapsedMs`, `participantId`, or `rank` in this request. Identity comes from the authenticated seat. A saved-answer response returns receipt ID, selected option, recorded elapsed time and version; never correctness before settlement.

## Idempotency and concurrency

Every mutation carries `commandId`; create a unique actor/command receipt with a hash of action/resource/normalized body. Same command and body returns previous result; same command with different body returns `IDEMPOTENCY_MISMATCH`. Answer and guess also enforce domain unique indexes so new command IDs cannot bypass one-submission limits.

Host transitions require `expectedVersion`; stale host controls return `STALE_STATE` and an authorized snapshot. Player answers use round-attempt identity and current phase/deadline guards rather than a stale global version from another player's submission. Concurrent responses should not be rejected merely because another player answered first; retry internal write conflicts against fresh session state.

## Error catalogue

| Code | UI reaction |
| --- | --- |
| INVALID_INPUT | Inline field errors, focus first invalid field |
| DUPLICATE_PARTICIPANT | Preserve form; mark participant-code field |
| SEAT_UNAVAILABLE | Show “Ask the host to restore your seat” |
| INVALID_CREDENTIAL | Generic join/login failure; no identity disclosure |
| ANSWER_ALREADY_SAVED | Restore saved receipt and locked answer |
| PHASE_CONFLICT / ROUND_SUPERSEDED | Fetch snapshot, replace stale question |
| DEADLINE_EXPIRED | Show closed state; never retry as a new answer |
| PAUSED | Display pause banner and disable game writes |
| INVALID_TARGET | Refresh permitted target choices |
| STALE_STATE | Refresh host controller and require action review |
| RATE_LIMITED | Show retry time; preserve input |
| TEMPORARILY_UNAVAILABLE | Keep unknown submission state, fetch receipt/snapshot before resending |

## CSV contract

UTF-8, header: `Rank,Participant Code,Display Name,Final Lives,Correct Answers,Total Time (ms),Total Time (s)`. Quote according to CSV rules and neutralize cells starting with formula triggers such as `=`, `+`, `-`, `@`, tab or carriage return. Use approved public identity only. Filename includes event slug and UTC timestamp. Exports are snapshots with standings version recorded in audit; no credentials or contacts.


---

<!-- SECTION: docs/08-REALTIME.md -->

# Realtime synchronization contract

Socket.IO supports live state delivery; HTTP owns writes. Socket connection authentication uses the same server-side credential session as HTTP. Validate origin, expiry, generation, revocation and event membership. Do not use socket ID as identity.

## Channels

- `event:{eventId}:public`: leaderboard version notifications and public status only.
- `session:{id}:player:{participantId}`: individualized sanitized snapshots.
- `session:{id}:host`: privileged snapshots for authorized organizers.

Room membership is assigned on the server from authenticated identity. A client cannot join arbitrary names. Public display subscribes by approved event slug with a public allowlist. On revocation, eject existing sockets; on reconnect run authorization again.

## Event schema

```json
{
  "type": "session.snapshot",
  "sessionId": "opaque",
  "stateVersion": 18,
  "serverNow": 1790000000000,
  "payload": {
    "phase": "QUESTION_ACTIVE",
    "paused": false,
    "roundNumber": 2,
    "roundAttemptId": "opaque",
    "deadlineAt": 1790000030000
  }
}
```

Every state-bearing event includes session identity, version and server time. Payload schema differs by role and phase. Full snapshots are preferred for a six-player bounded room; do not expose raw database objects.

## Events

| Direction | Event | Use |
| --- | --- | --- |
| Client → server | `session.subscribe` | Request permitted current session projection; ack success/failure |
| Client → server | `session.resync` | Last seen version; return full current authorized snapshot |
| Client → server | `clock.ping` | Receive server time for display offset estimation |
| Server → client | `session.snapshot` | Canonical view of current phase, timer, seats and own receipt |
| Server → client | `presence.changed` | Connected/disconnected indicator, advisory only |
| Server → client | `leaderboard.updated` | eventId, standings version, updatedAt; client refetches rows |
| Server → client | `credential.revoked` | Disable writes, leave channels, show restore instructions |
| Server → client | `service.recovering` | Non-secret outage/recovery banner |

A snapshot may include round outcome only after settlement. Before settlement: prompt/options, current lives, permitted role/seat data, aggregate response count and own saved-answer receipt. Big Shot target cards contain names and lives, never correctness, answer choice, exact response time or “wrong player” status.

## Client reconciliation algorithm

1. Subscribe after identity hydration; show synchronizing UI until initial snapshot arrives.
2. Replace state if incoming version is newer; ignore older snapshots. An identical version is safe to ignore unless filling an initial state.
3. With full snapshots, a version gap is recoverable by replacement; if an event is only a notification/delta, request a snapshot before applying derived changes.
4. On reconnect, page visibility return, route restore, command ambiguity or revoked/replaced round, request a fresh snapshot.
5. While connected, refresh active-game snapshot every 10 seconds as a fallback. Disconnected clients show a banner immediately and use bounded exponential reconnect delays with jitter (roughly 0.5 to 5 seconds).
6. Do not automatically queue a newly selected answer while offline. If a sent command has uncertain outcome, keep its command ID and query state before retrying the identical request. A retry after expiry cannot invent a timely submission.

## Display timer

Estimate server offset using a ping midpoint; sample multiple times and prefer low-round-trip samples. Render `max(0, deadlineAt - estimatedServerNow)` while active, or stored remaining duration while paused. Update display at most 4 times per second; announce only threshold changes to assistive tech. At zero disable local submit and await server closure. Client clock is advisory, including after tab throttling or sleep.

## Delivery and durability

Socket.IO's default delivery does not guarantee recovery of every message. Application snapshots and versioning therefore remain mandatory. Use a transactional outbox; dispatch only after commit, mark publish attempts, retry with backoff, and tolerate duplicate delivery. Reconnection recovery is an optimization, never the sole correctness mechanism. Keep answer keys out of the outbox payload; store projection references and build authorized payloads at dispatch.

## Out-of-order and privacy tests

Deliver versions 8, 10, 9; UI ends at 10. Revoke a host cookie during an active socket connection; privileged broadcasts stop. Connect participant A with room B's ID; subscription fails. Inspect all five guess-eligible cards; none reveals answer correctness. Restart backend after database commit before socket emit; snapshot restores committed result and outbox resumes.


---

<!-- SECTION: docs/09-SECURITY.md -->

# Authentication, privacy and fair play

## Threat model

Protect against seat impersonation, room-code enumeration, answer-key extraction, duplicate submissions, modified client clocks, replayed commands, cross-room access, unauthorized host actions, leaked projector data and accidental destructive administration. Organizers are trusted operators but actions remain auditable. A browser quiz cannot prevent a participant consulting another device; publish venue supervision rules rather than claiming perfect anti-cheat.

## Authentication decisions

Host accounts are provisioned by an administrator; no public organizer registration. Use an established password-hashing library with a current secure configuration selected at implementation. Store only password hashes. Login rotates a cryptographically random opaque session token. Keep token hashes server-side and tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies under the same origin. Suggested host inactivity timeout 30 minutes, absolute lifetime 12 hours; confirm event needs.

Players claim their assigned seat using room code, participant code, and a high-entropy one-time claim secret (at least 128 random bits). Room and participant codes alone are identifiers, not credentials. Host privately displays/prints per-seat QR/secret. Prefer secret in QR URL fragment, submit it to claim endpoint, immediately remove it from address history and never log it. The server consumes the claim atomically and issues a seat-scoped cookie. Refresh/reconnect uses that cookie. Device replacement requires host rotation; old generation is revoked and sockets disconnected. Default is one active credential generation per seat; duplicate tabs share seat identity but cannot submit twice.

## Request protection

- HTTPS throughout; HSTS once deployment is confirmed HTTPS-only.
- Explicit same-origin CORS; no wildcard with credentials.
- Validate Origin on HTTP writes and socket handshake; use CSRF token for credentialed mutations. Cookies alone are not sufficient CSRF protection.
- Apply JSON body limit (proposed 32 KB for gameplay) and schema allowlists. Reject unexpected mutation fields.
- Never accept raw MongoDB query objects/operators from a request. Validate IDs and escape user search text.
- Use Helmet or equivalent carefully configured headers, a restrictive CSP compatible with self-hosted assets, no inline executable snippets, no arbitrary HTML question rendering.
- Parameterize search/filter logic, constrain pagination, and render question/participant strings as text.
- Do not place session tokens in localStorage, public environment variables, telemetry or URLs after claim.
- Rate-limit login and join by several dimensions, not a tiny IP-only allowance that blocks all students on shared Wi-Fi. Starting targets: login 5 failed attempts/account/15 min with bounded delay; join 10 failed attempts/room+participant/5 min, plus generous network-wide abuse cap. Rehearse shared-NAT behavior. Gameplay limits tolerate double taps/retries (e.g. 10 writes/seat/second burst) while domain guards enforce one answer.

## Permission matrix

| Action | Public | Player | Big Shot | Host | Administrator |
| --- | --- | --- | --- | --- | --- |
| Read public standings | Yes | Yes | Yes | Yes | Yes |
| Read own room projection | No | Assigned only | Assigned only | Authorized event | Authorized event |
| Submit answer | No | Own seat | Own seat | No | No |
| Submit game guess | No | No | Own role | Explicit audited proxy | Explicit audited proxy |
| See answer keys | No | After settlement only | After settlement only | Authorized game/content | Authorized event |
| Register and operate rooms | No | No | No | Authorized event | Authorized event |
| Publish questions / void completed scores | No | No | No | No | Authorized event |
| Edit users/roles | No | No | No | No | Administrator |

## Answer secrecy

Use positive allowlist serializers. Never ship all questions in the frontend bundle, static JSON, route loader, initial HTML, source maps or public API. Serve only current published question text/options. Do not include hidden correctness fields and rely on CSS to hide them. Host answer inspection is a privileged deliberate panel, not part of the projector. Avoid revealing submission timing by individual target before the guess; publish aggregate count only.

## Audit contract

Log actor, event/session, action, reason, command ID, prior/new state version, timestamp, and affected IDs. Reasons required for pause, proxy guess, credential reset, void, restart, cancel, score invalidation and award resolution. Audit is append-only through the app; do not expose edit/delete routes. General logs exclude passwords, cookies, seat secrets, contacts and answer keys. Correlate errors by request ID.

## Privacy and consent

Display the purpose of collecting a name and public display code during registration. Offer an approved nickname where practical. College is optional; phone/email collection is disabled unless organizers need and approve it. Keep contact fields off player/projector/public export serializers. Document access and retention owners. Confirm poster/logo use permission before public release; do not invent sponsor relationships.

## Security release checks

Attempt role and ID swapping on every endpoint; inspect socket payloads and built frontend assets for keys; replay used seat claims; revoke active credentials; test CSRF rejection; test shared-network rate limits; review dependencies for known issues at implementation; restore a backup without exposing secrets. No security assurance is claimed until these tests are run.


---

<!-- SECTION: docs/10-DESIGN-SYSTEM.md -->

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


---

<!-- SECTION: docs/11-COMPONENTS.md -->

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


---

<!-- SECTION: docs/12-SCREENS.md -->

# Screen-by-screen UI specification

## Shared shells

**Public shell:** 72/64 px header, organizer mark + Technitude / Big Shot identity, navigation Rules / Leaderboard / Join. Active link has 2 px underline and text state. Footer has short event attribution and approved support link only. On mobile use a simple menu, not a large animated takeover.

**Player shell:** compact header with room code, own display name, role and connection status; main max 880; no marketing nav during active rounds. Persistent phase/timer area has predictable height. Bottom action region must never overlap answers or on-screen keyboard.

**Admin shell:** left navigation (Overview, Participants, Sessions, Question Sets, Leaderboard, Audit), top event label and account menu. Main max 1440 with 24 px gutters. Admin dark palette is flatter than landing: no poster behind tables. Host-only routes redirect unauthenticated users to login and show a clear forbidden state for insufficient roles.

Every screen supports initial loading, empty where applicable, error/retry, offline/stale, permission denied and session expiry. Use shared components rather than custom visual language per page.

## Route inventory and composition

### 1. Landing `/`

Desktop hero is a 7/5 split: left eyebrow “TECHNITUDE · BIG SHOT”, large heading “Think fast. Read the room.”, one-sentence gameplay explanation, primary “Join your room”, secondary “View leaderboard”, and compact “6 players / 5 questions / 5 starting lives” strip. Right displays the supplied poster as an image in its original 4:5-like portrait proportion with `object-fit:contain`; do not crop off CSI seal or Digital Apocalypse lettering. Quiet green edge line, no overlaid duplicate title on the poster itself.

Hero top/bottom padding 64–80, column gap 48. At <768, heading and CTA first, compact poster below with width min(100%, 360px). Avoid forcing the artwork to consume a whole phone screen before the join button. Below: three simple how-it-works cards (Answer / Make the read / Climb the board), short rules summary, leaderboard preview up to five rows. If no results, use honest empty copy. No invented schedule/countdown/prize strip. Landing art may load eagerly; below-fold assets lazy-load.

### 2. Rules `/rules`

H1 “How Big Shot works”; max 760 reading column. Ordered list with exactly six players, five rounds, one answer per question, five lives, Big Shot guess, transfer rule and ranking. Explain fixed-role advantage plainly if organizers retain it. Show approved timing, timeout, pause and tie policy. Include “Your answer is final after submission.” Footer CTA “Join your room”. Version/date of published rules visible. Draft rules must not masquerade as finalized.

### 3. Join `/join`

Centered max 480 card. Header “Enter your assigned room”; fields room code, participant code, individual claim secret (or QR prefill). Labels, privacy/help text, primary “Join room”. Show “Get your participant code and entry key from the host.” General invalid-credentials error avoids revealing whether a named participant exists. Trim codes, allow paste. QR-prefilled secret is removed from URL and hidden from ambient display. Loading locks action and retains input. Existing valid player cookie routes to current room with a resume option.

### 4. Lobby `/play/:sessionId`

One adaptive player route renders lobby, question, guess, round and completed states from server phase. Lobby shows “Waiting for the host”, room code, six player tiles, own highlighted tile, Big Shot badge and five starting lives. Presence is labeled separately from ready state. Ready toggle becomes “Ready” with check icon. Instruction: keep screen open; host starts when all six seats are ready. Show 4/6 ready count. No answer keys, question previews or game countdown unless host has actually started. Lobby background may have a faint static vertical green line; no poster texture behind names.

### 5. Active question, same player route

Top row round progress left, timer right. Question panel below with prompt, four answer controls, then action area. Current lives/role are secondary at top; no leaderboard distracting beside the answers. Layout order: heading/status → prompt → options → selected/submitted help → Submit answer. On desktop options may be 2×2 if text length supports it; phones always vertical. Selection is local until Submit. After save, lock answer and display “Answer saved. Waiting for the others.” Aggregate “4 of 6 answers received” is allowed. Do not reveal correctness yet.

Timeout: “Time is up. No answer was recorded for this round.” Only say this after authoritative state confirms timeout; at local zero while awaiting server use “Checking round status…”. Pause preserves draft and receipt and freezes timer. Reconnect overlay is a nonblocking banner unless state is untrusted; disable writes until resynced.

### 6. Big Shot guess, same player route

Only Big Shot sees interactive targets. Heading “Who got it wrong?”; helper “Choose one player. A correct guess transfers one life to you.” Five or fewer eligible cards, no correctness hints. Timer same location as answer timer. Chosen target summary and Confirm guess button. Button label may include first name but accessible name includes full display name/code if duplicates exist. Non-Big-Shot players see “Big Shot is making a choice” and current lives without live target selection exposure. No valid target triggers an immediate settled message, not an empty selection form. Guess expiry states “No guess recorded. Lives stay the same.”

### 7. Round result, same player route

Neutral result heading “Round 2 complete”. Outcome block: “Correct read: one life transferred” / “Miss: lives stay the same” / “No eligible incorrect answer: no transfer”. Show before→after life change with explicit signs, own answer result after settlement, correct option and short explanation if approved. Six-player life strip follows. Host-progression message “Waiting for the host to start the next question.” No participant Next button. Use one 180 ms fade or immediate state replacement under reduced motion. Do not auto-scroll the user away from reviewed content except when a new question starts; new question heading receives focus politely.

### 8. Completed result `/results/:sessionId`

Authorized participants see six-seat session table and own highlighted summary: final lives, correct out of five, total answer time, provisional global rank and standings updated time. “View global leaderboard” primary, “Read scoring rules” text link. Global rank can change as later rooms finish; say so. No “event winner” badge before organizers close competition. Voided result state explains that results were withdrawn for review without presenting stale official ranks.

### 9. Leaderboard `/leaderboard`

Heading “Global leaderboard”; event label, “Lives ↓ · Correct answers ↓ · Time ↑” caption, live/stale status and update time. Search by display name/code, paginated table, optional own-row locator for authenticated player. Preserve global ranks in search results. Ties share rank with small “Tie” label. No contact data. Offer “Pause live updates” for reading; when paused, queue a “New results available” button without moving rows. On empty results, explain first completion triggers rankings. Stale rows remain visible with clear timestamp.

### 10. Projector `/display`

Full-screen-friendly read-only leaderboard. Header 96 px, title 40–48, rows 28 px minimum at 1080p, 10 rows maximum per page; hide login/nav/forms and private session data. Show event name, scoring legend, update time and page position. Default display first page; opt-in auto-page interval 15 seconds with visible pause control, no animated vertical marquee. Test at viewing distance on actual display. Browser fullscreen requires user gesture via 44 px control and Exit hint. Black margins acceptable; never stretch text or poster. Small static theme strip may decorate header; opaque table background mandatory.

### 11. Admin login `/admin/login`

Centered 420 card with organizer identity, email, password with show toggle, “Sign in” and generic failure message. No public “Create admin account”. Return to original authorized route after login. Keep account recovery procedure as organizer-provided support text, not a fake reset link. Keyboard focus starts at heading or first field without unexpectedly opening mobile keyboard before interaction.

### 12. Admin overview `/admin`

Four metric cards: waiting participants, active sessions, completed sessions, participants with valid results. Counts derived from API. Main active-session list with room, phase, round, submission count, connection warnings and Open control. Side/top service health summary for host action, never secrets. Show recent audit actions. Empty state directs Register participants → Create session. Dashboard is not allowed to start/cancel sessions via ambiguous whole-card taps.

### 13. Participants `/admin/participants`

Search toolbar, status filter, Add participant action. Table columns code, name, optional college, assignment/score status, actions. Form drawer fields code/name/display name/optional college; optional contact behind approved configuration. Duplicate IDs show inline error. Editing during active play is restricted; preserve scoring identity. Waiting-pool selection appears here or linked setup; no hidden multiple-room assignment. Bulk import is deferred unless explicitly added and tested.

### 14. Session setup `/admin/sessions/new`

Three ordered sections: choose six participants from waiting pool; assign Big Shot from those six; choose published five-question set. Right summary at desktop, bottom summary mobile shows 6/6, role, question set, frozen time/rules. Sixth selection does not silently drop first; seventh is rejected with explanation. Start requires six authenticated ready seats; creating a room generates private seat claims first. Primary “Create room”, then lobby/controller with “Start game”; do not start immediately upon setup submission. Warn that fixed role affects ranking. Show unresolved rule blockers clearly.

### 15. Session controller `/admin/sessions/:id`

Top room/phase/version, pause/resume and connection status. Main 2/3 column current question/control; side 1/3 six-seat presence/submission/life roster. Explicit answer inspection accordion is host-only. Big Shot target/outcome and deadlines visible. Next enabled only after settlement. Recovery menu groups restore seat, proxy guess, void current round, restart and cancel; destructive actions separated from Next by space and menu confirmation. Require audit reason. Display recent actions and snapshot freshness. A stale controller disables transition until refresh; a 409 updates state and asks host to review action.

### 16. Question library `/admin/questions`

List sets and versions with Draft/Published badges. Edit draft prompt, four ordered options, correct radio key, explanation, difficulty label and reserve questions. Preview uses exact AnswerOption/question typography. Publish dialog validates five distinct main questions and reserve availability, warns published versions are immutable. Changing a published question creates a new version, not a mutation of active games. Mobile editor stacks preview below form. Never expose this route through public navigation.

### 17. Admin results `/admin/results`

Completed and voided sessions, six-row drill-down, scoring integrity indicator, CSV export, audit link. Administrator-only invalidation dialog names entire six-player result set and effects. Tie resolution form records award note without overwriting metrics; display unresolved/resolved award state. Export loading does not block unrelated navigation.

### 18. Audit `/admin/audit`

Filter by room, actor, action and date. Table timestamp, actor, action, reason, session, versions; expandable details with safe structured fields. Read-only; no delete/edit controls. Mask private information not needed for host task. Empty state “No matching actions.” Permission denied must not leak event logs.

### 19. Error and expired-session routes

404: “This page is unavailable”, return to home/join. 403: “You do not have access to this screen”, appropriate sign-in/back action. Expired player credential: “Ask the host to restore your seat”, no automatic new identity. Cancelled room: clear host reason if public-safe and no misleading active countdown. Service unavailable: retry, last-known-state timestamp and request ID. Never turn a backend error into a fake successful result.

## Content stress cases

Review all screens using 80-character names, duplicate names with distinct codes, 1000-character prompt, four 240-character options, ten lives, zero lives, five timeouts, 1000 leaderboard rows, empty rules metadata and offline mode. Content must wrap without overlapping action controls. Layout may scroll; gameplay content must never be clipped for a cinematic fixed viewport.


---

<!-- SECTION: docs/13-MOTION-ACCESSIBILITY.md -->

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


---

<!-- SECTION: docs/14-CONTENT-ASSETS.md -->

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


---

<!-- SECTION: docs/15-FRONTEND.md -->

# React frontend implementation contract

## Technology

React + Vite, JavaScript ES modules, React Router for navigation, a server-query cache such as TanStack Query for HTTP data, Socket.IO client for notifications, schema-based forms using the same contracts as the backend, Tailwind CSS + semantic CSS variables/global.css for styling. These supporting libraries are proposed selections; pin compatible releases during implementation. Native React state is sufficient for local gameplay drafts. Do not introduce Redux merely to copy every server field.

## State ownership

| State | Owner | Persistence |
| --- | --- | --- |
| Official phase/lives/deadline/answer receipt | Server snapshot | Database |
| Selected but unsent option/target | Feature component | Memory, optionally sessionStorage keyed to round attempt without secrets |
| Auth identity | Server cookie + `/auth/me` | Secure cookie, no token in localStorage |
| Server collections | Query cache | Memory; no offline private question bank |
| Menu/dialog/form draft | Local React state | Memory |
| Reduced motion/live-update pause preferences | OS + explicit UI preference | Local preference allowed |
| Display clock offset | Clock hook | Memory, periodically recalibrated |

A single snapshot reducer accepts only current-session, current-or-newer versions. Clear answer/guess drafts when roundAttemptId changes; preserve own confirmed receipt across refresh. Do not optimistically update lives, phase, rank or correctness. An optimistic visual selected option is fine because it is only a local draft.

## Component boundaries

`AppProviders`, `PublicLayout`, `PlayerLayout`, `AdminLayout`, `ProtectedRoute`, `GamePhaseRouter`, `QuestionPanel`, `AnswerOption`, `GuessPanel`, `TargetPlayerCard`, `RoundResult`, `SessionResult`, `LeaderboardTable`, `ProjectorBoard`, `ConnectionBanner`, `PhaseTimer`, `LifeCount`, `ConfirmActionDialog`, `AuditTable`.

Feature hooks: `useSessionSnapshot`, `useServerClock`, `useSubmitAnswer`, `useSubmitGuess`, `useAdminCommand`, `useLeaderboard`, `useConnectionStatus`. Hooks coordinate data, not independent game rules. GamePhaseRouter switches from server phase, with pause overlay handling orthogonal state.

## Routing

Public: `/`, `/rules`, `/join`, `/leaderboard`, `/display`.
Player: `/play/:sessionId`, `/results/:sessionId`.
Admin: `/admin/login`, `/admin`, `/admin/participants`, `/admin/sessions/new`, `/admin/sessions/:id`, `/admin/questions`, `/admin/results`, `/admin/audit`.

Direct deep links must hydrate auth and snapshot before rendering sensitive UI. Server supports SPA fallback for valid frontend paths while `/api/*` errors remain API errors. Route guards improve UX only; backend authorization remains mandatory. Unknown/forbidden/cancelled states have explicit screens.

## Rendering rules

- Render question/options as text; never `dangerouslySetInnerHTML` for authored or participant content.
- Long prompts/options wrap and extend page height. Do not use fixed-height clipping or ellipsis for answer text.
- Option keys are stable option IDs, not array index assumptions. Do not randomize order independently across devices; frozen question snapshot owns order.
- Use one shared HTTP client with credentials, CSRF headers, stable error mapping and request ID handling.
- Register socket listeners once per authenticated lifecycle and clean them up; React development strict-mode remounts must not duplicate subscriptions.
- Invalidate/refetch standings on version notifications; retain previous data and focus while refreshing.
- Route-level error boundaries show retry/help; avoid replacing an uncertain saved answer with a blank quiz.
- Disable actions while syncing, paused, expired, saving or unauthorized; show a reason near the relevant control.

## CSS and asset organization

Tailwind CSS is used for component and layout styling. `global.css` is the canonical source for global foundations and semantic tokens. React components use Tailwind utility classes mapping to these semantic CSS variables. Use `className="bg-[var(--bg-panel)] text-[var(--text-primary)]"` (or equivalent mapped theme) instead of arbitrary hex colors. Avoid inline dynamic styles except bounded computed progress values. Use `data-state`/`aria-*` selectors for clear state variants. No runtime random positions/glitch effects. Source poster is never bundled into quiz/admin chunks.

## Proposed npm scripts to implement

`dev` (web+server), `build`, `start`, `lint`, `format:check`, `test:unit`, `test:integration`, `test:e2e`, `test:load`, `seed:demo`, `db:indexes`, `verify:ledger`. These commands are desired implementation contracts, not commands available in this documentation-only pack.

## Frontend definition of done

Every screen in the screen specification is reachable under the correct role, all async states are implemented, schema errors map to visible fields, duplicate taps are safe, socket listeners do not accumulate, current question survives refresh, and screenshots pass the design/contrast review at target widths. No mock API is silently used when the real server fails.


---

<!-- SECTION: docs/16-TESTING.md -->

# Testing and acceptance plan

## Strategy

Use unit tests for deterministic rules, database integration tests against a replica set for concurrency/integrity, Playwright or equivalent multi-context browser tests for six devices, accessibility checks plus manual review, and a modest event-network load rehearsal. These tests are necessary because scoring and recovery are stateful; trivial tests mirroring CSS values are not a substitute.

## Core test matrix

| ID | Scenario | Expected assertion |
| --- | --- | --- |
| T01 | Register same normalized participant code twice | One participant, second conflict, original unchanged |
| T02 | Assign same participant to two rooms concurrently | Exactly one assignment transaction succeeds |
| T03 | Start with 5 seats / 7 seats / duplicate seat / missing role | All invalid starts rejected |
| T04 | Normal six-player five-question game | 30 responses, 5 settlements, 6 valid results, 30 total lives |
| T05 | Correct guess | Exactly +1 Big Shot, −1 target; no other changes |
| T06 | Wrong guess | All lives unchanged; settlement recorded |
| T07 | Everyone correct | No-target settlement, no guess controls/transfer |
| T08 | Only Big Shot wrong; others correct | No eligible incorrect target; no transfer |
| T09 | Several wrong targets | All eligible cards visible without correctness; any one wrong target may lose one life |
| T10 | Zero-life target / self-target / foreign seat | Reject invalid guess; no negative or created life |
| T11 | Answer timeout | Null answer, incorrect, exactly full configured duration |
| T12 | Sixth answer races deadline closer | Single closure and deterministic timely/late result |
| T13 | Double answer taps / 100 retries | One response; identical replay returns receipt; changed answer rejected |
| T14 | Duplicate concurrent guess | One settlement and one transfer |
| T15 | Host Next double-click | One next round, no skipped question |
| T16 | Pause/resume during answers | All clocks freeze; prior submissions retained; paused time excluded |
| T17 | Pause arrives at expired deadline | Expiry resolves first; no artificial extension |
| T18 | Player reconnect/refresh | Latest phase, own saved receipt, lives and deadline restored |
| T19 | Big Shot disconnect during guess | Room paused according to D14; host restores/resumes or audited proxy |
| T20 | Backend dies after DB commit before emit | Committed result restored, outbox resumed, no duplicate transfer |
| T21 | Old event after newer snapshot | UI never rolls back version |
| T22 | Two simultaneous sessions | No cross-room answers, presence, key or state data |
| T23 | Void current round after transfer | Superseded response/time/transfer excluded; correct earlier lives restored |
| T24 | Old round answer arrives after replay | ROUND_SUPERSEDED, new round unaffected |
| T25 | Restart/cancel | History retained, no stale results, locks and credentials updated |
| T26 | Fifth-round completion race | Exactly six results visible atomically; one completed scored attempt each |
| T27 | Ranking/ties | Correct three-key sort and competition ranks 1,2,2,4 |
| T28 | Same formatted time, different ms | Ordering follows raw ms; explanation available |
| T29 | Invalidated completed group | All six valid results removed; new standings version |
| T30 | Forged lives/correctness/timestamp | Reject/ignore forbidden fields, authoritative metrics unchanged |
| T31 | Public and player payload inspection | No answer key before settlement, future questions, private contacts or secrets |
| T32 | Expired/revoked credential over HTTP/socket | Both access paths denied; old device cannot write |
| T33 | CSRF, role swap, event swap, room enumeration | Authorized boundaries enforced; generic failure where appropriate |
| T34 | CSV cells with formula prefixes, commas, quotes/newlines | Valid escaped CSV; no executable spreadsheet formulas |
| T35 | Keyboard/VoiceOver/zoom/reduced motion | All core flows operable, understandable and visually stable |
| T36 | Actual projector | Rows readable at distance, no clipped values/private content |
| T37 | Slow network / offline during submit | Unknown state reconciles before retry; no false “saved” |
| T38 | Partial completion write failure | Transaction aborts, no partial group ranking |
| T39 | Same idempotency key changed body | Conflict, no new mutation |
| T40 | Duplicate participant names | Distinct codes in target/host selection prevent confusion |
| T41 | Shutdown/startup recovery | Nonterminal rooms safely paused and host can repair |
| T42 | Question edit after session starts | Frozen active question remains unchanged |

## Deterministic fixtures

Use synthetic participants P001–P006, distinct display names, five verified MCQs and at least two reserves. Fixture A has known hits/misses and hand-calculated final lives. Fixture B has everyone correct. Fixture C contains timeouts and pause intervals. Fixture D generates exact metric ties and near ties. Never use actual contact details in fixtures. Isolate test event IDs and mark demo records unscored.

Property-style checks: lives always sum to 30; no life below zero; correctCount between 0 and 5; totalTimeMs bounded; applying the same command repeatedly cannot alter result; reordering retries cannot change a committed decision; projection serializers contain only declared fields.

## Concurrency harness

Use separate API clients/DB sessions for racing requests; sending sequential requests in a loop does not test races. Force transaction conflicts around answer/close, guess/expiry, pause/answer and completion. Inject failure between persistence and notification. Assert database state and returned receipts, not only browser labels.

## Visual review matrix

Capture landing, join, lobby, question (long text), submitted, paused, reconnect, guess selected, round result, final result, leaderboard, projector, host controller and destructive dialog. Widths 320, 390, 768, 1024, 1440; projector 1920×1080. Review default/hover/focus/pressed/disabled/loading/error states. Confirm contrast values, 44 px targets, no clipping, no artwork under question text, motion reduction, and stable layout at font loading.

## Load rehearsal

Proposed scenario: 20 rooms/120 players, 5 hosts, 20 public viewers for 30 minutes, with burst submissions near the deadline, 10% client reconnects and standings refreshes. Measure p50/p95 command latency, event delivery lag, DB conflict/retry rate, CPU/memory, outbox age, socket reconnects and error rates. Tune target after actual attendance is known; do not claim this design supports an untested capacity.

## Release gates

All P0 integrity/security cases pass; manual six-device game passes; backups restore; no critical accessibility issue blocks join/answer/guess; actual venue network and projector pass; organizers sign rules/fairness. Keep a release evidence file with run date, commit, environment, results and unresolved noncritical issues. If a critical gate fails, retain rehearsal mode rather than publishing official scores.


---

<!-- SECTION: docs/17-IMPLEMENTATION-PLAN.md -->

# Implementation roadmap and backlog

## Planning assumption

One or two developers with MERN familiarity, organizer availability for rule decisions, and working database/hosting access. Suggested effort ranges total roughly 15–25 focused developer-days; this is a planning estimate, not a delivery promise. A deadline or team size was not supplied. Run phase gates rather than promising a date.

| Milestone | Work | Exit evidence | Indicative effort |
| --- | --- | --- | --- |
| M0 Decisions and content | Freeze rules, fairness, identity, timers, questions/reserves | Approved rule version and content list | 1–2 days |
| M1 Foundation | Workspaces, contracts, replica-set setup, auth, schema/indexes, CI | Secure login, persistence and index checks | 2–3 days |
| M2 Game engine | Assignment, states, answer timing, guesses, completion | Unit/integration race tests pass | 3–5 days |
| M3 Multiplayer vertical slice | Join, six screens, sockets, snapshots, reconnect | One complete six-device game | 2–3 days |
| M4 Operator tools | Participants, sets, pause, restore, void/restart, audit/export | Failure recovery rehearsed | 2–4 days |
| M5 Design implementation | Poster landing, tokens, components, all responsive states | Visual/accessibility review | 3–4 days |
| M6 Release rehearsal | Load, venue Wi-Fi, projector, backup/restore, handoff | Signed release checklist | 2–4 days |

Some UI foundation work can overlap engine development, but integration gates cannot be skipped.

## Prioritized backlog

**P0 — required for trustworthy live play**

- BS-001: implement shared enums and validators from API/database specs.
- BS-002: provision auth sessions and secure seat claims.
- BS-003: register/search participants and prevent concurrent double assignment.
- BS-004: freeze five-question set and fixed role in session snapshot.
- BS-005: implement authoritative answer clock and timeout closure.
- BS-006: implement eligibility, guess settlement, life conservation and final metrics.
- BS-007: transaction receipts, indexes, idempotency and outbox.
- BS-008: player state projection and reconnect resync.
- BS-009: host start/pause/resume/next/restore/cancel.
- BS-010: round void/replay, restart and completed-result invalidation.
- BS-011: global leaderboard query with exact ties and event isolation.
- BS-012: secret-free public/player serializers and authorization tests.
- BS-013: mobile player controls, focus/error states and readable timer.
- BS-014: actual-network rehearsal and verified backups.

**P1 — required for complete event delivery**

- BS-015: poster-inspired landing/rules pages and approved metadata.
- BS-016: question set editor and publish/version workflow.
- BS-017: projector route with pauseable live updates.
- BS-018: public CSV export and audit explorer.
- BS-019: complete state-specific copy and long-content responsive QA.
- BS-020: operator runbook, health metrics and release evidence.

**P2 — post-event enhancements**

Analytics, self-registration, certificates, multilingual UI, multi-event administration and alternative rule modes. No P2 feature should delay a verified P0 game flow.

## Recommended first implementation task

Build the pure game engine with synthetic fixtures: six participants, five rounds, timed responses, hits/misses, zero-life eligibility and shared ranks. Then persist it through transaction-backed services. This catches scoring errors before visual work hides them.

## Definition of done per ticket

Acceptance behavior demonstrated, validation and authorization present, loading/error/empty/reconnect states handled, applicable tests pass, docs updated for any changed contract, no unapproved rule variant, no secrets in fixtures/logs. UI ticket additionally needs mobile and keyboard review. Operator mutation additionally needs audit, idempotency, version conflict and rollback/recovery handling.

## Change control

Each rule change identifies affected PRD IDs, data migrations, API fields, UI copy, tests and standings compatibility. Keep a short decision record. Do not alter a live scored event's rules in place. Freeze dependencies and avoid nonessential upgrades immediately before the event.


---

<!-- SECTION: docs/18-OPERATIONS.md -->

# Setup, deployment and event-day operations

## Local environment plan

Provide Node.js supported LTS, npm workspaces, MongoDB replica set, and local HTTPS or suitable development cookie settings isolated from production. Choose actual versions during implementation and document them in the application README/lockfile. A single standalone MongoDB process without replica-set setup is insufficient for transactional integration tests.

Proposed environment keys:

| Key | Purpose | Secret? |
| --- | --- | --- |
| NODE_ENV | environment mode | No |
| PORT | HTTP/socket listener | No |
| MONGODB_URI | Replica-set connection | Yes |
| APP_ORIGIN | Exact public HTTPS origin | No |
| SESSION_SECRET | Server auth/CSRF cryptographic configuration | Yes |
| EVENT_SLUG | Default configured event reference | No |
| LOG_LEVEL | Structured logging level | No |
| TRUST_PROXY_HOPS | Explicit trusted reverse-proxy depth | No |
| BACKUP_DESTINATION | Approved backup reference | Potentially |

Actual rule values live in frozen database event/session records, not mutable environment variables. Frontend `VITE_*` values are public and must never contain database credentials, answer keys or session secrets. Create `.env.example` containing names/placeholders only when implementing; keep real `.env` out of source control.

## Hosting requirements

Long-running Node process with WebSocket support, TLS reverse proxy, graceful shutdown, managed process restart and a durable MongoDB replica set. Same-origin `/api` and socket paths simplify credentials. Avoid assuming a static-only hosting plan or short-lived request function can operate persistent game sockets/workers. Pick a provider after budget, region and network rehearsal; no provider price/capacity is assumed here.

## Deploy sequence

1. Run lint, unit/integration/browser tests and build on a fixed commit.
2. Back up database and record restore point; apply reviewed additive migrations/indexes.
3. Deploy staging and run a full synthetic game with no production scores.
4. Verify HTTPS/cookies/origin/proxy/socket upgrade, reconnect fallback and process readiness.
5. Deploy at a quiet time with no active scored rooms, verify health, then smoke-test an unscored room.
6. Record release commit, rules version, schema version and rollback target.

No deployment is performed by this planning pack. Use actual provider secrets management in implementation; do not paste secrets into documentation.

## Graceful shutdown and startup

On termination stop accepting new start commands, mark active rooms paused with system reason if database is available, persist state, finish in-flight transactions, disconnect with recovering notice, then exit within a bounded timeout. After an ungraceful outage, startup recovery finds nonterminal sessions and puts them into operator-review pause. It does not infer that missed real-world time was fair. Hosts decide resume or void/replay using audit. Deadline scanners start only after recovery and indexes/readiness checks.

## Health and observability

Track active rooms/sockets, command latency, rejected-answer reason counts, transaction retries, outbox backlog age, deadline lag, reconnect frequency and DB readiness. Alert operator when outbox age exceeds 5 seconds, deadline lag exceeds 2 seconds or storage is unavailable, using thresholds tuned in rehearsal. Do not publish infrastructure detail on public health endpoints. Logs include request/session IDs and action names without credential/answer/contact payloads.

## Backup and restore

Use managed point-in-time backup if available; otherwise scheduled encrypted database snapshots plus controlled exports. Proposed target: recover committed records to within 5 minutes and restore service within 30 minutes, verified by rehearsal; do not label these achieved guarantees. CSV is useful for standings recovery but cannot restore active game state or audit. Back up before opening, periodically during the event and after close. Restore into a separate environment, verify result counts and ledger integrity, then follow controlled cutover. Keep backup access restricted and align retention with privacy policy.

## Event opening checklist

- Confirm published rules, fixed-role fairness acceptance, exact question keys and reserve questions.
- Freeze event configuration and question versions; reset only demo data, never delete real history casually.
- Charge six player devices and host laptop; test actual venue Wi-Fi, alternate hotspot and projector.
- Verify host accounts, time synchronization, database health, socket connectivity and backup destination.
- Run one complete unscored session on actual devices; inspect raw leaderboard output and export.
- Assign host, technical operator and results approver; privately distribute seat credentials.

## During each group

Register/check IDs, select six eligible seats, choose Big Shot and approved set, distribute claims, verify all six ready, explain final submission/timing rules, start. Watch connection status and phase progress. After completion reconcile six result rows and confirm leaderboard version. Export periodic standings. Keep participant support instructions visible.

## Incident playbook

| Incident | Immediate action | Recovery |
| --- | --- | --- |
| One device loses network | Observe reconnect; if unfair interruption is substantial, pause whole room | Restore same seat/credential; resume or void current round with reason |
| Big Shot drops in guess | Automatic room pause under D14 | Host restores device or records stated guess via audited proxy after resume |
| Backend/database unavailable | Stop starting games; display last-known data as stale | Recover persistence, inspect paused rooms, resume only after integrity check |
| Wrong question/key discovered | Pause, restrict further exposure | Void/replay current round with reserve; older/complete defect uses session-level invalidation |
| Accidental destructive request | Confirmation/version guard should block ambiguity | Inspect audit; restore via supported replay, never direct unlogged DB editing |
| Projector loses feed | Keep gameplay independent | Reopen public display; last timestamp identifies freshness |
| Duplicate/incorrect participant identity | Do not merge active scores casually | Administrator reviews identity, audits correction and invalidates/replays if needed |

## Event close

Stop new scored sessions, finish or explicitly cancel active ones, verify ledger/results counts, resolve award ties separately, mark standings finalized, export approved public results, back up, revoke temporary credentials, and schedule retention cleanup. Do not announce a final winner while rooms remain unfinished unless organizers explicitly define that cutoff.


---

<!-- SECTION: docs/19-TRACEABILITY.md -->

# Source-to-implementation traceability

| PDF requirement | PRD | Main specification | Test |
| --- | --- | --- | --- |
| Register unique participant ID | FR-01 | Database / API / Participants screen | T01 |
| Waiting pool and group of six | FR-02–03 | Assignment transaction / Setup screen | T02–03 |
| One Big Shot, five starting lives | FR-05 | Decisions / Game invariants | T04–06 |
| Same five questions | FR-06 | Frozen question snapshots | T04, T42 |
| One answer and response time | FR-07–08 | Game rules / API | T11–13 |
| Guess wrong-answer participant | FR-09 | Eligibility and guess screen | T05–10 |
| Atomic life transfer | FR-10 | Transaction boundary | T14, T20 |
| Round results and next phase | FR-11 | State machine / Player route | T15–17 |
| Complete group and global scores | FR-12–13 | Results / Leaderboard | T26–29, T38 |
| Reconnect same participant | FR-14 | Auth generation / Realtime | T18–19, T32, T37 |
| Pause/reset/void emergency control | FR-15–16 | Recovery / Admin controller | T16–17, T23–25, T41 |
| CSV export and audit | FR-17, FR-20 | API / Security / Audit screen | T34 |
| Phones and projector | FR-18 | Design/screens/accessibility | T35–36 |
| Secure organizer login | FR-19 | Security / Login screen | T31–33 |
| Tie or technical issue resolution | FR-20 | Award resolution separate from metrics | T27–29 |

## Poster-to-design traceability

| Observed motif | Token/component | Applicable screens |
| --- | --- | --- |
| Charcoal industrial structures | Canvas/panel/raised surfaces | All |
| Green energy | Muted accent, primary button, selected border | All, strongest on landing |
| Metallic white lettering | Off-white display headings | Landing/page titles |
| Circular CSI emblem | Approved organizer mark | Landing/header |
| Dense cables and lightning | Static poster artwork only | Landing, optional lobby decoration |
| Centre beam | Quiet vertical line/corner accents | Landing/lobby |

## Cross-document consistency checks

All documents must preserve six players, five logical rounds, five starting lives, fixed Big Shot default, no miss penalty, server time, no early answer reveal, life conservation, one valid scored attempt, shared competition rank, room-wide pause, audit-preserving reset, JavaScript and restrained motion. Any accepted change updates this matrix and all dependent tests.

## Deliberately unresolved inputs

Event date/venue/contacts/prizes, official logo assets, organizer acceptance of fixed-role fairness, timing values, accommodation policy, actual attendance/network, final question content and hosting budget. These are listed as organizer decisions; their absence is not covered up with invented content.


---

<!-- SECTION: docs/20-RISKS.md -->

# Risk register

| Risk | Severity | Mitigation / owner |
| --- | --- | --- |
| Fixed Big Shot has lives-first ranking advantage | High | Organizer accepts/publishes or revises competition before coding freeze |
| Later groups know repeated questions | High | Organizer-approved comparable sets, controlled exposure and venue supervision; difficulty equivalence still a limitation |
| Network latency affects recorded time | High | Publish server-time policy, use same venue network, rehearse, allow room-wide recovery |
| Duplicate writes or partial results | Critical | Database transaction guards, unique indexes, idempotency and race tests / backend |
| Correctness leaks through payloads | Critical | Allowlist projections, inspect HTTP/socket/bundle / backend and QA |
| Seat impersonation from room code | High | Per-seat one-time secret and revocation / backend and host |
| Wrong key discovered after play | High | Human content review, reserves, immutable versions, audited invalidation / organizer |
| Eye strain from poster effects | Medium | Opaque gameplay panels, restrained green, no flicker/particles / design |
| Small text on projector | Medium | Dedicated display scale and actual-distance rehearsal / frontend |
| Unscoped admin action alters wrong room | High | Visible room/phase, expectedVersion, confirmation/reason / frontend and backend |
| Backend restart loses timers | High | Durable deadlines and startup pause/recovery / backend |
| Rate limiting blocks shared Wi-Fi | Medium | Multi-key limits and NAT rehearsal / backend |
| Dependency/provider assumptions drift | Medium | Verify supported releases and hosting capabilities during implementation / technical owner |
| Scope expands into payments/certificates | Medium | Maintain MVP boundary and separately estimate enhancements / project owner |
| Planning docs mistaken for tested product | High | Keep explicit documentation-only status and require release evidence / project owner |

## Readiness rubric

Green: rules signed, engine/recovery/security tests pass, content approved, full device rehearsal passes. Amber: cosmetic defects or optional features incomplete with no impact on scoring/accessibility. Red: unresolved fairness publication, data integrity failures, answer leakage, missing recovery/backup, or untested event network. Do not treat visual polish as evidence that a red system is safe to use for official results.


---

<!-- SECTION: docs/21-SOURCES.md -->

# Source register

## User-provided sources

- `Technitude_Big_Shot_Tech_Workflow.pdf`: eight-page game workflow; text extracted and core rules page visually reviewed. Page references appear in source analysis and traceability.
- `Techinitude.png`: visually reviewed in full; source of palette/mood/composition and Digital Apocalypse theme. Original sources are copied unchanged into `references/` in the download bundle.

## Official technical references checked 30 September 2026

- [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/): transactional deployment prerequisites. The proposed database uses a replica set rather than standalone mode.
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/): multi-document consistency context.
- [Socket.IO delivery guarantees](https://socket.io/docs/v4/delivery-guarantees/): default delivery is at most once; application retry/acknowledgement and persistence design remains necessary.
- [Socket.IO connection state recovery](https://socket.io/docs/v4/connection-state-recovery/): recovery may fail; full synchronization fallback remains required and adapter compatibility must be checked.
- [Express production security](https://expressjs.com/en/advanced/best-practice-security/): production security guidance relevant to TLS, headers and credential protection.
- [React creating an app](https://react.dev/learn/creating-a-react-app): current React setup context. The Vite SPA + Express split is a project-specific architecture decision for this MERN brief.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): normative accessibility target.
- [W3C contrast minimum](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum): text contrast thresholds.
- [W3C pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide): motion/auto-update considerations.
- [W3C animation from interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions): reduced nonessential motion; distinguish extra comfort measures from AA claims.

## Interpretation

Architecture, timings, tokens, fonts, budgets, endpoint names, retention periods and estimates are original proposed decisions tailored to this project. Sources do not endorse this particular product or prove its future compliance/performance. Recheck library/provider compatibility and security guidance when selecting actual versions. No implementation tests were run because this deliverable is a documentation pack.


---

<!-- SECTION: docs/22-HANDOFF-CHECKLIST.md -->

# Developer handoff and release checklist

## Before coding

- [ ] Read README, PRD, decision register, game engine, design system and AGENTS.
- [ ] Confirm event name/logo permissions and missing event facts.
- [ ] Organizer accepts fixed-role fairness or approves a revised rule version.
- [ ] Confirm answer/guess timers, zero-life behavior, tie policy, replay policy and accommodations.
- [ ] Prepare five-question sets plus reserve questions; verify keys.
- [ ] Confirm team, deadline, expected devices and hosting budget.

## Backend completion

- [ ] Shared validation and explicit role/event authorization on all routes.
- [ ] Transaction-capable database and production indexes verified.
- [ ] One answer/guess, authoritative timer, life conservation and completion transactions tested.
- [ ] Secure seat claim, credential revocation and no secret payload leakage.
- [ ] Pause/reconnect/void/restart/cancel/results invalidation audited and tested.
- [ ] Outbox, versioned snapshots and startup recovery working.
- [ ] Ranking/ties/CSV correct and no duplicate scored attempt.

## UI completion

- [ ] Poster theme recognizable without bright full-screen neon.
- [ ] All tokens and type/spacing choices match specifications.
- [ ] Buttons/fields/options/targets cover all interaction states.
- [ ] Every route includes loading/error/empty/stale/permission behavior.
- [ ] Phones, long names/questions, keyboard, zoom and reduced motion checked.
- [ ] Player state never reveals correctness before settlement.
- [ ] Projector actually readable and public-only.

## Release completion

- [ ] Test matrix P0 cases pass with evidence.
- [ ] Six actual devices finish a full game on venue network.
- [ ] Backup restored and reconciled; operator recovery rehearsal passes.
- [ ] Rules/content/dependencies frozen for event.
- [ ] Monitoring, escalation contacts and host instructions available.
- [ ] Demo data excluded; event close/finalization process agreed.

## Suggested implementation prompts

**Foundation:** “Read AGENTS.md, PRD, architecture, database and API. Implement the JavaScript workspace foundation, schemas, indexes, authenticated roles and validated contracts. Keep organizer decisions explicit. Do not fabricate production credentials or event metadata. Report what is implemented and actually tested.”

**Game engine:** “Implement the state machine and transactional commands exactly from game rules, database and realtime documents. Start with pure rules and meaningful concurrency tests. Preserve one answer per attempt, no early answer leakage, total lives 30, room isolation and atomic six-result completion.”

**UI:** “Read source analysis, design system, components, screens and accessibility. Implement the complete React interface in JavaScript using the supplied poster for atmosphere. Use calm opaque gameplay surfaces, precise tokens, all interaction states and responsive layouts. Bind to real contracts; do not silently substitute fake scores.”

**Operations review:** “Use the testing and operations documents to run a complete six-device rehearsal, disconnect/restore, pause, void/replay and backup restore. Record evidence and unresolved release blockers. Do not claim a live event is ready from screenshots alone.”

## Pack status

Requirements and proposed design are documented. Organizer choices are not yet signed. Application implementation, UI screenshots, automated tests, capacity measurements, deployment and event rehearsal remain future work.


---

<!-- SECTION: docs/23-DOCUMENT-VALIDATION.md -->

# Documentation validation record

Prepared 30 September 2026. This record applies to the planning pack only.

## Completed checks

- Read the eight-page PDF text and visually inspected its core rules page.
- Visually inspected the complete supplied poster.
- Distinguished PDF facts, visual observations and proposed decisions.
- Checked every local Markdown link in the pack; all target files exist.
- Checked fenced-code delimiter balance and removed generation placeholders.
- Calculated six important token contrast pairs; ratios are recorded in the design system.
- Cross-checked player/round/life counts, ranking order, fixed-role fairness note, server authority, hidden correctness, replay identity and completion atomicity across the main documents.
- Included unchanged copies of both original references in the download bundle.

## Not performed or claimed

No application was built or deployed. No game unit/integration/browser/load tests, rendered UI accessibility audit, device rehearsal, organizer sign-off or backup restore were performed. Those are specified as implementation/release work. Palette calculations do not prove rendered WCAG conformance.

## Coverage and limits

The pack contains 30 Markdown documents covering product, rules, design, architecture, data, API, realtime, security, frontend, QA, operations and project-agent workflows. Detailed coverage is not a promise that no new requirement will emerge. Missing organizer inputs and policy choices are explicitly tracked rather than invented.


