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
