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
