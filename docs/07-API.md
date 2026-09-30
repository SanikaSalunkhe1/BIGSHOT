# REST API contract

Base path `/api/v1`. JSON over HTTPS; same-origin credentials. All mutations validate authentication, event membership, role, resource ownership, payload schema, current state and idempotency. Payloads below are specification examples.

## Envelope

Success: `{ "data": { ... }, "meta": { "requestId": "opaque", "serverNow": 0, "stateVersion": 12 } }`.

Failure: `{ "error": { "code": "PHASE_CONFLICT", "message": "This round has closed.", "fieldErrors": {} }, "meta": { "requestId": "opaque" } }`.

Use 200 reads/replays; 201 creation; 400 malformed syntax; 401 unauthenticated; 403 forbidden; 404 unavailable resource; 409 duplicate/state/version conflict; 422 well-formed but invalid fields; 429 throttled; 503 temporarily unavailable. Do not leak stack traces. Unauthorized resource lookups may return 404 to avoid enumeration. Errors must have stable codes independent of display copy.

## Route inventory

| Method and path | Actor | Request / result |
| --- | --- | --- |
| GET `/public/events/:slug` | Public | Approved branding, published rules and event metadata only |
| GET `/public/events/:slug/leaderboard` | Public | Paged rows, rank, metrics, standings version, updatedAt |
| POST `/auth/login` | Public throttled | email/password → secure host session cookie |
| GET `/auth/me` | Authenticated | Actor identity, authorized role/event IDs, CSRF token |
| POST `/auth/logout` | Authenticated | Revoke credential and disconnect subscriptions |
| POST `/join/claim` | Public throttled | roomCode + participantCode + claimSecret → player cookie and authorized snapshot |
| GET `/player/session` | Player | Own active session projection; no arbitrary seat override |
| POST `/sessions/:id/ready` | Assigned player | ready boolean for own seat |
| POST `/sessions/:id/answers` | Assigned player | commandId, roundAttemptId, optionId → saved receipt |
| POST `/sessions/:id/guesses` | Current Big Shot | commandId, roundAttemptId, targetParticipantId → settled result |
| GET `/sessions/:id/snapshot` | Assigned player / authorized host | Role-specific projection |
| GET `/admin/participants` | Host | Search/status/cursor/limit; private fields authorized only |
| POST `/admin/participants` | Host | participantCode, name, displayName, optional college/contact |
| PATCH `/admin/participants/:id` | Host | Allowed profile fields plus expectedVersion; no scored identity edits without admin audit |
| GET `/admin/sessions` | Host | Filter phase, event, date, cursor |
| POST `/admin/sessions` | Host | six participant IDs, Big Shot ID, questionSetVersionId |
| POST `/admin/sessions/:id/seat-claims` | Host | Issue/rotate one seat's secret; return once |
| POST `/admin/sessions/:id/start` | Host | commandId, expectedVersion |
| POST `/admin/sessions/:id/pause` | Host | commandId, expectedVersion, reason |
| POST `/admin/sessions/:id/resume` | Host | commandId, expectedVersion, reason |
| POST `/admin/sessions/:id/next` | Host | commandId, expectedVersion; only settled nonfinal round |
| POST `/admin/sessions/:id/proxy-guess` | Host | target ID, current attempt, commandId, reason |
| POST `/admin/sessions/:id/void-round` | Host | current attempt, replacementQuestionVersionId, reason, expectedVersion |
| POST `/admin/sessions/:id/restart` | Host | reason, expectedVersion; old session cancelled, replacement created |
| POST `/admin/sessions/:id/cancel` | Host | reason, expectedVersion; zero standings contribution |
| POST `/admin/sessions/:id/void-results` | Administrator | completed session, reason; invalidate all six results |
| GET `/admin/sessions/:id/results` | Host | Raw metrics and integrity summary |
| GET `/admin/question-sets` | Host | Versions and status |
| POST `/admin/question-sets` | Administrator | Draft metadata and question version references |
| POST `/admin/questions` | Administrator | Draft prompt/options/key/explanation |
| PATCH `/admin/questions/:id` | Administrator | Draft edits only; published updates create new version |
| POST `/admin/question-sets/:id/publish` | Administrator | Freeze set after validation |
| GET `/admin/audit` | Host | Authorized event actions, paginated |
| GET `/admin/leaderboard.csv` | Host | Public column CSV, audit export |
| POST `/admin/award-resolutions` | Administrator | participant IDs, decision, reason; no raw score overwrite |
| GET `/health/live` | Infrastructure | Process liveness, no secrets |
| GET `/health/ready` | Infrastructure | Database/index/worker readiness, minimal public detail |

Event selection for admin calls comes from an authorized `eventId` query/body field; validate membership on every call. Never trust an event ID simply because it came from a host screen. Lists use cursor pagination, default 25 and maximum 100; return nextCursor and deterministic order. Leaderboard rows retain global ranks when a search/filter is applied.

## Example answer

```json
{
  "commandId": "97d68c4c-729a-4e98-b88e-5f1f797d8341",
  "roundAttemptId": "round-attempt-opaque-id",
  "optionId": "B"
}
```

Do not accept `isCorrect`, `lives`, `elapsedMs`, `participantId`, or `rank` in this request. Identity comes from the authenticated seat. A saved-answer response returns receipt ID, selected option, recorded elapsed time and version; never correctness before settlement.

## Idempotency and concurrency

Every mutation carries `commandId`; create a unique actor/command receipt with a hash of action/resource/normalized body. Same command and body returns previous result; same command with different body returns `IDEMPOTENCY_MISMATCH`. Answer and guess also enforce domain unique indexes so new command IDs cannot bypass one-submission limits.

Host transitions require `expectedVersion`; stale host controls return `STALE_STATE` and an authorized snapshot. Player answers use round-attempt identity and current phase/deadline guards rather than a stale global version from another player's submission. Concurrent responses should not be rejected merely because another player answered first; retry internal write conflicts against fresh session state.

## Error catalogue

| Code | UI reaction |
| --- | --- |
| INVALID_INPUT | Inline field errors, focus first invalid field |
| DUPLICATE_PARTICIPANT | Preserve form; mark participant-code field |
| SEAT_UNAVAILABLE | Show “Ask the host to restore your seat” |
| INVALID_CREDENTIAL | Generic join/login failure; no identity disclosure |
| ANSWER_ALREADY_SAVED | Restore saved receipt and locked answer |
| PHASE_CONFLICT / ROUND_SUPERSEDED | Fetch snapshot, replace stale question |
| DEADLINE_EXPIRED | Show closed state; never retry as a new answer |
| PAUSED | Display pause banner and disable game writes |
| INVALID_TARGET | Refresh permitted target choices |
| STALE_STATE | Refresh host controller and require action review |
| RATE_LIMITED | Show retry time; preserve input |
| TEMPORARILY_UNAVAILABLE | Keep unknown submission state, fetch receipt/snapshot before resending |

## CSV contract

UTF-8, header: `Rank,Participant Code,Display Name,Final Lives,Correct Answers,Total Time (ms),Total Time (s)`. Quote according to CSV rules and neutralize cells starting with formula triggers such as `=`, `+`, `-`, `@`, tab or carriage return. Use approved public identity only. Filename includes event slug and UTC timestamp. Exports are snapshots with standings version recorded in audit; no credentials or contacts.
