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

| Role        | Name   | Phone  |
| ----------- | ------ | ------ |
| Tech Lead   | _fill_ | _fill_ |
| Event Head  | _fill_ | _fill_ |
| Backup Tech | _fill_ | _fill_ |

---

## 8. Known Limits

- Single Node process — if it dies, sessions pause until restart.
- Mongo Atlas M0 — 512 MB storage, plenty for one event.
- No CI/CD — deploy by pushing to `main`.
- No horizontal scaling — designed for one event, ~6–20 concurrent players.
```
