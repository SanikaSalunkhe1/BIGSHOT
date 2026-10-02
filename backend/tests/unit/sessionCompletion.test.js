import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameSession, RoundAttempt, Result, Participant, Event, Outbox } from '../../src/models/index.js';
import { PHASES, GAME_RULES } from '../../src/config/constants.js';

describe('Session Completion Feature Specification Tests', () => {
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

  it('Requirement 1, 2, 3, 4, 5: Completes session after 5 settled rounds, creating 6 Result records with accurate metrics', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    // Play through rounds 1 to 4 with all correct answers ('B')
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
      expect(session.phase).toBe(PHASES.ROUND_RESULT);

      // Advance to next round
      await GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST',
        commandId: `cmd-next-r${round}`
      });
    }

    // Now in round 5
    session = await GameSession.findById(sessionId);
    expect(session.currentRoundNumber).toBe(5);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    const r5AttemptId = String(session.currentRoundAttemptId);

    // Submit round 5 answers (all correct 'B')
    for (let i = 0; i < participantIds.length; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: r5AttemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: `cmd-ans-r5-${i}`
      });
    }

    // Round 5 settlement triggers automatic session completion!
    const completedSession = await GameSession.findById(sessionId);
    expect(completedSession.phase).toBe(PHASES.COMPLETED);
    expect(completedSession.endedAt).toBeDefined();
    expect(completedSession.deadlineAt).toBeNull();

    // 1. Exactly 6 Result records created
    const results = await Result.find({ sessionId });
    expect(results.length).toBe(6);

    for (const res of results) {
      expect(res.finalLives).toBe(5);
      expect(res.correctCount).toBe(5); // 5 correct answers across 5 rounds
      expect(res.totalTimeMs).toBeGreaterThanOrEqual(0);
      expect(res.valid).toBe(true);
    }

    // 2. Participant activeSessionId released & completedScoredSessionId updated
    const updatedParticipants = await Participant.find({ _id: { $in: participantIds } });
    for (const p of updatedParticipants) {
      expect(p.activeSessionId).toBeNull();
      expect(String(p.completedScoredSessionId)).toBe(sessionId);
    }

    // 3. Event leaderboardVersion incremented
    const event = await Event.findById(seed.event._id);
    expect(event.leaderboardVersion).toBe(seed.event.leaderboardVersion + 1);

    // 4. Outbox events created
    const completedOutbox = await Outbox.findOne({ aggregateId: sessionId, eventType: 'GAME_COMPLETED' });
    expect(completedOutbox).toBeDefined();

    const leaderboardOutbox = await Outbox.findOne({ aggregateId: String(seed.event._id), eventType: 'LEADERBOARD_UPDATED' });
    expect(leaderboardOutbox).toBeDefined();
  });

  it('Requirement 6 & 7: Completed sessions block further gameplay commands (answers, guesses, next round)', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    // Fast-forward session directly to COMPLETED
    await GameSession.updateOne({ _id: sessionId }, { phase: PHASES.COMPLETED });

    const attemptId = String(session.currentRoundAttemptId);

    // 1. Submit answer blocked
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[0],
        optionId: 'B',
        commandId: 'ans-on-completed'
      })
    ).rejects.toThrow();

    // 2. Submit guess blocked
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: participantIds[1],
        commandId: 'guess-on-completed',
        actorId: bigShotId
      })
    ).rejects.toThrow();

    // 3. Advance to next round blocked
    await expect(
      GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: session.stateVersion + 1,
        actorId: 'HOST',
        commandId: 'next-on-completed'
      })
    ).rejects.toThrow();
  });

  it('Requirement 8 & 9: Incomplete rounds and cancelled sessions cannot trigger completion or results', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    // Round 1 active -> Cancel session via HostControlService
    const cancelled = await HostControlService.cancelSession({
      sessionId,
      expectedVersion: session.stateVersion + 1,
      reason: 'Event cancelled',
      actorId: 'HOST'
    });

    expect(cancelled.phase).toBe(PHASES.CANCELLED);

    // Verify 0 Result documents exist
    const results = await Result.find({ sessionId });
    expect(results.length).toBe(0);
  });
});
