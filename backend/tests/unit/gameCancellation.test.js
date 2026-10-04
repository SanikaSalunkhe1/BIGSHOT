import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { AuthService } from '../../src/services/authService.js';
import { GameSession, RoundAttempt, Response, Result, Participant, Outbox, AuditEvent, CommandReceipt } from '../../src/models/index.js';
import { PHASES, GAME_RULES, ERROR_CODES, SCORING_VALIDITY } from '../../src/config/constants.js';
import { processExpiredDeadlines } from '../../src/jobs/deadlineWorker.js';

describe('Game Cancellation Feature Specification Tests', () => {
  let app;
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;
  let hostToken;
  let adminToken;

  beforeAll(async () => {
    await setupTestDatabase();
    app = createTestApp();
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();
    participantIds = seed.participants.map(p => String(p._id));
    bigShotId = participantIds[0];

    // Login Host
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-technitude-test@technitude.org', password: 'Password123!' });
    hostToken = hostRes.body.data.token;

    // Login Admin
    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin-technitude-test@technitude.org', password: 'Password123!' });
    adminToken = adminRes.body.data.token;

    const createResult = await SessionService.createSession({
      participantIds,
      bigShotParticipantId: bigShotId,
      questionSetVersionId: String(seed.questionSet._id),
      eventId: String(seed.event._id)
    });

    sessionId = String(createResult.session._id);

    for (const pId of participantIds) {
      await SessionService.setPlayerReady({ sessionId, participantId: pId, ready: true });
    }
  });

  // ─── 1. Authorized vs Unauthorized Cancellation ───────────────────────────────

  describe('Authorization Controls', () => {
    it('allows an authorized host to cancel a game session via HTTP API', async () => {
      const sessionBefore = await GameSession.findById(sessionId);
      const res = await request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/cancel`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          commandId: '123e4567-e89b-12d3-a456-426614174001',
          expectedVersion: sessionBefore.stateVersion,
          reason: 'Host cancelled due to venue technical issue',
          confirm: true
        });

      expect(res.status).toBe(200);
      expect(res.body.data.phase).toBe(PHASES.CANCELLED);
      expect(res.body.data.scoringValidity).toBe(SCORING_VALIDITY.VOID);

      const session = await GameSession.findById(sessionId);
      expect(session.phase).toBe(PHASES.CANCELLED);
    });

    it('allows an authorized admin to cancel a game session via HTTP API', async () => {
      const sessionBefore = await GameSession.findById(sessionId);
      const res = await request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          commandId: '123e4567-e89b-12d3-a456-426614174002',
          expectedVersion: sessionBefore.stateVersion,
          reason: 'Admin cancelled session',
          confirm: true
        });

      expect(res.status).toBe(200);
      expect(res.body.data.phase).toBe(PHASES.CANCELLED);
    });

    it('rejects cancellation request without authentication token (401)', async () => {
      const sessionBefore = await GameSession.findById(sessionId);
      const res = await request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/cancel`)
        .send({
          commandId: '123e4567-e89b-12d3-a456-426614174003',
          expectedVersion: sessionBefore.stateVersion,
          reason: 'Unauthenticated attempt',
          confirm: true
        });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe(ERROR_CODES.UNAUTHORIZED);

      // Session remains unchanged
      const session = await GameSession.findById(sessionId);
      expect(session.phase).toBe(PHASES.WAITING);
    });

    it('rejects cancellation request from a player role token (403)', async () => {
      const session = await GameSession.findById(sessionId);
      const fakePlayerToken = 'player-test-token-123';
      const crypto = await import('../../src/utils/crypto.js');
      await (await import('../../src/models/index.js')).AuthSession.create({
        tokenHash: crypto.sha256(fakePlayerToken),
        actorType: 'PLAYER',
        actorId: participantIds[0],
        participantId: participantIds[0],
        gameSessionId: sessionId,
        eventId: session.eventId,
        expiresAt: new Date(Date.now() + 3600000)
      });

      const res = await request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/cancel`)
        .set('Authorization', `Bearer ${fakePlayerToken}`)
        .send({
          commandId: '123e4567-e89b-12d3-a456-426614174004',
          expectedVersion: session.stateVersion,
          reason: 'Player attempting host cancellation',
          confirm: true
        });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe(ERROR_CODES.FORBIDDEN);

      const sessionAfter = await GameSession.findById(sessionId);
      expect(sessionAfter.phase).toBe(PHASES.WAITING);
    });
  });

  // ─── 2. Completed Game Protection ──────────────────────────────────────────

  describe('Completed Game Protection', () => {
    async function playFullGameToCompletion() {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      for (let round = 1; round <= 4; round++) {
        session = await GameSession.findById(sessionId);
        const attemptId = String(session.currentRoundAttemptId);

        for (let i = 0; i < participantIds.length; i++) {
          await GameplayService.submitAnswer({
            sessionId,
            roundAttemptId: attemptId,
            participantId: participantIds[i],
            optionId: 'B',
            commandId: `gc-ans-r${round}-${i}`
          });
        }

        session = await GameSession.findById(sessionId);
        await GameplayService.advanceToNextRound({
          sessionId,
          expectedVersion: session.stateVersion,
          actorId: 'HOST',
          commandId: `gc-next-r${round}`
        });
      }

      // Round 5
      session = await GameSession.findById(sessionId);
      const r5AttemptId = String(session.currentRoundAttemptId);
      for (let i = 0; i < participantIds.length; i++) {
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: r5AttemptId,
          participantId: participantIds[i],
          optionId: 'B',
          commandId: `gc-ans-r5-${i}`
        });
      }

      const completed = await GameSession.findById(sessionId);
      expect(completed.phase).toBe(PHASES.COMPLETED);
      return completed;
    }

    it('rejects cancellation of a COMPLETED session with PHASE_CONFLICT (409)', async () => {
      const completedSession = await playFullGameToCompletion();

      await expect(
        HostControlService.cancelSession({
          sessionId,
          expectedVersion: completedSession.stateVersion,
          reason: 'Attempting to cancel completed session',
          actorId: 'HOST',
          commandId: 'cmd-cancel-completed'
        })
      ).rejects.toThrow();

      try {
        await HostControlService.cancelSession({
          sessionId,
          expectedVersion: completedSession.stateVersion,
          reason: 'Attempting to cancel completed session',
          actorId: 'HOST',
          commandId: 'cmd-cancel-completed-2'
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
        expect(err.message).toMatch(/cannot cancel a completed session/i);
      }

      // Verify session and results remain intact
      const sessionAfter = await GameSession.findById(sessionId);
      expect(sessionAfter.phase).toBe(PHASES.COMPLETED);

      const results = await Result.find({ sessionId });
      expect(results).toHaveLength(6);
      for (const r of results) {
        expect(r.valid).toBe(true);
      }
    });

    it('rejects cancellation of a COMPLETED session via API endpoint (409)', async () => {
      const completedSession = await playFullGameToCompletion();

      const res = await request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/cancel`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          commandId: '123e4567-e89b-12d3-a456-426614174005',
          expectedVersion: completedSession.stateVersion,
          reason: 'Attempting cancel via HTTP on completed session',
          confirm: true
        });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe(ERROR_CODES.PHASE_CONFLICT);
    });
  });

  // ─── 3. Cancellation Idempotency & Conflict Prevention ─────────────────────

  describe('Idempotency and Duplicate State Transition Guards', () => {
    it('returns identical cached result when replaying same commandId and request hash', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      session = await GameSession.findById(sessionId);

      const res1 = await HostControlService.cancelSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: 'Equipment malfunction',
        actorId: 'HOST',
        commandId: 'cmd-idempotent-cancel-123'
      });

      // Replay same commandId
      const res2 = await HostControlService.cancelSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: 'Equipment malfunction',
        actorId: 'HOST',
        commandId: 'cmd-idempotent-cancel-123'
      });

      expect(res2).toBeDefined();
      expect(res2.phase).toBe(PHASES.CANCELLED);
    });

    it('throws IDEMPOTENCY_MISMATCH when same commandId is reused with a different request payload', async () => {
      let session = await GameSession.findById(sessionId);

      await HostControlService.cancelSession({
        sessionId,
        reason: 'Original cancel reason',
        actorId: 'HOST',
        commandId: 'cmd-mismatch-cancel-456'
      });

      // Try same commandId with different reason
      await expect(
        HostControlService.cancelSession({
          sessionId,
          reason: 'Different reason',
          actorId: 'HOST',
          commandId: 'cmd-mismatch-cancel-456'
        })
      ).rejects.toThrow();

      try {
        await HostControlService.cancelSession({
          sessionId,
          reason: 'Different reason',
          actorId: 'HOST',
          commandId: 'cmd-mismatch-cancel-456'
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.IDEMPOTENCY_MISMATCH);
      }
    });

    it('rejects duplicate cancellation without commandId with PHASE_CONFLICT', async () => {
      await HostControlService.cancelSession({
        sessionId,
        reason: 'First cancel',
        actorId: 'HOST'
      });

      // Second cancel without commandId or with new commandId
      await expect(
        HostControlService.cancelSession({
          sessionId,
          reason: 'Second cancel attempt',
          actorId: 'HOST',
          commandId: 'cmd-second-cancel'
        })
      ).rejects.toThrow();

      try {
        await HostControlService.cancelSession({
          sessionId,
          reason: 'Second cancel attempt',
          actorId: 'HOST'
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
        expect(err.message).toMatch(/already cancelled/i);
      }
    });
  });

  // ─── 4. Rejection of Gameplay Commands on Cancelled Session ────────────────

  describe('Rejection of Gameplay-Changing Commands on CANCELLED Session', () => {
    let cancelledSession;
    let attemptId;

    beforeEach(async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      session = await GameSession.findById(sessionId);
      attemptId = String(session.currentRoundAttemptId);

      cancelledSession = await HostControlService.cancelSession({
        sessionId,
        reason: 'Cancelled before active question completed',
        actorId: 'HOST',
        commandId: 'cmd-cancel-before-gameplay-test'
      });
    });

    it('rejects submitAnswer on a CANCELLED session', async () => {
      await expect(
        GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: participantIds[0],
          optionId: 'A',
          commandId: 'ans-on-cancelled'
        })
      ).rejects.toThrow();
    });

    it('rejects submitGuess on a CANCELLED session', async () => {
      await expect(
        GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: participantIds[1],
          commandId: 'guess-on-cancelled',
          actorId: bigShotId
        })
      ).rejects.toThrow();
    });

    it('rejects advanceToNextRound on a CANCELLED session', async () => {
      await expect(
        GameplayService.advanceToNextRound({
          sessionId,
          actorId: 'HOST',
          commandId: 'next-on-cancelled'
        })
      ).rejects.toThrow();
    });

    it('rejects pauseSession on a CANCELLED session', async () => {
      await expect(
        HostControlService.pauseSession({
          sessionId,
          reason: 'Pause cancelled session',
          actorId: 'HOST',
          commandId: 'pause-on-cancelled'
        })
      ).rejects.toThrow();
    });

    it('rejects resumeSession on a CANCELLED session', async () => {
      await expect(
        HostControlService.resumeSession({
          sessionId,
          reason: 'Resume cancelled session',
          actorId: 'HOST',
          commandId: 'resume-on-cancelled'
        })
      ).rejects.toThrow();
    });

    it('rejects voidCurrentRound on a CANCELLED session', async () => {
      await expect(
        HostControlService.voidCurrentRound({
          sessionId,
          roundAttemptId: attemptId,
          reason: 'Void on cancelled session',
          actorId: 'HOST',
          commandId: 'void-on-cancelled'
        })
      ).rejects.toThrow();
    });

    it('rejects restartSession on an already CANCELLED session', async () => {
      await expect(
        HostControlService.restartSession({
          sessionId,
          reason: 'Restart on cancelled session',
          actorId: 'HOST',
          commandId: 'restart-on-cancelled'
        })
      ).rejects.toThrow();
    });

    it('rejects setPlayerReady on a CANCELLED session', async () => {
      await expect(
        SessionService.setPlayerReady({
          sessionId,
          participantId: participantIds[0],
          ready: true
        })
      ).rejects.toThrow();
    });

    it('rejects startGame on a CANCELLED session', async () => {
      await expect(
        SessionService.startGame({
          sessionId,
          actorId: 'HOST'
        })
      ).rejects.toThrow();
    });

    it('rejects rotateSeatClaim on a CANCELLED session', async () => {
      await expect(
        SessionService.rotateSeatClaim({
          sessionId,
          participantId: participantIds[0],
          actorId: 'HOST'
        })
      ).rejects.toThrow();
    });

    it('rejects claimPlayerSeat on a CANCELLED session', async () => {
      const session = await GameSession.findById(sessionId);
      await expect(
        AuthService.claimPlayerSeat({
          roomCode: session.publicCode,
          participantCode: 'TECHNITUDE-TEST-P001',
          claimSecret: 'anySecret'
        })
      ).rejects.toThrow();

      try {
        await AuthService.claimPlayerSeat({
          roomCode: session.publicCode,
          participantCode: 'TECHNITUDE-TEST-P001',
          claimSecret: 'anySecret'
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
        expect(err.message).toMatch(/cannot join a cancelled session/i);
      }
    });
  });

  // ─── 5. Deadline & Transition Non-Continuation ─────────────────────────────

  describe('Deadline and Timer Non-Continuation', () => {
    it('clears deadlineAt to null when cancelling a session', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      session = await GameSession.findById(sessionId);
      expect(session.deadlineAt).toBeDefined();
      expect(session.deadlineAt).not.toBeNull();

      await HostControlService.cancelSession({
        sessionId,
        reason: 'Cancel active question',
        actorId: 'HOST'
      });

      const cancelled = await GameSession.findById(sessionId);
      expect(cancelled.deadlineAt).toBeNull();
    });

    it('deadlineWorker ignores cancelled sessions whose previous deadline has passed', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      // Set past deadline manually on document before cancel to simulate deadline passing
      const past = new Date(Date.now() - 10000);
      await GameSession.updateOne({ _id: sessionId }, { $set: { deadlineAt: past } });

      await HostControlService.cancelSession({
        sessionId,
        reason: 'Cancelled after deadline expired',
        actorId: 'HOST'
      });

      // Run deadline worker loop
      await processExpiredDeadlines();

      const sessionAfter = await GameSession.findById(sessionId);
      expect(sessionAfter.phase).toBe(PHASES.CANCELLED);
      // No answers submitted by timeout or phase transitions occurred
      const responsesCount = await Response.countDocuments({ sessionId });
      expect(responsesCount).toBe(0);
    });

    it('closeAnswerPhaseByTimeout returns null on a CANCELLED session', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      await HostControlService.cancelSession({
        sessionId,
        reason: 'Cancel active question',
        actorId: 'HOST'
      });

      const result = await GameplayService.closeAnswerPhaseByTimeout({
        sessionId,
        roundAttemptId: attemptId
      });

      expect(result).toBeNull();

      const sessionAfter = await GameSession.findById(sessionId);
      expect(sessionAfter.phase).toBe(PHASES.CANCELLED);
    });

    it('expireGuessPhase returns null on a CANCELLED session', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      await HostControlService.cancelSession({
        sessionId,
        reason: 'Cancel active session',
        actorId: 'HOST'
      });

      const result = await GameplayService.expireGuessPhase({
        sessionId,
        roundAttemptId: attemptId
      });

      expect(result).toBeNull();
    });
  });

  // ─── 6. Preservation of Prior Data & Release of Locks ─────────────────────

  describe('Data Preservation and Participant Lock Release', () => {
    it('releases activeSessionId on all participants so they can join new sessions', async () => {
      // Participants should have activeSessionId set after session creation
      const participantsBefore = await Participant.find({ _id: { $in: participantIds } });
      for (const p of participantsBefore) {
        expect(String(p.activeSessionId)).toBe(sessionId);
      }

      await HostControlService.cancelSession({
        sessionId,
        reason: 'Cancel and release participants',
        actorId: 'HOST'
      });

      const participantsAfter = await Participant.find({ _id: { $in: participantIds } });
      for (const p of participantsAfter) {
        expect(p.activeSessionId).toBeNull();
        expect(p.completedScoredSessionId).toBeNull(); // Still eligible for future scored games
      }
    });

    it('preserves existing responses and round attempts when session is cancelled mid-game', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });

      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      // Submit 3 answers before cancellation
      for (let i = 0; i < 3; i++) {
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: participantIds[i],
          optionId: 'B',
          commandId: `cmd-pre-cancel-ans-${i}`
        });
      }

      // Cancel session mid-round
      await HostControlService.cancelSession({
        sessionId,
        reason: 'Emergency cancel mid-round',
        actorId: 'HOST'
      });

      // Verify responses and attempts remain in DB
      const attempts = await RoundAttempt.find({ sessionId });
      expect(attempts).toHaveLength(1);

      const savedResponses = await Response.find({ sessionId });
      expect(savedResponses).toHaveLength(3);

      // Verify zero Result documents were generated
      const results = await Result.find({ sessionId });
      expect(results).toHaveLength(0);
    });

    it('emits SESSION_CANCELLED outbox event and AuditEvent record on cancellation', async () => {
      const cancelReason = 'Audit and outbox verification test';
      await HostControlService.cancelSession({
        sessionId,
        reason: cancelReason,
        actorId: 'HOST',
        commandId: 'cmd-outbox-audit-check'
      });

      const outbox = await Outbox.findOne({ aggregateId: sessionId, eventType: 'SESSION_CANCELLED' });
      expect(outbox).toBeDefined();
      expect(outbox.payload.reason).toBe(cancelReason);

      const audit = await AuditEvent.findOne({ sessionId, action: 'SESSION_CANCELLED' });
      expect(audit).toBeDefined();
      expect(audit.reason).toBe(cancelReason);
      expect(audit.commandId).toBe('cmd-outbox-audit-check');
    });
  });
});
