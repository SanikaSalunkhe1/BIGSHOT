# Realtime synchronization contract

Socket.IO supports live state delivery; HTTP owns writes. Socket connection authentication uses the same server-side credential session as HTTP. Validate origin, expiry, generation, revocation and event membership. Do not use socket ID as identity.

## Channels

- `event:{eventId}:public`: leaderboard version notifications and public status only.
- `session:{id}:player:{participantId}`: individualized sanitized snapshots.
- `session:{id}:host`: privileged snapshots for authorized organizers.

Room membership is assigned on the server from authenticated identity. A client cannot join arbitrary names. Public display subscribes by approved event slug with a public allowlist. On revocation, eject existing sockets; on reconnect run authorization again.

## Event schema

```json
{
  "type": "session.snapshot",
  "sessionId": "opaque",
  "stateVersion": 18,
  "serverNow": 1790000000000,
  "payload": {
    "phase": "QUESTION_ACTIVE",
    "paused": false,
    "roundNumber": 2,
    "roundAttemptId": "opaque",
    "deadlineAt": 1790000030000
  }
}
```

Every state-bearing event includes session identity, version and server time. Payload schema differs by role and phase. Full snapshots are preferred for a six-player bounded room; do not expose raw database objects.

## Events

| Direction | Event | Use |
| --- | --- | --- |
| Client → server | `session.subscribe` | Request permitted current session projection; ack success/failure |
| Client → server | `session.resync` | Last seen version; return full current authorized snapshot |
| Client → server | `clock.ping` | Receive server time for display offset estimation |
| Server → client | `session.snapshot` | Canonical view of current phase, timer, seats and own receipt |
| Server → client | `presence.changed` | Connected/disconnected indicator, advisory only |
| Server → client | `leaderboard.updated` | eventId, standings version, updatedAt; client refetches rows |
| Server → client | `credential.revoked` | Disable writes, leave channels, show restore instructions |
| Server → client | `service.recovering` | Non-secret outage/recovery banner |

A snapshot may include round outcome only after settlement. Before settlement: prompt/options, current lives, permitted role/seat data, aggregate response count and own saved-answer receipt. Big Shot target cards contain names and lives, never correctness, answer choice, exact response time or “wrong player” status.

## Client reconciliation algorithm

1. Subscribe after identity hydration; show synchronizing UI until initial snapshot arrives.
2. Replace state if incoming version is newer; ignore older snapshots. An identical version is safe to ignore unless filling an initial state.
3. With full snapshots, a version gap is recoverable by replacement; if an event is only a notification/delta, request a snapshot before applying derived changes.
4. On reconnect, page visibility return, route restore, command ambiguity or revoked/replaced round, request a fresh snapshot.
5. While connected, refresh active-game snapshot every 10 seconds as a fallback. Disconnected clients show a banner immediately and use bounded exponential reconnect delays with jitter (roughly 0.5 to 5 seconds).
6. Do not automatically queue a newly selected answer while offline. If a sent command has uncertain outcome, keep its command ID and query state before retrying the identical request. A retry after expiry cannot invent a timely submission.

## Display timer

Estimate server offset using a ping midpoint; sample multiple times and prefer low-round-trip samples. Render `max(0, deadlineAt - estimatedServerNow)` while active, or stored remaining duration while paused. Update display at most 4 times per second; announce only threshold changes to assistive tech. At zero disable local submit and await server closure. Client clock is advisory, including after tab throttling or sleep.

## Delivery and durability

Socket.IO's default delivery does not guarantee recovery of every message. Application snapshots and versioning therefore remain mandatory. Use a transactional outbox; dispatch only after commit, mark publish attempts, retry with backoff, and tolerate duplicate delivery. Reconnection recovery is an optimization, never the sole correctness mechanism. Keep answer keys out of the outbox payload; store projection references and build authorized payloads at dispatch.

## Out-of-order and privacy tests

Deliver versions 8, 10, 9; UI ends at 10. Revoke a host cookie during an active socket connection; privileged broadcasts stop. Connect participant A with room B's ID; subscription fails. Inspect all five guess-eligible cards; none reveals answer correctness. Restart backend after database commit before socket emit; snapshot restores committed result and outbox resumes.
