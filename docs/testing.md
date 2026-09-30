# Testing Strategy

Three layers: Unit (Vitest), Integration (Vitest + supertest), E2E (Playwright).

---

## 1. Unit Tests — `apps/server/tests/unit/`

### 1.1 `transitions.test.js`
- [ ] WAITING → QUESTION_ACTIVE publishes Q[0]
- [ ] QUESTION_ACTIVE rejects second submit with same key
- [ ] QUESTION_ACTIVE → ANSWERS_LOCKED on all submitted
- [ ] QUESTION_ACTIVE → ANSWERS_LOCKED on 30s timer
- [ ] ANSWERS_LOCKED → BIG_SHOT_GUESS with eligible list
- [ ] BIG_SHOT_GUESS → ROUND_RESULT on guess submit
- [ ] BIG_SHOT_GUESS → ROUND_RESULT on timeout (guess=null)
- [ ] BIG_SHOT_GUESS → ROUND_RESULT when no wrong answers
- [ ] ROUND_RESULT → QUESTION_ACTIVE for i<4
- [ ] ROUND_RESULT → COMPLETED for i=4

### 1.2 `scoring.test.js`
- [ ] Comparator: higher lives first
- [ ] Tie-break: correctCount higher
- [ ] Tie-break: totalTimeMs lower
- [ ] Perfect tie → shared rank
- [ ] CSV export column order

### 1.3 `lifeTransfers.test.js`
- [ ] Correct guess, target ≥1 → target-1, bigshot+1
- [ ] Correct guess, target=0 → no change to either
- [ ] Wrong guess → no change
- [ ] Timeout → no change
- [ ] Duplicate guess key → no second transfer

### 1.4 `idempotency.test.js`
- [ ] Same answer key twice → one response doc
- [ ] Same guess key twice → one guess doc
- [ ] Keys are UUID v4 format

---

## 2. Integration Tests — `apps/server/tests/integration/`

### 2.1 REST
- [ ] POST /participants duplicate → 409
- [ ] POST /sessions with 5 players → 400
- [ ] POST /sessions with 6 players + 5 questions → 201
- [ ] GET /leaderboard returns sorted entries
- [ ] Admin route without token → 401

### 2.2 Socket
- [ ] player:join issues token and state
- [ ] player:reconnect restores state
- [ ] answer:submit before QUESTION_ACTIVE → error
- [ ] guess:submit by non-Big-Shot → NOT_BIG_SHOT
- [ ] Two sessions, message isolation

---

## 3. E2E — `apps/web/tests/e2e/`

Playwright runs 7 browser contexts (6 players + 1 admin).

### 3.1 Scenario A — All Correct
- 6 players join → admin starts → all answer correctly → guess phase auto-skips → next question.

### 3.2 Scenario B — Big Shot Guesses Correctly
- 2 players answer wrong → Big Shot picks one → target -1, Big Shot +1.

### 3.3 Scenario C — Big Shot Guesses Wrong
- Big Shot picks a correct-answerer → no transfer.

### 3.4 Scenario D — Disconnect & Reconnect
- Player closes tab mid-question → reopens → enters token → sees restored state.

### 3.5 Scenario E — Concurrent Sessions
- Two sessions in parallel → leaderboard has both → no cross-talk.

### 3.6 Scenario F — Server Restart
- Kill server mid-session → restart → state recovered within 5s.

### 3.7 Scenario G — Full 5-Question Session
- Complete 5 rounds → session complete → leaderboard updates.

---

## 4. Manual Pre-Event Checklist

- [ ] Projector shows leaderboard at readable size from 10 ft
- [ ] All 6 phones join via QR in < 30s
- [ ] Answer round-trip < 300ms on event Wi-Fi
- [ ] Backup export runs and opens in Excel
- [ ] Admin can void a round cleanly
- [ ] Admin can reset a session with typed confirmation
- [ ] Server restart mid-game recovers in < 5s
- [ ] Two sessions concurrently → leaderboard correct
- [ ] Zero-life player guess → no transfer, no gain
- [ ] All-correct round → guess phase skips

---

## 5. Load Test (Pre-Event)

- 3 concurrent sessions × 6 players = 18 sockets.
- Each player sends 5 answers = 90 answer events.
- Measure: p95 ack latency, memory, CPU.
- **Pass:** p95 < 300ms, memory < 300 MB.

---

## 6. Test Data

`seed/questions.json` contains at least 30 questions so multiple sessions don't reuse the same 5.

`seed/seed.js` inserts:
- 1 admin (env-driven)
- 30 questions
- 0 participants (created live)
```
