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
