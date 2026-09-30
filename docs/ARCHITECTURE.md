# TECHNITUDE — BIG SHOT
## Architecture Contract

**This file is the source of truth for the system design.**
**Do not deviate without updating this file first.**

**Language:** JavaScript (ES2022), Node.js 20+
**No TypeScript. No Docker. No CI/CD.**

---

## 1. Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS (JavaScript) |
| Client state | Zustand |
| Client realtime | socket.io-client |
| Backend | Node.js 20 + Express 4 + Socket.IO 4 |
| Database | MongoDB (Atlas) + Mongoose 8 |
| Validation | Zod (JS runtime) |
| Auth (admin) | JWT + bcrypt |
| Auth (player) | UUID session token in localStorage |
| Logging | pino |
| Testing | Vitest + Playwright |
| Hosting | Render (backend) + Vercel (frontend) + Atlas (DB) |

---

## 2. High-Level Diagram

```
┌────────────────────────────────────────────────────────────────┐
│                        CLIENTS (browsers)                       │
│                                                                 │
│  Admin Panel   Player Screens (×6)   Big Shot Screen   Public   │
│  (laptop)      (phones/laptops)      (one of the 6)    Display  │
└───────────────┬───────────────────────┬────────────────┬────────┘
                │                       │                │
                │      HTTPS + WSS      │                │
                ▼                       ▼                ▼
        ┌──────────────────────────────────────────────────┐
        │           Node.js + Express + Socket.IO          │
        │  ┌────────────────────────────────────────────┐  │
        │  │  Game Engine (in-memory, per session)      │  │
        │  │  - State machine                           │  │
        │  │  - Timers, life transfers, phase gates     │  │
        │  │  - Idempotency keys                        │  │
        │  └────────────────────────────────────────────┘  │
        │  ┌────────────────────────────────────────────┐  │
        │  │  REST API  (registration, admin, results)  │  │
        │  └────────────────────────────────────────────┘  │
        │  ┌────────────────────────────────────────────┐  │
        │  │  Socket Gateway (rooms = sessionId)        │  │
        │  └────────────────────────────────────────────┘  │
        └───────────────────────┬──────────────────────────┘
                                │
                                ▼
                    ┌──────────────────────┐
                    │   MongoDB (Atlas)    │
                    └──────────────────────┘
```

---

## 3. Non-Negotiable Rules

1. **Backend is source of truth.** Clients never compute lives, correctness, or rank.
2. **In-memory live state + write-through persistence.** Every mutation persisted to Mongo.
3. **Idempotency keys on all submits.** Duplicate submits rejected silently.
4. **Atomic life transfers.** Guarded by `stateVersion` + idempotency key.
5. **One Socket.IO room per session.** Sessions never cross-talk.
6. **Correct answer never leaves the server** until the answer phase locks.
7. **Every destructive admin action writes an audit log entry.**
8. **Timers are server-side.** Client only renders countdown based on `startedAt`.
9. **Reconnect always fetches full state snapshot.** No incremental resync.
10. **Server restart must recover live sessions** within 5 seconds.

---

## 4. Real-Time Event Contract (Socket.IO)

**Rooms:**
- `session:<sessionId>` — all players + Big Shot of that session
- `admin` — all admins

### Client → Server

| Event | Payload | Ack |
|---|---|---|
| `player:join` | `{ sessionId, participantId }` | `{ token, state }` |
| `player:reconnect` | `{ token }` | `{ state }` |
| `answer:submit` | `{ idempotencyKey, questionId, answerIndex }` | `{ ok, lockedAt }` |
| `guess:submit` | `{ idempotencyKey, questionId, guessedPlayerId }` | `{ ok }` |
| `admin:start` | `{ sessionId }` | `{ ok }` |
| `admin:nextPhase` | `{ sessionId }` | `{ ok }` |
| `admin:pause` | `{ sessionId }` | `{ ok }` |
| `admin:resume` | `{ sessionId }` | `{ ok }` |
| `admin:voidRound` | `{ sessionId, reason }` | `{ ok }` |
| `admin:endSession` | `{ sessionId }` | `{ ok }` |

### Server → Client

