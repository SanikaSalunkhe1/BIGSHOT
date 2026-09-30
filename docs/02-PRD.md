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
