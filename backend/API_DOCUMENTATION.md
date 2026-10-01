# Technitude Big Shot - Backend API & System Documentation

**Base Path:** `/api/v1`  
**Protocol:** JSON over HTTPS, Same-Origin Credentials (HttpOnly cookies or Bearer tokens)

---

## 1. Response Envelope

All API endpoints return a standardized envelope.

### Success Response
```json
{
  "data": { ... },
  "meta": {
    "requestId": "550e8400-e29b-41d4-a716-446655440000",
    "serverNow": 1790000000000,
    "stateVersion": 12
  }
}
```

### Error Response
```json
{
  "error": {
    "code": "PHASE_CONFLICT",
    "message": "Action not allowed in current phase",
    "fieldErrors": {}
  },
  "meta": {
    "requestId": "550e8400-e29b-41d4-a716-446655440000",
    "serverNow": 1790000000000
  }
}
```

---

## 2. Authentication & Authorization

| Role | Mechanism | Description |
| --- | --- | --- |
| **Public / Spectator** | None | Reads public event metadata and live leaderboard |
| **Player** | Seat Claim (`/join/claim`) | Uses roomCode + participantCode + 128-bit claimSecret to acquire a seat session token (`bs_session` cookie / Bearer token) |
| **Host** | Login (`/auth/login`) | Email/password login for tournament organizers |
| **Administrator** | Login (`/auth/login`) | Elevated organizer with question authoring, award resolutions, and void results privileges |

---

## 3. Endpoints Catalog

### Public Endpoints
- `GET /public/events/:slug` - Public event branding, status, and rules version.
- `GET /public/events/:slug/leaderboard` - Official event leaderboard with competition ranks (1, 2, 2, 4) and exact tie indicators.

### Auth Endpoints
- `POST /auth/login` - Host/Admin login (`email`, `password`).
- `GET /auth/me` - Identity inspection for current session token.
- `POST /auth/logout` - Revokes current session token and clears cookies.

### Player / Join Endpoints
- `POST /join/claim` - Claim seat using `{ roomCode, participantCode, claimSecret }`.
- `GET /player/session` - Current player's active session projection.
- `POST /sessions/:id/ready` - Toggle ready status for assigned seat (`{ ready: true }`).
- `POST /sessions/:id/answers` - Submit final answer (`{ commandId, roundAttemptId, optionId: "A"|"B"|"C"|"D" }`).
- `POST /sessions/:id/guesses` - Big Shot submits guess (`{ commandId, roundAttemptId, targetParticipantId }`).
- `GET /sessions/:id/snapshot` - Fetches role-sanitized snapshot for current session.

### Admin Endpoints (Host / Admin)
- `GET /admin/participants` - Search registered participants / waiting pool.
- `POST /admin/participants` - Register new participant.
- `PATCH /admin/participants/:id` - Update participant profile.
- `GET /admin/sessions` - List game sessions with phase filtering.
- `POST /admin/sessions` - Create 6-seat room and generate seat claim secrets.
- `POST /admin/sessions/:id/start` - Start game into Round 1 (`{ commandId, expectedVersion }`).
- `POST /admin/sessions/:id/pause` - Pause room (`{ commandId, expectedVersion, reason }`).
- `POST /admin/sessions/:id/resume` - Resume room (`{ commandId, expectedVersion, reason }`).
- `POST /admin/sessions/:id/next` - Advance to next round (`{ commandId, expectedVersion }`).
- `POST /admin/sessions/:id/proxy-guess` - Submit verbal guess on behalf of Big Shot (`{ commandId, roundAttemptId, targetParticipantId, reason }`).
- `POST /admin/sessions/:id/void-round` - Void current round and replay using reserve question (`{ commandId, expectedVersion, roundAttemptId, reason }`).
- `POST /admin/sessions/:id/restart` - Cancel old session and create fresh replacement (`{ commandId, expectedVersion, reason }`).
- `POST /admin/sessions/:id/cancel` - Cancel active session (`{ commandId, expectedVersion, reason, confirm: true }`).
- `POST /admin/sessions/:id/void-results` - Admin voids completed session standings (`{ reason }`).
- `GET /admin/sessions/:id/results` - Raw metrics and integrity report.
- `GET /admin/question-sets` - List question sets.
- `POST /admin/question-sets` - Admin creates new question set (5 primary + reserve questions).
- `POST /admin/questions` - Admin drafts question with 4 options and answer key.
- `GET /admin/audit` - Inspect append-only audit trail.
- `GET /admin/leaderboard.csv` - Export official CSV with formula injection protection.
- `POST /admin/award-resolutions` - Record admin tie/prize resolution.

### Health Endpoints
- `GET /health/live` - Process liveness check.
- `GET /health/ready` - Database connection and background worker readiness.

---

## 4. Real-time Socket.IO Events

### Client -> Server
- `session.subscribe` (`{ sessionId }`) - Subscribes to authorized session room.
- `session.resync` (`{ sessionId }`) - Fetches canonical snapshot on reconnect or version gap.
- `clock.ping` (`{ clientSentAt }`) - Calculates server clock offset.
- `event.subscribe` (`{ eventId }`) - Subscribes to public leaderboard updates.

### Server -> Client Broadcasts
- `session.snapshot` - Canonical session snapshot delivered to authorized rooms (`session:{id}:host` or `session:{id}:player:{participantId}`).
- `leaderboard.updated` - Notifies public subscribers of new completed standings.

---

## 5. Core Invariants Enforced by Backend

1. **6 Players & 5 Rounds:** Every game session is locked to exactly 6 distinct participants and 5 logical rounds.
2. **Conserved 30 Lives:** Starting lives = 5 per player (sum = 30). Total lives is conserved at 30 throughout all mutations and settlements.
3. **Nonnegative Lives:** Lives can never drop below 0. A 0-life participant cannot be targeted by the Big Shot.
4. **Answer Secrecy:** Correct answer keys and explanations are NEVER exposed to player payloads before round settlement.
5. **Hidden Correctness:** The Big Shot sees all eligible target cards (opponents with lives > 0), but NEVER receives correctness hints.
6. **Authoritative Timing:** All deadlines are persisted UTC timestamps. Response time is strictly clamped to `[0, answerDurationMs]` excluding paused intervals.
7. **Idempotency & Concurrency:** All mutations enforce `commandId` receipts and MongoDB version guards. Retried requests return the committed result without duplicate life transfers.
8. **Competition Ranking (1, 2, 2, 4):** Ranked by `finalLives DESC, correctCount DESC, totalTimeMs ASC`. Exact metric ties share identical competition ranks.
