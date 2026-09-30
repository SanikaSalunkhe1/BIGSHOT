# Skill: Backend Game Engine

**File:** `apps/server/src/engine/GameEngine.js`
**Rule:** All state transitions live here. No route or socket handler mutates state directly.

---

## 1. Engine Responsibilities

- Hold in-memory `Map<sessionId, SessionState>`
- Apply pure transitions from `transitions.js`
- Manage timers via `timers.js`
- Persist every mutation to Mongo (write-through)
- Emit socket events via a `broadcast` callback injected at boot
- Recover state on server boot

---

## 2. SessionState Shape (in-memory)

```js
{
  sessionId,
  status,                 // WAITING | QUESTION_ACTIVE | ...
  paused: false,
  bigShotPlayerId,
  questionIds: [...],
  currentQuestionIndex: 0,
  stateVersion: 0,
  phaseStartedAt: Date,
  players: {
    [participantId]: {
      participantId,
      currentLives: 5,
      totalCorrect: 0,
      totalTimeMs: 0,
      connectionStatus: 'online',
      lastAnswer: null,
      socketId: null,
    }
  },
  responses: { [questionId]: { [participantId]: {...} } },
  guesses:   { [questionId]: {...} },
}
```

---

## 3. Writing a New Transition

1. Add a pure function to `transitions.js`:
   ```js
   export function applySubmitAnswer(state, payload, ctx) {
     if (state.status !== 'QUESTION_ACTIVE') throw new RejectError('INVALID_STATE');
     if (ctx.idempotencySeen(payload.idempotencyKey)) return { state, effects: [] };
     // ... mutate a COPY of state
     return { state: next, effects: [ /* broadcast events */ ] };
   }
   ```
2. Never mutate the input `state` — always return a new object.
3. Effects are declarative: `{ type: 'broadcast', room, event, payload }` or `{ type: 'persist', doc }`.
4. The engine applies effects after the transition returns.

---

## 4. Idempotency Pattern

Every write path:
```js
if (ctx.idempotency.has(key)) return ctx.idempotency.get(key);
ctx.idempotency.set(key, result);
```

Idempotency map is per-session, cleared when session completes.

---

## 5. Life Transfer — Atomic Pattern

```js
function transferLife(state, targetId, bigShotId) {
  const target = state.players[targetId];
  const bigshot = state.players[bigShotId];
  if (target.currentLives <= 0) {
    return { transferred: false, reason: 'TARGET_ZERO_LIVES' };
  }
  target.currentLives -= 1;
  bigshot.currentLives += 1;
  return { transferred: true, reason: 'CORRECT' };
}
```

Never allow negative lives. Never transfer when target is at 0.

---

## 6. Persist Pattern

After applying a transition, the engine:
1. Increments `stateVersion`.
2. Writes to Mongo:
   - `Session.updateOne({ sessionId }, { $set: {...}, $inc: { stateVersion: 1 } })`
   - Per-player: `SessionPlayer.updateOne(...)`
   - Insert `Response` or `Guess` (with unique index → catches dupes).
3. On Mongo error: retry 3× exponential backoff, then log and continue.

---

## 7. Recovery on Boot

```js
async function recoverSessions() {
  const sessions = await Session.find({ status: { $ne: 'COMPLETED' } });
  for (const s of sessions) {
    const state = await rebuildStateFromMongo(s);
    engine.sessions.set(s.sessionId, state);
    resumeTimerForPhase(state);
  }
}
```

`rebuildStateFromMongo` reads session, sessionPlayers, responses, guesses and reconstructs the in-memory shape.

---

## 8. Testing a Transition

Every transition gets a Vitest test in `apps/server/tests/unit/transitions.test.js`:

```js
import { applySubmitAnswer } from '../../src/engine/transitions.js';

test('rejects submit in WAITING', () => {
  const state = { status: 'WAITING', players: {} };
  expect(() => applySubmitAnswer(state, {}, {})).toThrow('INVALID_STATE');
});
```

Test these cases for every transition:
- Happy path
- Wrong state
- Duplicate idempotency key
- Boundary (0 lives, all submitted, timeout)
```
