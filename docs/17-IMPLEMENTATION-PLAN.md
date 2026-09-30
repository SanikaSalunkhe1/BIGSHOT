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
