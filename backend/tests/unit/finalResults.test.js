import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { AdminController } from '../../src/controllers/adminController.js';
import { GameSession, Result } from '../../src/models/index.js';
import { PHASES } from '../../src/config/constants.js';

describe('Final Results Feature Specification Tests', () => {
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;

  beforeAll(async () => {
    await setupTestDatabase();
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();
    participantIds = seed.participants.map(p => String(p._id));
    bigShotId = participantIds[0];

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

  async function completeGameSession() {
    let session = await GameSession.findById(sessionId);
    if (session.phase === PHASES.WAITING) {
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });
    }

    // Play rounds 1 to 4 with all correct answers ('B')
    for (let round = 1; round <= 4; round++) {
      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      for (let i = 0; i < participantIds.length; i++) {
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: participantIds[i],
          optionId: 'B',
          commandId: `cmd-ans-r${round}-${i}`
        });
      }

      session = await GameSession.findById(sessionId);
      await GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST',
        commandId: `cmd-next-r${round}`
      });
    }

    // Round 5 answers
    session = await GameSession.findById(sessionId);
    const r5AttemptId = String(session.currentRoundAttemptId);

    for (let i = 0; i < participantIds.length; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: r5AttemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: `cmd-ans-r5-${i}`
      });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.COMPLETED);
    return session;
  }

  it('Requirement 1 & 5: Final results are blocked for non-COMPLETED sessions and accessible only when COMPLETED', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    // 1. Request final results while session is QUESTION_ACTIVE -> throws phaseConflict
    const reqMock = { 
      params: { id: sessionId },
      user: { actorId: String(seed.admin._id), eventId: String(seed.event._id), actorType: 'ADMIN' }
    };
    const resMock = { json: () => {} };
    let capturedError = null;
    const nextMock = (err) => { capturedError = err; };

    await AdminController.getSessionResults(reqMock, resMock, nextMock);
    expect(capturedError).toBeDefined();
    expect(capturedError.status).toBe(409); // Phase conflict

    // 2. Complete session & request final results -> returns 6 results successfully
    await completeGameSession();

    let jsonResponse = null;
    const resSuccessMock = { json: (payload) => { jsonResponse = payload; } };
    await AdminController.getSessionResults(reqMock, resSuccessMock, (err) => { capturedError = err; });

    expect(jsonResponse).toBeDefined();
    expect(jsonResponse.data.length).toBe(6);
  });

  it('Requirement 2, 3, 4 & 6: Returns all 6 participant results with correct metrics and competition sorting', async () => {
    await completeGameSession();

    let jsonResponse = null;
    const reqMock = { 
      params: { id: sessionId },
      user: { actorId: String(seed.admin._id), eventId: String(seed.event._id), actorType: 'ADMIN' }
    };
    const resMock = { json: (payload) => { jsonResponse = payload; } };

    await AdminController.getSessionResults(reqMock, resMock, () => {});

    expect(jsonResponse).toBeDefined();
    const results = jsonResponse.data;
    expect(results.length).toBe(6);

    for (const r of results) {
      expect(r.finalLives).toBeDefined();
      expect(r.correctCount).toBeDefined();
      expect(r.totalTimeMs).toBeDefined();
      expect(r.valid).toBe(true);
      expect(r.completedAt).toBeDefined();
      expect(r.participantId).toBeDefined();
      expect(r.participantId.participantCode).toBeDefined();
      expect(r.participantId.displayName).toBeDefined();
    }

    // Verify ordering: finalLives DESC, correctCount DESC, totalTimeMs ASC
    for (let i = 0; i < results.length - 1; i++) {
      const current = results[i];
      const next = results[i + 1];

      if (current.finalLives === next.finalLives) {
        if (current.correctCount === next.correctCount) {
          expect(current.totalTimeMs).toBeLessThanOrEqual(next.totalTimeMs);
        } else {
          expect(current.correctCount).toBeGreaterThanOrEqual(next.correctCount);
        }
      } else {
        expect(current.finalLives).toBeGreaterThanOrEqual(next.finalLives);
      }
    }
  });

  it('Requirement 7 & 8: Completed final results cannot be modified or corrupted by late commands', async () => {
    await completeGameSession();

    const initialResults = await Result.find({ sessionId, valid: true });
    expect(initialResults.length).toBe(6);

    // Try submitting answer after completion -> fails
    const attemptId = String((await GameSession.findById(sessionId)).currentRoundAttemptId);
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[0],
        optionId: 'A',
        commandId: 'late-ans-cmd'
      })
    ).rejects.toThrow();

    // Verify committed Result documents are unaltered
    const afterResults = await Result.find({ sessionId, valid: true });
    expect(afterResults.length).toBe(6);

    for (let i = 0; i < 6; i++) {
      expect(afterResults[i].correctCount).toBe(initialResults[i].correctCount);
      expect(afterResults[i].finalLives).toBe(initialResults[i].finalLives);
    }
  });
});
