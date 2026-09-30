# Game State Machine

**Every transition is pure and lives in `apps/server/src/engine/transitions.js`.**
**The engine applies transitions and broadcasts effects via Socket.IO.**

---

## 1. States

```
WAITING
QUESTION_ACTIVE
ANSWERS_LOCKED
BIG_SHOT_GUESS
ROUND_RESULT
COMPLETED
```

Plus a modifier: `PAUSED` (orthogonal flag on any active state).

---

## 2. Diagram

```
                ┌──────────┐
                │ WAITING  │ ◄── admin creates session, 6 players join
                └────┬─────┘
                     │ admin:start
                     ▼
            ┌────────────────────┐
            │ QUESTION_ACTIVE    │  publish Q[i], start per-player timers
            └─────────┬──────────┘
                      │ all submitted OR 30s elapsed
                      ▼
            ┌────────────────────┐
            │ ANSWERS_LOCKED     │  server computes correctness
            └─────────┬──────────┘
                      │ auto-advance
                      ▼
            ┌────────────────────┐
            │ BIG_SHOT_GUESS     │  Big Shot submits guess (15s window)
            └─────────┬──────────┘
                      │ guess submitted OR 15s elapsed
                      ▼
            ┌────────────────────┐
            │ ROUND_RESULT       │  show transfer, updated lives (5s auto)
            └─────────┬──────────┘
                      │ i < 4 → next question
                      │ i = 4 → complete
                      ▼
            ┌────────────────────┐
            │ COMPLETED          │  compute leaderboard entry
            └────────────────────┘
```

---

## 3. Transition Table

| From | Trigger | To | Side effects |
|---|---|---|---|
| WAITING | `admin:start` | QUESTION_ACTIVE | Persist startedAt, publish Q[0], start per-player timers |
| QUESTION_ACTIVE | all submitted | ANSWERS_LOCKED | Compute correctness, persist responses, clear timers |
| QUESTION_ACTIVE | 30s timer | ANSWERS_LOCKED | Mark unanswered as null/incorrect |
| ANSWERS_LOCKED | auto | BIG_SHOT_GUESS | Broadcast eligible list, start 15s timer |
| BIG_SHOT_GUESS | guess submitted | ROUND_RESULT | Validate guess, atomic life transfer, persist guess |
| BIG_SHOT_GUESS | no valid target | ROUND_RESULT | Broadcast `reason: NO_WRONG_TARGET` |
| BIG_SHOT_GUESS | 15s timer | ROUND_RESULT | Guess = null, no transfer |
| ROUND_RESULT | 5s auto, i < 4 | QUESTION_ACTIVE | index++, publish next Q |
| ROUND_RESULT | 5s auto, i = 4 | COMPLETED | Compute leaderboard entry |
| COMPLETED | — | — | Terminal |

**Pause:** `admin:pause` sets `paused = true`, freezes timers, broadcasts. `admin:resume` restores.

**Void round:** `admin:voidRound` reverts lives to pre-round snapshot, marks responses voided, re-enters QUESTION_ACTIVE for the same question index.

---

## 4. Invariants (must always hold)

1. `0 <= currentLives <= 5` for every player.
2. Sum of lives across session = 30 minus any lost to zero-floor.
3. `stateVersion` increments on every state-mutating event.
4. Exactly one guess record per `(sessionId, questionId)`.
5. Exactly one response record per `(sessionId, participantId, questionId)`.
6. `correctOptionIndex` never appears in any client-bound payload before `ANSWERS_LOCKED`.
7. `currentQuestionIndex ∈ [0, 4]` during play.
8. A session in COMPLETED has exactly one leaderboard entry per player.

---

## 5. Timers

All timers are server-side, keyed by `sessionId + phase`.

```
answerTimer  : 30_000 ms
guessTimer   : 15_000 ms
resultTimer  : 5_000 ms
```

On server boot, for any session not COMPLETED:
- Reconstruct current phase from Mongo.
- Compute `elapsed = Date.now() - phaseStartedAt`.
- If `elapsed >= limit`, immediately trigger the transition.
- Else, reschedule with remaining time.

---

## 6. Reconnect Protocol

1. Client sends `player:reconnect { token }`.
2. Server looks up token → sessionId + participantId.
3. If the participant was marked `offline`, mark `online` and broadcast `player:connection`.
4. Server emits `session:state` — full snapshot.
5. Client discards local state, re-renders.

No incremental resync. No partial patches. Always full snapshot.
```
