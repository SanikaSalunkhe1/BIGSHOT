# `docs/` Folder — Complete Documentation Set (JavaScript Edition)

> **TECHNITUDE — BIG SHOT**
>
> Master documentation bundle containing all 14 project documents in one Markdown file.

## Table of Contents

1. [`docs/prd.md`](#docs-prd-md) — Product requirements + frozen rules
2. [`docs/architecture.md`](#docs-architecture-md) — System design contract
3. [`docs/state-machine.md`](#docs-state-machine-md) — State transitions + invariants
4. [`docs/data-model.md`](#docs-data-model-md) — Mongoose schemas + indexes
5. [`docs/api-contract.md`](#docs-api-contract-md) — REST + Socket event contract
6. [`docs/ui-spec.md`](#docs-ui-spec-md) — Screens, tokens, copy strings
7. [`docs/testing.md`](#docs-testing-md) — Test plan + checklists
8. [`docs/ops-runbook.md`](#docs-ops-runbook-md) — Event-day operations
9. [`docs/skills/skill-backend-engine.md`](#docs-skills-skill-backend-engine-md) — Engine how-to
10. [`docs/skills/skill-realtime-sockets.md`](#docs-skills-skill-realtime-sockets-md) — Socket how-to
11. [`docs/skills/skill-frontend-player.md`](#docs-skills-skill-frontend-player-md) — Player UI how-to
12. [`docs/skills/skill-frontend-admin.md`](#docs-skills-skill-frontend-admin-md) — Admin UI how-to
13. [`docs/skills/skill-leaderboard.md`](#docs-skills-skill-leaderboard-md) — Leaderboard how-to
14. [`docs/skills/skill-testing.md`](#docs-skills-skill-testing-md) — Testing how-to

---

<a id="docs-prd-md"></a>
## 1. `docs/prd.md`

> **Purpose:** Product requirements + frozen rules

# TECHNITUDE — BIG SHOT
## Product Requirements Document (PRD)

**Version:** 1.0
**Stack:** JavaScript (Node.js + Express + MongoDB + React + Socket.IO)
**Owner:** Tech Team, Technitude
**Status:** Frozen — do not modify without updating `docs/architecture.md`

---

## 1. Product Summary

TECHNITUDE — BIG SHOT is a synchronized multiplayer quiz game for a live college-tech event.

- 6 players per session
- 5 questions per session
- 5 starting lives per player
- One designated **Big Shot** per session
- After each question, Big Shot guesses one player who answered incorrectly
- Correct guess = transfer 1 life from target to Big Shot
- Wrong guess = no life transfer
- Multiple sessions run through the day
- One live **global leaderboard** combines all completed sessions

---

## 2. Frozen Rules (Locked)

| # | Rule | Value |
|---|---|---|
| 1 | Players per session | Exactly 6 |
| 2 | Questions per session | Exactly 5 |
| 3 | Starting lives | 5 per player |
| 4 | Big Shot rotation | **No rotation — one Big Shot per session** |
| 5 | Wrong Big Shot guess penalty | **None** |
| 6 | Answer phase time limit | 30 seconds |
| 7 | Guess phase time limit | 15 seconds |
| 8 | Lives floor | 0 (cannot go negative) |
| 9 | Zero-life target behavior | Guess still counts as correct, but **no life transfer** and **Big Shot does not gain** |
| 10 | Everyone answers correctly | Guess phase auto-skips, no transfer |
| 11 | Perfect tie | Shared rank + manual organizer resolution |
| 12 | Duplicate submissions | Rejected via idempotency key |
| 13 | Reconnect | Allowed via session token, full state restored |

> If any of these change, update this file AND `docs/architecture.md` before touching code.

---

## 3. User Roles

| Role | Description |
|---|---|
| **Admin** | Organizer. Registers players, creates sessions, runs live control. |
| **Player** | One of 6 participants in a session. |
| **Big Shot** | Player flagged as Big Shot for the session. Sees an extra guess screen. |
| **Public Viewer** | Anyone viewing the projected leaderboard. Read-only. |

---

## 4. User Stories

### Admin
- Register a participant with a unique ID, name, optional college/contact.
- Search/edit participants.
- See waiting pool of unassigned players.
- Create a session: pick 6 players, pick Big Shot, pick 5 questions.
- Start, pause, resume, void-round, end, or reset a session.
- View live state of any session.
- View and export the leaderboard.
- Resolve ties manually with an audit note.

### Player
- Join a session via room code or QR.
- Enter participant ID to claim identity.
- See the current question with options and a timer.
- Submit answer (locked once submitted).
- See own lives and current question number.
- See round result after each question.
- See final result at session end.

### Big Shot
- Everything a player sees, plus:
- After each answer phase, see the list of eligible players.
- Select one player to guess.
- See whether guess was correct and whether a life was transferred.

### Public Viewer
- View the live global leaderboard on a projector.
- Ranking columns: Rank, Name/ID, Lives, Correct Answers, Total Time.

---

## 5. Screens & Acceptance Criteria

### 5.1 Admin Login
- Email/username + password.
- On success, JWT stored in memory (not localStorage) for security.
- **Acceptance:** Wrong credentials → 401, no token issued.

### 5.2 Participant Registration
- Fields: participantId (required, unique), name (required), college (optional), contact (optional).
- Duplicate participantId → 409 with clear message.
- **Acceptance:** Cannot create two participants with the same ID.

### 5.3 Waiting Pool
- Lists all registered participants not assigned to any active session.
- Search by name or ID.
- **Acceptance:** A player removed from pool after session assignment.

### 5.4 Session Setup
- Pick exactly 6 players from waiting pool.
- Pick exactly 1 of those as Big Shot.
- Pick exactly 5 questions from question bank.
- Generate session ID (auto, e.g. G001).
- **Acceptance:** Start button disabled until 6 players + 1 Big Shot + 5 questions chosen.

### 5.5 Player Game Screen
- Shows: question number (e.g. "Q3 / 5"), question text, 4 options, countdown ring, current lives, Submit button.
- Options disabled after submit.
- **Acceptance:** Timer hitting 0 auto-submits null answer.

### 5.6 Big Shot Guess Screen
- Shows: list of 5 other players as cards with name + ID.
- Select button per card, Confirm Guess button.
- **Acceptance:** Cannot submit without selecting a card.

### 5.7 Round Result Screen
- Shows: whether guess was correct, which player was guessed, updated lives for all.
- Auto-advances after 5 seconds (server-driven).
- **Acceptance:** Everyone sees the same result at the same time.

### 5.8 Session Result
- Shows all 6 players: final lives, correct answers, total time.
- Highlights the session winner.
- **Acceptance:** Numbers match server-stored values exactly.

### 5.9 Public Leaderboard
- Auto-refreshing (socket push + 5s polling fallback).
- Readable from 10+ feet: min 24px body, 48px rank.
- **Acceptance:** Updates within 2 seconds of a session completing.

### 5.10 Admin Dashboard
- Live sessions panel (status, current question, players).
- Controls: Start, Pause, Resume, Next, Void Round, End, Reset.
- Audit log tail.
- **Acceptance:** Every destructive action asks for typed confirmation.

---

## 6. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Latency | Answer submit ack < 300ms on event Wi-Fi |
| Consistency | Server is single source of truth for lives, correctness, ranking |
| Idempotency | Duplicate submits never cause duplicate effects |
| Availability | Single Node process, restart-safe via write-through persistence |
| Recoverability | Server restart mid-session → state restored within 5s |
| Isolation | Sessions never cross-talk; Socket.IO rooms enforce this |
| Observability | Every state change emits an audit log entry |
| Security | Correct answer never sent to client before answer phase locks |
| Accessibility | Keyboard navigable admin; high contrast for projector |

---

## 7. Out of Scope

- Docker, Kubernetes, CI/CD pipelines
- Multi-admin role management
- Player accounts / long-term login
- Native mobile apps
- Payments, notifications, emails
- i18n (English only for event)

---

## 8. Success Metrics

- 100% of sessions complete without manual DB intervention.
- 0 duplicate life transfers.
- 0 leaderboard ranking bugs.
- Average answer round-trip < 300ms.
- Admin can run an entire session from one screen.
```

---

---

<a id="docs-architecture-md"></a>
## 2. `docs/architecture.md`

> **Purpose:** System design contract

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

---

---

<a id="docs-state-machine-md"></a>
## 3. `docs/state-machine.md`

> **Purpose:** State transitions + invariants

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

---

---

<a id="docs-data-model-md"></a>
## 4. `docs/data-model.md`

> **Purpose:** Mongoose schemas + indexes

# Data Model — MongoDB (Mongoose)

All schemas use `mongoose.Schema`. Collections are lowercase pluralized.
All timestamps use `{ timestamps: true }`.

---

## 1. participants

```js
const participantSchema = new mongoose.Schema({
  participantId: { type: String, required: true, unique: true, index: true },
  name:          { type: String, required: true },
  college:       { type: String },
  contact:       { type: String },
}, { timestamps: true });
```

**Unique index:** `participantId`

---

## 2. sessions

```js
const sessionSchema = new mongoose.Schema({
  sessionId:   { type: String, required: true, unique: true, index: true },
  status: {
    type: String,
    enum: ['WAITING','QUESTION_ACTIVE','ANSWERS_LOCKED','BIG_SHOT_GUESS','ROUND_RESULT','COMPLETED'],
    default: 'WAITING',
  },
  paused:              { type: Boolean, default: false },
  bigShotPlayerId:     { type: String, required: true },
  questionIds:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  currentQuestionIndex:{ type: Number, default: 0 },
  stateVersion:        { type: Number, default: 0 },
  phaseStartedAt:      { type: Date },
  startedAt:           { type: Date },
  endedAt:             { type: Date },
}, { timestamps: true });
```

**Unique index:** `sessionId`

---

## 3. sessionPlayers

```js
const sessionPlayerSchema = new mongoose.Schema({
  sessionId:        { type: String, required: true, index: true },
  participantId:    { type: String, required: true, index: true },
  startingLives:    { type: Number, default: 5 },
  currentLives:     { type: Number, default: 5, min: 0 },
  totalCorrect:     { type: Number, default: 0 },
  totalTimeMs:      { type: Number, default: 0 },
  connectionStatus: { type: String, enum: ['online','offline'], default: 'offline' },
  joinedAt:         { type: Date, default: Date.now },
}, { timestamps: true });

sessionPlayerSchema.index({ sessionId: 1, participantId: 1 }, { unique: true });
```

---

## 4. questions

```js
const questionSchema = new mongoose.Schema({
  questionText:      { type: String, required: true },
  options:           { type: [String], required: true, validate: v => v.length === 4 },
  correctOptionIndex:{ type: Number, required: true, min: 0, max: 3 },
  timeLimitMs:       { type: Number, default: 30000 },
  tags:              { type: [String], default: [] },
}, { timestamps: true });
```

---

## 5. responses

```js
const responseSchema = new mongoose.Schema({
  sessionId:      { type: String, required: true, index: true },
  participantId:  { type: String, required: true, index: true },
  questionId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  answerIndex:    { type: Number, default: null }, // null = timeout
  isCorrect:      { type: Boolean, required: true },
  responseTimeMs: { type: Number, required: true },
  voided:         { type: Boolean, default: false },
  submittedAt:    { type: Date, default: Date.now },
  idempotencyKey: { type: String, required: true },
}, { timestamps: true });

responseSchema.index({ sessionId: 1, participantId: 1, questionId: 1 }, { unique: true });
responseSchema.index({ idempotencyKey: 1 }, { unique: true });
```

---

## 6. guesses

```js
const guessSchema = new mongoose.Schema({
  sessionId:         { type: String, required: true, index: true },
  questionId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  bigShotPlayerId:   { type: String, required: true },
  guessedPlayerId:   { type: String, default: null }, // null = timeout
  isCorrect:         { type: Boolean, default: false },
  lifeTransferred:   { type: Boolean, default: false },
  reason:            { type: String, enum: ['CORRECT','WRONG','TIMEOUT','NO_WRONG_TARGET','TARGET_ZERO_LIVES'], default: null },
  targetLivesBefore: { type: Number, default: null },
  targetLivesAfter:  { type: Number, default: null },
  bigShotLivesBefore:{ type: Number, default: null },
  bigShotLivesAfter: { type: Number, default: null },
  voided:            { type: Boolean, default: false },
  submittedAt:       { type: Date, default: Date.now },
  idempotencyKey:    { type: String, required: true },
}, { timestamps: true });

guessSchema.index({ sessionId: 1, questionId: 1 }, { unique: true });
guessSchema.index({ idempotencyKey: 1 }, { unique: true });
```

---

## 7. leaderboard

```js
const leaderboardSchema = new mongoose.Schema({
  participantId: { type: String, required: true, unique: true, index: true },
  sessionId:     { type: String, required: true, index: true },
  finalLives:    { type: Number, required: true },
  correctCount:  { type: Number, required: true },
  totalTimeMs:   { type: Number, required: true },
  rank:          { type: Number, required: true },
  completedAt:   { type: Date, default: Date.now },
}, { timestamps: true });

leaderboardSchema.index({ finalLives: -1, correctCount: -1, totalTimeMs: 1 });
```

---

## 8. auditLog

```js
const auditLogSchema = new mongoose.Schema({
  action:     { type: String, required: true },
  actor:      { type: String, enum: ['admin','system'], required: true },
  sessionId:  { type: String, index: true },
  payload:    { type: mongoose.Schema.Types.Mixed },
  timestamp:  { type: Date, default: Date.now },
});
```

---

## 9. Indexes Summary

| Collection | Index | Unique |
|---|---|---|
| participants | participantId | ✅ |
| sessions | sessionId | ✅ |
| sessionPlayers | (sessionId, participantId) | ✅ |
| responses | (sessionId, participantId, questionId) | ✅ |
| responses | idempotencyKey | ✅ |
| guesses | (sessionId, questionId) | ✅ |
| guesses | idempotencyKey | ✅ |
| leaderboard | participantId | ✅ |
| leaderboard | (finalLives:-1, correctCount:-1, totalTimeMs:1) | ❌ |

---

## 10. Write-Through Rules

Every mutation:
1. Validate in memory against the game engine's invariants.
2. Apply in-memory.
3. Increment `stateVersion`.
4. Persist to Mongo.
5. If Mongo write fails: retry 3× with backoff, then keep in memory and log an error.

Reads always come from in-memory engine first, falling back to Mongo only on cold boot.
```

---

---

<a id="docs-api-contract-md"></a>
## 5. `docs/api-contract.md`

> **Purpose:** REST + Socket event contract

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

---

---

<a id="docs-ui-spec-md"></a>
## 6. `docs/ui-spec.md`

> **Purpose:** Screens, tokens, copy strings

# UI Specification

TailwindCSS tokens. All screens are mobile-first and scale to projector.

---

## 1. Design Tokens

| Token | Value | Use |
|---|---|---|
| `bg-base` | `#0B0F1A` | Page background |
| `bg-card` | `#131829` | Cards |
| `bg-elev` | `#1B2236` | Elevated panels |
| `accent` | `#F5C542` | Big Shot gold |
| `success` | `#22C55E` | Correct |
| `danger` | `#EF4444` | Wrong / lost life |
| `warning` | `#F59E0B` | Timer low |
| `text-primary` | `#F8FAFC` | Body |
| `text-muted` | `#94A3B8` | Secondary |
| `border` | `#243049` | Card borders |

Fonts:
- `Inter` for UI
- `JetBrains Mono` for timers and numbers

---

## 2. Route Map

| Route | Screen | Auth |
|---|---|---|
| `/` | Landing / join with room code | public |
| `/join/:sessionId` | Player entry (participantId) | public |
| `/play/:sessionId` | Player game screen | player token |
| `/bigshot/:sessionId` | Big Shot guess screen | player token + isBigShot |
| `/result/:sessionId` | Post-round / post-session | player token |
| `/admin/login` | Admin login | public |
| `/admin` | Admin dashboard | admin JWT |
| `/admin/participants` | Registration & waiting pool | admin JWT |
| `/admin/session/new` | Session setup | admin JWT |
| `/admin/session/:id` | Live control room | admin JWT |
| `/leaderboard` | Public projector view | public |

---

## 3. Component Hierarchy

```
<App>
 ├── <AdminLayout>
 │    ├── <AdminDashboard>
 │    ├── <ParticipantManager>
 │    ├── <SessionSetup>
 │    └── <LiveControlRoom>
 ├── <PlayerLayout>
 │    ├── <JoinScreen>
 │    ├── <GameScreen>
 │    │    ├── <QuestionCard>
 │    │    ├── <OptionButton>
 │    │    ├── <CountdownRing>
 │    │    └── <LivesBadge>
 │    ├── <BigShotGuessScreen>
 │    ├── <RoundResultScreen>
 │    └── <SessionResultScreen>
 └── <PublicLeaderboard>
```

---

## 4. Screen Specs

### 4.1 Join Screen
- Input: room code (sessionId) — prefilled if URL has it
- Input: participant ID
- Button: **Join Game**
- Error states: invalid session, invalid participant, session already started
- Layout: centered card, max-width 400px

### 4.2 Player Game Screen
- Top bar: `Q2 / 5` on left, `<LivesBadge>` on right
- Countdown ring: SVG circle, gold stroke, counts down 30 → 0
- Question card: text 22–28px, wrapping
- Options: full-width buttons, 56px min height, highlight on select
- Submit button: disabled until selection
- After submit: options frozen, show "Answer locked" pill
- **Timer ≤ 10s:** ring turns amber; **≤ 5s:** ring turns red + pulse

### 4.3 Big Shot Guess Screen
- Gold theme: `accent` border, gold glow on cards
- Header: "Who answered wrong?"
- 5 player cards: name (18px), ID (14px muted), **Select** button
- Selected card: gold border + checkmark
- Confirm Guess button: full width, disabled until selection
- Timer: 15s countdown

### 4.4 Round Result Screen
- Big status banner: ✅ "Correct!" or ❌ "Wrong"
- If correct: "P002 → P005 (1 life)"
- Updated lives row for all 6 players
- Auto-advances in 5s (server-driven)

### 4.5 Session Result
- Winner banner
- Table: Rank | Name | Lives | Correct | Time
- Session winner highlighted gold

### 4.6 Admin Dashboard
- Left: live sessions list (status pill, current Q, players online)
- Right: control panel for selected session
- Bottom: audit log tail (last 20 entries, monospace)
- Controls are buttons with typed-confirm modals for destructive actions

### 4.7 Public Leaderboard
- Full-viewport dark background
- Title: "TECHNITUDE — BIG SHOT — LIVE"
- Table:
  - Rank: 48px bold
  - Name: 32px
  - Lives: 32px gold
  - Correct: 32px
  - Time: 32px mono
- Rows animate on rank change (subtle)
- Auto-refreshes via socket + 5s poll

---

## 5. Copy Strings (Do Not Improvise)

| Key | String |
|---|---|
| `JOIN_TITLE` | Join Game |
| `JOIN_SUBMIT` | Enter |
| `WAITING_TITLE` | Waiting for host… |
| `QUESTION_HEADER` | Question {n} of 5 |
| `SUBMIT_ANSWER` | Submit Answer |
| `ANSWER_LOCKED` | Answer locked |
| `GUESS_HEADER` | Who answered wrong? |
| `GUESS_CONFIRM` | Confirm Guess |
| `RESULT_CORRECT` | Correct! |
| `RESULT_WRONG` | Wrong guess |
| `RESULT_NO_TARGET` | Everyone answered correctly |
| `SESSION_COMPLETE` | Session Complete |
| `LEADERBOARD_TITLE` | TECHNITUDE — BIG SHOT — LIVE |

---

## 6. Accessibility

- Minimum tap target: 48px
- Contrast ratio ≥ 4.5:1 for body text
- Admin panel fully keyboard navigable
- Timer state conveyed by color AND text
- Projector view: min 24px body, no thin fonts

---

## 7. Zustand Stores

```js
useSessionStore   // sessionId, stateVersion, phase, currentQuestion, timers
usePlayerStore    // participantId, token, lives, lastAnswer, isBigShot
useAdminStore     // jwt, sessions, auditLog
useLeaderboardStore // entries, lastUpdated
```

Stores subscribe to socket events. **No local computation of correctness or lives.**
```

---

---

<a id="docs-testing-md"></a>
## 7. `docs/testing.md`

> **Purpose:** Test plan + checklists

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

---

---

<a id="docs-ops-runbook-md"></a>
## 8. `docs/ops-runbook.md`

> **Purpose:** Event-day operations

# Event-Day Operations Runbook

Print this. Keep it at the admin laptop.

---

## 1. Pre-Event (T-60 min)

- [ ] Backend `/healthz` returns `{ ok: true, mongo: 'up' }`
- [ ] Frontend loads at production URL
- [ ] MongoDB Atlas shows active cluster
- [ ] Admin login works
- [ ] Questions seeded (≥ 30)
- [ ] At least one dry-run session completed
- [ ] Projector connected and mirroring `/leaderboard`
- [ ] Backup export tested

---

## 2. Pre-Session (T-5 min)

1. Admin → Participants → register the 6 players if not already.
2. Admin → Session Setup:
   - Pick 6 players
   - Pick Big Shot
   - Pick 5 questions
3. Copy the session QR / room code.
4. Players scan QR → enter participant ID → join.
5. Verify all 6 show "online" on the live control room.
6. Press **Start**.

---

## 3. During a Session

- Watch the live control room.
- If a player's status turns red (offline): ask them to reload the page; they will reconnect automatically.
- If a round stalls: use **Next Phase** to force advance (audited).
- If a wrong question was shown: use **Void Round** with a reason.
- Do NOT refresh the admin page unless necessary — state is server-driven but controls are optimistic-disabled.

---

## 4. Session End

- System auto-completes after Q5.
- Leaderboard updates within 2s.
- Verify the session appears as COMPLETED in the dashboard.
- Export session results CSV (optional).

---

## 5. Emergency Procedures

### 5.1 Server crash / restart
- Render auto-restarts.
- On boot, live sessions rebuild from Mongo.
- Timers resume from `phaseStartedAt`.
- No action needed beyond waiting ~5s.

### 5.2 Mongo down
- Engine keeps state in memory.
- Writes queue with retry.
- Do NOT restart the server while Mongo is down — memory is the only truth.
- Alert the tech lead.

### 5.3 Socket storm / Wi-Fi issue
- Players auto-reconnect.
- If a player is stuck: ask them to close and reopen the browser, then enter their participant ID again.
- Admin can force-advance phases if needed.

### 5.4 Duplicate participant in two sessions
- Not allowed by session creation (player must be in waiting pool).
- If it happens: end the newer session, remove the player, restart.

### 5.5 Wrong Big Shot chosen
- Only fixable by **Reset Session** before Start.
- After Start: cannot change Big Shot (would break invariants). Create a new session.

### 5.6 Full kill switch
- Admin → Dashboard → **End All Live Sessions**.
- Leaderboard freezes with completed entries only.
- Export CSV immediately.

---

## 6. End of Day

- Export full leaderboard CSV.
- Snapshot MongoDB (Atlas backup).
- Save audit log.
- Announce winner from `/leaderboard`.

---

## 7. Contacts

| Role | Name | Phone |
|---|---|---|
| Tech Lead | _fill_ | _fill_ |
| Event Head | _fill_ | _fill_ |
| Backup Tech | _fill_ | _fill_ |

---

## 8. Known Limits

- Single Node process — if it dies, sessions pause until restart.
- Mongo Atlas M0 — 512 MB storage, plenty for one event.
- No CI/CD — deploy by pushing to `main`.
- No horizontal scaling — designed for one event, ~6–20 concurrent players.
```

---

---

<a id="docs-skills-skill-backend-engine-md"></a>
## 9. `docs/skills/skill-backend-engine.md`

> **Purpose:** Engine how-to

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

---

---

<a id="docs-skills-skill-realtime-sockets-md"></a>
## 10. `docs/skills/skill-realtime-sockets.md`

> **Purpose:** Socket how-to

# Skill: Realtime Sockets

**File:** `apps/server/src/sockets/gateway.js`
**Client:** `apps/web/src/socket.js`

---

## 1. Room Convention

- Every player joins `session:<sessionId>`
- Admin joins `admin`
- No global broadcast except `leaderboard:update`

---

## 2. Server Boot

```js
import { Server } from 'socket.io';

export function initSocket(httpServer, engine) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN, credentials: true },
  });

  engine.setBroadcast((room, event, payload) => {
    io.to(room).emit(event, payload);
  });

  io.on('connection', (socket) => {
    registerPlayerHandlers(io, socket, engine);
    registerAdminHandlers(io, socket, engine);
  });

  return io;
}
```

---

## 3. Player Join Handler

```js
socket.on('player:join', async ({ sessionId, participantId }, ack) => {
  try {
    const result = await engine.joinPlayer(sessionId, participantId, socket.id);
    socket.join(`session:${sessionId}`);
    ack({ ok: true, token: result.token, state: result.state });
  } catch (err) {
    ack({ ok: false, error: err.code || 'UNKNOWN' });
  }
});
```

---

## 4. Answer Submit Handler

```js
socket.on('answer:submit', async ({ idempotencyKey, questionId, answerIndex }, ack) => {
  try {
    const result = await engine.submitAnswer({
      socketId: socket.id,
      idempotencyKey, questionId, answerIndex,
    });
    ack({ ok: true, lockedAt: result.lockedAt });
  } catch (err) {
    ack({ ok: false, error: err.code });
  }
});
```

---

## 5. Ack Rules

- Every client → server message has an ack callback.
- Client retries once on missing ack after 3s, **reusing the same idempotencyKey**.
- Server never throws across the wire — always ack with `{ ok: false, error }`.

---

## 6. Reconnect Flow

Client:
```js
socket.on('connect', () => {
  const token = localStorage.getItem('bigshot_token');
  if (token) {
    socket.emit('player:reconnect', { token }, (res) => {
      if (res.ok) useSessionStore.getState().setFromServer(res.state);
    });
  }
});
```

Server:
- Look up token in a `Map<token, { sessionId, participantId }>`.
- Mark player online, emit `player:connection`.
- Emit `session:state` to the socket only.

---

## 7. Broadcast Effects

Engine effects are declarative:
```js
{ type: 'broadcast', room: 'session:G001', event: 'question:publish', payload: {...} }
```

The gateway applies them after the transition.

---

## 8. Testing Sockets

Use `socket.io-client` in Vitest integration tests:

```js
const client = io('http://localhost:4000');
const res = await new Promise(r => client.emit('player:join', {...}, r));
expect(res.ok).toBe(true);
```

Test:
- Join before start
- Join with bad participant ID
- Submit before question active → error
- Two sessions → no cross-talk
- Reconnect with token → state restored
```

---

---

<a id="docs-skills-skill-frontend-player-md"></a>
## 11. `docs/skills/skill-frontend-player.md`

> **Purpose:** Player UI how-to

# Skill: Frontend — Player Screens

**Folder:** `apps/web/src/screens/player/`
**Stack:** React 18 + Vite + TailwindCSS + Zustand + socket.io-client

---

## 1. Socket Singleton

`apps/web/src/socket.js`:
```js
import { io } from 'socket.io-client';

export const socket = io(import.meta.env.VITE_SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
});
```

Connect on app boot.

---

## 2. Store

```js
import { create } from 'zustand';

export const useSessionStore = create((set) => ({
  sessionId: null,
  status: null,
  stateVersion: 0,
  currentQuestion: null,
  bigShotPlayerId: null,
  players: {},
  setFromServer: (state) => set(state),
  apply: (patch) => set(patch),
}));
```

**Rule:** The store only holds server-sent values. No client-side computation of lives, correctness, or rank.

---

## 3. Screen Structure

```
GameScreen
  ├── reads useSessionStore
  ├── if status === 'QUESTION_ACTIVE' → <QuestionView />
  ├── if status === 'ANSWERS_LOCKED'   → <WaitingForGuess />
  ├── if status === 'ROUND_RESULT'     → <RoundResult />
  └── if status === 'COMPLETED'        → <SessionResult />
```

---

## 4. Submitting an Answer

```jsx
import { v4 as uuid } from 'uuid';

async function submit(answerIndex) {
  const key = uuid();
  socket.emit('answer:submit', {
    idempotencyKey: key,
    questionId: currentQuestion.questionId,
    answerIndex,
  }, (res) => {
    if (!res.ok) {
      // retry once with same key
      socket.emit('answer:submit', { idempotencyKey: key, ... }, () => {});
    }
  });
}
```

Never generate a new key on retry. Same key = same logical submit.

---

## 5. Countdown Ring

```jsx
<svg viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="45" strokeWidth="8" className="stroke-slate-700" fill="none" />
  <circle
    cx="50" cy="50" r="45" strokeWidth="8"
    strokeDasharray={2 * Math.PI * 45}
    strokeDashoffset={(1 - pct) * 2 * Math.PI * 45}
    strokeLinecap="round"
    className={ringColor}
    fill="none"
  />
</svg>
```

`pct` computed from `startedAt + timeLimitMs - Date.now()`.

---

## 6. Submit Lock

After a successful ack:
- Disable all option buttons.
- Show **Answer locked** pill.
- Wait for `answer:locked` broadcast (server confirms phase closed).

---

## 7. Reconnect UX

- On socket `disconnect`: show a subtle "Reconnecting…" banner.
- On `connect`: emit `player:reconnect`.
- On state received: re-render from store. Discard any local component state.

---

## 8. Styling Rules

- Options: `min-h-[56px] rounded-xl bg-card border border-border`
- Selected: `border-accent`
- Timer low: `stroke-warning`
- Timer critical: `stroke-danger animate-pulse`
- Never hide the timer. Never hide current lives.

---

## 9. Accessibility

- Option buttons are real `<button>` elements.
- Keyboard: 1–4 select options, Enter submits.
- Focus ring visible.
- Contrast: body text ≥ 4.5:1 on `bg-base`.
```

---

---

<a id="docs-skills-skill-frontend-admin-md"></a>
## 12. `docs/skills/skill-frontend-admin.md`

> **Purpose:** Admin UI how-to

# Skill: Frontend — Admin Screens

**Folder:** `apps/web/src/screens/admin/`
**Stack:** React + TailwindCSS + Zustand

---

## 1. Auth

- JWT stored in memory (Zustand), NOT localStorage.
- On page refresh, admin must log in again (acceptable for one laptop).
- All admin API calls send `Authorization: Bearer <jwt>`.

---

## 2. Routes

```
/admin/login
/admin                   → dashboard
/admin/participants      → registration + waiting pool
/admin/session/new       → session setup
/admin/session/:id       → live control room
```

---

## 3. Live Control Room

Layout:
- Left column: session status, current question index, player list (with online dots)
- Right column: control buttons
- Bottom: audit log tail (last 20, monospace)

Control buttons:
- **Start** (only in WAITING)
- **Pause / Resume** (toggle)
- **Next Phase** (force-advance, audited)
- **Void Round** (with reason modal)
- **End Session** (typed confirm)
- **Reset Session** (typed confirm + reason)

Every button is disabled unless the current state permits it. Button state derives from `session.status`.

---

## 4. Destructive Confirmation Modal

```jsx
<ConfirmModal
  title="Reset Session G001?"
  requireTyped="G001"
  onConfirm={() => resetSession('G001')}
/>
```

Confirm button is disabled until the typed value matches exactly.

---

## 5. Participant Manager

- Table: ID | Name | College | Contact | Actions
- Search input filters server-side via `?search=`
- **Add** opens a modal (no page navigation)
- Edit and delete are row actions
- Delete disabled if the participant is in an active session

---

## 6. Session Setup

- Step 1: pick 6 from waiting pool (checkboxes, counter shows `n / 6`)
- Step 2: pick 1 of those as Big Shot (radio)
- Step 3: pick 5 questions (checkbox list, counter shows `n / 5`)
- Step 4: session ID (auto-suggested `G001`, `G002`, ...)
- **Start** disabled until all counts are correct

---

## 7. Audit Log

- Monospace, small font
- Columns: `time | actor | action | sessionId`
- New entries appear at top, animated in
- No pagination — tail only

---

## 8. Rule: Every destructive action writes an audit entry

Server writes the audit entry. Client only displays. Never fabricate audit entries client-side.

---

## 9. Testing Checklist

- [ ] Login fails with wrong password
- [ ] Duplicate participant ID shows inline error
- [ ] Session setup Start disabled until counts correct
- [ ] Pause freezes the player timer
- [ ] Reset requires typed confirmation
- [ ] Audit log updates live
```

---

---

<a id="docs-skills-skill-leaderboard-md"></a>
## 13. `docs/skills/skill-leaderboard.md`

> **Purpose:** Leaderboard how-to

# Skill: Leaderboard

**Files:**
- `apps/server/src/engine/scoring.js` — comparator + rank assignment
- `apps/server/src/routes/leaderboard.routes.js` — REST + CSV
- `apps/web/src/screens/public/Leaderboard.jsx` — projector view

---

## 1. Ranking Comparator

Priority order:
1. `finalLives` — higher is better
2. `correctCount` — higher is better
3. `totalTimeMs` — lower is better

```js
export function compareEntries(a, b) {
  if (a.finalLives !== b.finalLives) return b.finalLives - a.finalLives;
  if (a.correctCount !== b.correctCount) return b.correctCount - a.correctCount;
  return a.totalTimeMs - b.totalTimeMs;
}
```

---

## 2. Rank Assignment (with shared ranks for perfect ties)

```js
export function assignRanks(entries) {
  entries.sort(compareEntries);
  let rank = 1;
  return entries.map((e, i) => {
    if (i > 0) {
      const prev = entries[i - 1];
      const tied =
        prev.finalLives === e.finalLives &&
        prev.correctCount === e.correctCount &&
        prev.totalTimeMs === e.totalTimeMs;
      if (!tied) rank = i + 1;
    }
    return { ...e, rank };
  });
}
```

---

## 3. When Leaderboard Updates

- On session `COMPLETED`:
  1. Compute each player's stats from `sessionPlayers`.
  2. Insert `LeaderboardEntry` documents.
  3. Re-fetch full leaderboard, sort, assign ranks.
  4. Persist updated ranks.
  5. Broadcast `leaderboard:update` to `admin` room and a public room `leaderboard`.

---

## 4. Public View

- Full-viewport, dark, high contrast
- Columns: Rank | Name/ID | Lives | Correct | Time
- Rank 1 row: gold accent
- Animation: rows slide when rank changes (framer-motion or CSS transition)
- Refresh: socket `leaderboard:update` + 5s polling fallback

---

## 5. CSV Export

Columns in exact order:
```
rank,participantId,name,finalLives,correctCount,totalTimeMs,completedAt
```

Stream the response with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="leaderboard.csv"`.

---

## 6. Tie Handling

- Perfect tie → shared rank.
- Admin can open a **Resolve Tie** modal:
  - Pick winner
  - Enter reason
  - Writes audit entry
  - Updates `rank` explicitly for both entries

---

## 7. Tests

- [ ] Higher lives ranks first
- [ ] Equal lives, higher correct ranks first
- [ ] Equal lives + correct, lower time ranks first
- [ ] Perfect tie → shared rank
- [ ] CSV column order matches spec
- [ ] Ranks recompute after new session completes
```

---

---

<a id="docs-skills-skill-testing-md"></a>
## 14. `docs/skills/skill-testing.md`

> **Purpose:** Testing how-to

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

---

## Summary — Files Created

| # | File | Purpose |
|---|---|---|
| 1 | `docs/prd.md` | Product requirements + frozen rules |
| 2 | `docs/architecture.md` | System design contract |
| 3 | `docs/state-machine.md` | State transitions + invariants |
| 4 | `docs/data-model.md` | Mongoose schemas + indexes |
| 5 | `docs/api-contract.md` | REST + Socket event contract |
| 6 | `docs/ui-spec.md` | Screens, tokens, copy strings |
| 7 | `docs/testing.md` | Test plan + checklists |
| 8 | `docs/ops-runbook.md` | Event-day operations |
| 9 | `docs/skills/skill-backend-engine.md` | Engine how-to |
| 10 | `docs/skills/skill-realtime-sockets.md` | Socket how-to |
| 11 | `docs/skills/skill-frontend-player.md` | Player UI how-to |
| 12 | `docs/skills/skill-frontend-admin.md` | Admin UI how-to |
| 13 | `docs/skills/skill-leaderboard.md` | Leaderboard how-to |
| 14 | `docs/skills/skill-testing.md` | Testing how-to |

**Next step:** say the word and I'll generate the actual code files in this order:
1. `packages/shared/src/` (events, schemas, constants)
2. `apps/server/src/models/` (Mongoose schemas)
3. `apps/server/src/engine/` (GameEngine, transitions, timers, scoring)
4. `apps/server/src/sockets/` + `routes/`
5. `apps/web/src/` (screens + stores)

Each will be delivered as downloadable code blocks in the same format.

## Summary — Files Included

| # | File | Purpose |
|---|---|---|
| 1 | `docs/prd.md` | Product requirements + frozen rules |
| 2 | `docs/architecture.md` | System design contract |
| 3 | `docs/state-machine.md` | State transitions + invariants |
| 4 | `docs/data-model.md` | Mongoose schemas + indexes |
| 5 | `docs/api-contract.md` | REST + Socket event contract |
| 6 | `docs/ui-spec.md` | Screens, tokens, copy strings |
| 7 | `docs/testing.md` | Test plan + checklists |
| 8 | `docs/ops-runbook.md` | Event-day operations |
| 9 | `docs/skills/skill-backend-engine.md` | Engine how-to |
| 10 | `docs/skills/skill-realtime-sockets.md` | Socket how-to |
| 11 | `docs/skills/skill-frontend-player.md` | Player UI how-to |
| 12 | `docs/skills/skill-frontend-admin.md` | Admin UI how-to |
| 13 | `docs/skills/skill-leaderboard.md` | Leaderboard how-to |
| 14 | `docs/skills/skill-testing.md` | Testing how-to |

**Next step:** say the word and I'll generate the actual code files in this order:
1. `packages/shared/src/` (events, schemas, constants)
2. `apps/server/src/models/` (Mongoose schemas)
3. `apps/server/src/engine/` (GameEngine, transitions, timers, scoring)
4. `apps/server/src/sockets/` + `routes/`
5. `apps/web/src/` (screens + stores)

Each will be delivered as downloadable code blocks in the same format.
