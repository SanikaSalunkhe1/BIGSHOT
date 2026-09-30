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
