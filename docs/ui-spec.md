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
