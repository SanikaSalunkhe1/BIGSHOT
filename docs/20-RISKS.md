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
