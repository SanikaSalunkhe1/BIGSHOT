# API Contract — REST + Socket.IO

---

## Part A — REST

Base URL: `/api`
Content-Type: `application/json`
Admin auth: `Authorization: Bearer <jwt>`

---

### A.1 Health

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/healthz` | none | — | `{ ok: true, uptime, mongo: 'up'\|'down' }` |

---

### A.2 Auth

**POST `/admin/login`**
```json
// req
{ "username": "admin", "password": "..." }
// res 200
{ "token": "<jwt>" }
// res 401
{ "error": "INVALID_CREDENTIALS" }
```

**POST `/admin/logout`** — auth required.
```json
// res 200
{ "ok": true }
```

---

### A.3 Participants

**POST `/participants`** (admin)
```json
// req
{ "participantId": "P001", "name": "Aarav", "college": "IITB", "contact": "..." }
// res 201
{ "_id": "...", "participantId": "P001", "name": "Aarav", ... }
// res 409
{ "error": "DUPLICATE_PARTICIPANT_ID" }
```

**GET `/participants?search=aarav`** (admin)
```json
// res 200
[ { "_id": "...", "participantId": "P001", "name": "Aarav", ... } ]
```

**PATCH `/participants/:id`** (admin) — partial update.

**DELETE `/participants/:id`** (admin) — only if not in active session.

---

### A.4 Sessions

**POST `/sessions`** (admin)
```json
// req
{
  "sessionId": "G001",
  "playerIds": ["P001","P002","P003","P004","P005","P006"],
  "bigShotPlayerId": "P003",
  "questionIds": ["...","...","...","...","..."]
}
// res 201
{ "sessionId": "G001", "status": "WAITING", ... }
// res 400
{ "error": "INVALID_PLAYER_COUNT" | "INVALID_QUESTION_COUNT" | "BIGSHOT_NOT_IN_PLAYERS" }
```

**GET `/sessions/:id`** (admin)
```json
// res 200
{
  "sessionId": "G001",
  "status": "QUESTION_ACTIVE",
  "currentQuestionIndex": 2,
  "stateVersion": 47,
  "players": [ { "participantId": "P001", "currentLives": 4, "totalCorrect": 1, "totalTimeMs": 4821 }, ... ]
}
```

**GET `/sessions?status=WAITING`** (admin)

**POST `/sessions/:id/start`** (admin) — WAITING → QUESTION_ACTIVE

**POST `/sessions/:id/end`** (admin) — force complete

**POST `/sessions/:id/reset`** (admin) — requires `{ "confirm": "G001" }`

---

### A.5 Questions

**GET `/questions`** (admin) — returns without `correctOptionIndex`.

**POST `/questions`** (admin) — bulk import
```json
// req
{ "questions": [ { "questionText": "...", "options": ["a","b","c","d"], "correctOptionIndex": 2 }, ... ] }
```

---

### A.6 Leaderboard

**GET `/leaderboard`** (public)
```json
// res 200
{
  "updatedAt": "2026-...",
  "entries": [
    { "rank": 1, "participantId": "P001", "name": "Aarav", "finalLives": 8, "correctCount": 5, "totalTimeMs": 12400 },
    ...
  ]
}
```

**GET `/sessions/:id/results`** (admin)

**GET `/leaderboard/export.csv`** (admin) — text/csv

---

## Part B — Socket.IO

Handshake: standard Socket.IO. Auth via `player:join` or admin token in `auth` object.

### B.1 Client → Server

| Event | Payload | Ack shape |
|---|---|---|
| `player:join` | `{ sessionId, participantId }` | `{ ok, token, state }` |
| `player:reconnect` | `{ token }` | `{ ok, state }` |
| `answer:submit` | `{ idempotencyKey, questionId, answerIndex }` | `{ ok, lockedAt }` |
| `guess:submit` | `{ idempotencyKey, questionId, guessedPlayerId }` | `{ ok }` |
| `admin:start` | `{ sessionId }` | `{ ok }` |
| `admin:nextPhase` | `{ sessionId }` | `{ ok }` |
| `admin:pause` | `{ sessionId }` | `{ ok }` |
| `admin:resume` | `{ sessionId }` | `{ ok }` |
| `admin:voidRound` | `{ sessionId, reason }` | `{ ok }` |
| `admin:endSession` | `{ sessionId }` | `{ ok }` |

### B.2 Server → Client

| Event | Payload |
|---|---|
| `session:state` | `{ sessionId, status, currentQuestionIndex, stateVersion, players, bigShotPlayerId }` |
| `question:publish` | `{ questionId, questionText, options, index, timeLimitMs, startedAt }` |
| `answer:locked` | `{ questionId, lockedAt }` |
| `guess:open` | `{ eligiblePlayers, timeLimitMs, startedAt }` |
| `guess:result` | `{ guessedPlayerId, isCorrect, lifeTransfer, reason }` |
| `round:result` | `{ perPlayer }` |
| `session:complete` | `{ results, leaderboardEntry }` |
| `leaderboard:update` | `{ top, updatedAt }` |
| `player:connection` | `{ participantId, status }` |
| `session:paused` | `{ sessionId }` |
| `session:resumed` | `{ sessionId }` |
| `error:rejected` | `{ code, message }` |

### B.3 Ack Rules

- Ack must arrive within 3s. Client retries once with the **same idempotencyKey**.
- Server responds to duplicate keys with the original result — never a new effect.

### B.4 Error Codes

| Code | Meaning |
|---|---|
| `INVALID_STATE` | Message not valid for current phase |
| `NOT_BIG_SHOT` | Guess submitted by non-Big-Shot |
| `DUPLICATE` | Idempotency key already used |
| `UNAUTHORIZED` | Bad/missing token |
| `SESSION_NOT_FOUND` | Session ID unknown |
| `PLAYER_NOT_IN_SESSION` | participantId not part of session |
```