| Event | Payload |
|---|---|
| `session:state` | Full snapshot |
| `question:publish` | `{ questionId, questionText, options, index, timeLimitMs, startedAt }` |
| `answer:locked` | `{ questionId, lockedAt }` |
| `guess:open` | `{ eligiblePlayers: [{participantId, name}], timeLimitMs, startedAt }` |
| `guess:result` | `{ guessedPlayerId, isCorrect, lifeTransfer, reason }` |
| `round:result` | `{ perPlayer: [{participantId, lives, isCorrect}] }` |
| `session:complete` | `{ results, leaderboardEntry }` |
| `leaderboard:update` | `{ top, updatedAt }` |
| `player:connection` | `{ participantId, status }` |
| `session:paused` | `{ sessionId }` |
| `session:resumed` | `{ sessionId }` |
| `error:rejected` | `{ code, message }` |

---

## 5. REST API Contract

Base: `/api`. Admin routes require `Authorization: Bearer <jwt>`.

### Auth
- `POST /admin/login` → `{ token }`
- `POST /admin/logout`

### Participants
- `POST /participants`
- `GET /participants?search=`
- `PATCH /participants/:id`
- `DELETE /participants/:id`

### Sessions
- `POST /sessions`
- `GET /sessions/:id`
- `GET /sessions?status=`
- `POST /sessions/:id/start`
- `POST /sessions/:id/end`
- `POST /sessions/:id/reset`

### Questions
- `GET /questions`
- `POST /questions` (bulk import)

### Results / Leaderboard
- `GET /leaderboard` (public)
- `GET /sessions/:id/results`
- `GET /leaderboard/export.csv` (admin)

### Health
- `GET /healthz` → `{ ok, uptime, mongo }`

---

## 6. File Layout

```
technitude-bigshot/
├── apps/
│   ├── server/
│   │   └── src/
│   │       ├── index.js
│   │       ├── config/env.js
│   │       ├── db/mongo.js
│   │       ├── models/*.js
│   │       ├── engine/GameEngine.js
│   │       ├── engine/transitions.js
│   │       ├── engine/timers.js
│   │       ├── engine/scoring.js
│   │       ├── sockets/gateway.js
│   │       ├── sockets/playerHandlers.js
│   │       ├── sockets/adminHandlers.js
│   │       ├── routes/*.routes.js
│   │       ├── middleware/auth.js
│   │       ├── middleware/validate.js
│   │       ├── middleware/errorHandler.js
│   │       ├── schemas/*.js
│   │       └── utils/logger.js
│   └── web/
│       └── src/
│           ├── main.jsx
│           ├── App.jsx
│           ├── routes.jsx
│           ├── socket.js
│           ├── api/client.js
│           ├── stores/*.js
│           ├── components/*.jsx
│           ├── screens/admin/*.jsx
│           ├── screens/player/*.jsx
│           ├── screens/public/*.jsx
│           └── styles/*.css
├── packages/
│   └── shared/
│       └── src/
│           ├── events.js
│           ├── schemas.js
│           └── constants.js
├── seed/
│   ├── questions.json
│   └── seed.js
└── docs/
```

---

## 7. Environment Variables

```
# server
PORT=4000
MONGO_URI=
JWT_SECRET=
ADMIN_USERNAME=
ADMIN_PASSWORD_HASH=
CORS_ORIGIN=

# web
VITE_API_URL=
VITE_SOCKET_URL=
```

---

## 8. Deployment

- Backend: Render Web Service (auto-deploy from `main`).
- Frontend: Vercel (auto-deploy from `main`).
- DB: MongoDB Atlas M0, daily backup on.
- No Docker. No CI/CD pipelines.

---

## 9. Failure Modes & Recovery

| Failure | Recovery |
|---|---|
| Socket disconnect | Client auto-reconnects, fetches state snapshot |
| Server restart | On boot: load non-completed sessions, rebuild in-memory state, restart timers |
| Mongo write fails | Retry with exponential backoff; if still failing, keep in memory and log |
| Duplicate submit | Idempotency key rejects |
| Concurrent life transfer | `stateVersion` optimistic lock rejects stale write |
```
