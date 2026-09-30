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
