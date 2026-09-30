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
