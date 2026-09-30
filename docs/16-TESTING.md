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
