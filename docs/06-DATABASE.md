# Database model and integrity

## Conventions

Use MongoDB ObjectIds internally, opaque public IDs at API boundaries, UTC dates, integer milliseconds and integer lives. Include `createdAt`/`updatedAt` on mutable records. Use event-scoped IDs. Validate lengths and enums before Mongoose, then enforce schema/index constraints as the final guard. References use internal IDs; serializers expose only permitted fields.

## Collections

| Collection | Main fields | Required constraints |
| --- | --- | --- |
| events | slug, title, themeLabel, timezone, rulesVersion, rulesSnapshot, status, leaderboardVersion, approvedMetadata | Unique slug; timezone Asia/Kolkata proposed |
| organizers | emailNormalized, passwordHash, role, eventIds, enabled, credentialVersion | Unique normalized email; no public signup |
| authSessions | tokenHash, actorType, actorId, eventId, gameSessionId?, participantId?, generation, expiresAt, revokedAt | Unique tokenHash; TTL expiresAt, also check expiration on every request |
| participants | eventId, participantCode, name, displayName, college?, privateContact?, activeSessionId?, completedScoredSessionId? | Unique eventId + normalized participantCode; names not unique |
| questionSets | eventId, title, version, status, fiveQuestionVersionIds, reserveQuestionVersionIds, difficultyLabel | Published set immutable; exactly five distinct primary questions |
| questionVersions | questionId, version, prompt, options[{id,text}], correctOptionId, explanation?, authorId, status | Unique questionId + version; exactly four unique options, one key |
| gameSessions | eventId, publicCode, phase, paused, stateVersion, currentRoundNumber, currentRoundAttemptId, bigShotParticipantId, ruleSnapshot, questionSnapshot, seats, openedAt, deadlineAt, pauseIntervals, submittedCount, startedAt, endedAt, supersedesSessionId? | Unique publicCode; six unique seats at start; conditional version writes |
| roundAttempts | sessionId, logicalRoundNumber, attemptNumber, questionSnapshot, openedAt, closedAt, status, supersededBy?, voidReason? | Unique sessionId + logicalRoundNumber + attemptNumber |
| responses | sessionId, roundAttemptId, participantId, selectedOptionId?, isCorrect, responseTimeMs, receivedAt?, timedOut, commandId | Unique sessionId + roundAttemptId + participantId |
| guesses | sessionId, roundAttemptId, bigShotParticipantId, targetParticipantId?, outcome, lifeDeltas, actorId, proxyReason?, settledAt | Unique sessionId + roundAttemptId; includes no-guess/no-target settlement |
| results | eventId, sessionId, participantId, finalLives, correctCount, totalTimeMs, valid, rulesVersion, completedAt | Unique sessionId + participantId; partial unique eventId + participantId where valid=true |
| commandReceipts | actorId, commandId, action, requestHash, result, createdAt, expiresAt | Unique actorId + commandId; retention through event and review window |
| outbox | aggregateId, stateVersion, eventType, projectionRefs, publishedAt?, attempts, nextAttemptAt | Unique aggregateId + stateVersion + eventType |
| auditEvents | eventId, sessionId?, actorId, action, reason?, beforeVersion, afterVersion, commandId, timestamp, metadata | Append-only application access; eventId + timestamp index |
| awardResolutions | eventId, participantIds, decision, reason, decidedBy, createdAt | Separate from raw scoring; administrative access |
| seatClaims | sessionId, participantId, claimSecretHash, generation, expiresAt, consumedAt? | One active generation per seat; secret never returned after issue except initial delivery |

`gameSessions.seats` embeds six bounded entries: participantId, displayNameSnapshot, startingLives, currentLives, ready, credentialGeneration. Presence is advisory and may be ephemeral; authoritative ready/credential state is stored. Do not store socket IDs as player identity. Keep private question answers in server-side session snapshots and strip them with explicit projection builders.

## Relationship map

```mermaid
erDiagram
  EVENT ||--o{ PARTICIPANT : registers
  EVENT ||--o{ GAME_SESSION : hosts
  GAME_SESSION ||--|{ ROUND_ATTEMPT : contains
  ROUND_ATTEMPT ||--o{ RESPONSE : records
  ROUND_ATTEMPT ||--o| GUESS : settles
  PARTICIPANT ||--o{ RESPONSE : submits
  GAME_SESSION ||--o{ RESULT : produces
  PARTICIPANT ||--o{ RESULT : earns
```

## Key indexes

- Participants: `{ eventId: 1, participantCode: 1 }` unique; `{ eventId: 1, activeSessionId: 1 }` for waiting pool. Normalize codes before storage.
- Sessions: `{ publicCode: 1 }` unique; `{ phase: 1, paused: 1, deadlineAt: 1 }` for deadlines; `{ eventId: 1, createdAt: -1 }` for admin history.
- Responses: `{ sessionId: 1, roundAttemptId: 1, participantId: 1 }` unique.
- Guesses: `{ sessionId: 1, roundAttemptId: 1 }` unique.
- Results: `{ eventId: 1, valid: 1, finalLives: -1, correctCount: -1, totalTimeMs: 1, participantId: 1 }` for ordering. Use partial unique `{ eventId: 1, participantId: 1 }` with `valid: true` to enforce one scored result per event.
- Audit: `{ eventId: 1, timestamp: -1 }`; outbox: `{ publishedAt: 1, nextAttemptAt: 1 }`; receipts and auth sessions: TTL expiry with explicit server expiry validation.

Create and verify indexes before accepting live traffic. Do not rely on development auto-indexing as the production migration process.

## Transaction boundaries

**Assign/start:** read six eligible participants; conditionally acquire each active-session marker; validate no valid prior score; create/freeze session. Abort all assignment changes if any seat conflicts.

**Answer/close/guess/pause:** all mutate the same session aggregate in the transaction as their child records. Version predicates and database conflict retries serialize competing decisions. A unique response index alone does not prevent “answer accepted after close” without a shared aggregate guard.

**Complete:** write final settlement and six result records, participant scored markers, session status, leaderboard version and outbox atomically. The leaderboard cannot observe half a group.

**Void completed session:** mark results invalid, remove matching scored markers, mark session voided-for-scoring metadata, increment standings version, audit. Keep terminal game history intact; `COMPLETED` plus `scoringValidity=VOID` distinguishes played history from valid competition results.

## Stored versus derived

Store raw responses/settlements and final metrics. Derive rank at query time from all valid event results; never persist rank as an immutable fact. Current lives are a materialized convenience that must reconcile with the valid ledger. Display names may be snapshotted to preserve event records; changing a name after play requires audit and a clear choice about public historical display.

## Validation ranges

Participant code: 3–20 uppercase alphanumeric/hyphen characters. Name/display name: 1–80 trimmed Unicode characters. Room code: 6 uppercase characters from a collision-resistant human-readable alphabet; retry generation on unique collision. Question prompt: 1–1000 characters; option: 1–240; explanation: at most 1500. Command IDs: UUID. Lives: 0–10 for the fixed five-round format (Big Shot can reach 10); correct count: 0–5; total time: 0–5×answerDurationMs. Database timestamps, roles and IDs cannot be supplied as arbitrary client patch fields.

## Data lifecycle

Proposed retention: remove optional contact data within 30 days after the event, preserve minimal scores/audit for 90 days unless organizers approve another schedule. This is an operational proposal, not a legal claim. Exports and backups follow the same retention decision. Expired credentials are unusable even before TTL cleanup. Use explicit migration scripts with dry-run counts and rollback notes; seed fixtures only in development/test.
