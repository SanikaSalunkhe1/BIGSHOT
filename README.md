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
