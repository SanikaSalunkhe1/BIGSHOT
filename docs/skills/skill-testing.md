# Skill: Testing

Three layers: Unit, Integration, E2E. Vitest for unit/integration, Playwright for E2E.

---

## 1. Folder Layout

```
apps/server/tests/
  unit/
    transitions.test.js
    scoring.test.js
    lifeTransfers.test.js
    idempotency.test.js
  integration/
    rest.test.js
    sockets.test.js

apps/web/tests/e2e/
  full-session.spec.js
  disconnect.spec.js
  concurrent.spec.js
```

---

## 2. Vitest Config (server)

```js
// apps/server/vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.js'],
  },
});
```

`tests/setup.js` spins up an in-memory Mongo (`mongodb-memory-server`) and clears it between tests.

---

## 3. Writing a Unit Test

```js
import { describe, test, expect } from 'vitest';
import { compareEntries } from '../../src/engine/scoring.js';

describe('compareEntries', () => {
  test('higher lives win', () => {
    const a = { finalLives: 7, correctCount: 3, totalTimeMs: 10000 };
    const b = { finalLives: 6, correctCount: 5, totalTimeMs: 5000 };
    expect(compareEntries(a, b)).toBeLessThan(0);
  });
});
```

---

## 4. Writing a Socket Integration Test

```js
import { io } from 'socket.io-client';

test('join + submit answer', async () => {
  const client = io('http://localhost:4000');
  const join = await new Promise(r => client.emit('player:join', {
    sessionId: 'G001', participantId: 'P001',
  }, r));
  expect(join.ok).toBe(true);
  // ... trigger start via admin client
  const ack = await new Promise(r => client.emit('answer:submit', {
    idempotencyKey: 'k1', questionId: 'q1', answerIndex: 2,
  }, r));
  expect(ack.ok).toBe(true);
});
```

---

## 5. Playwright E2E

```js
// apps/web/tests/e2e/full-session.spec.js
import { test, expect } from '@playwright/test';

test('full 6-player session', async ({ browser }) => {
  const admin = await browser.newContext();
  const players = await Promise.all(
    Array.from({ length: 6 }, () => browser.newContext())
  );
  // join, start, answer, guess, verify leaderboard
});
```

Run with:
```
npx playwright test --workers=1
```

`--workers=1` keeps timings deterministic.

---

## 6. Coverage Targets

| Layer | Target |
|---|---|
| `engine/transitions.js` | 100% |
| `engine/scoring.js` | 100% |
| `engine/GameEngine.js` | ≥ 90% |
| Routes | ≥ 80% |
| Frontend stores | ≥ 80% |

---

## 7. What to Test First (Priority Order)

1. Life transfer atomicity (dupe prevention)
2. State machine transitions
3. Leaderboard comparator + ranks
4. Reconnect flow
5. Concurrent sessions isolation
6. Server restart recovery

---

## 8. Continuous Running

Before every event:
```
npm run test         # unit + integration
npm run test:e2e     # playwright
npm run seed         # fresh questions
npm run dev          # smoke test manually
```

No CI/CD — run locally before pushing.
```
