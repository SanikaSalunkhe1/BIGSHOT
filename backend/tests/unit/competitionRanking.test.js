import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { LeaderboardService } from '../../src/services/leaderboardService.js';
import { AdminController } from '../../src/controllers/adminController.js';
import { GameSession, Result, Event } from '../../src/models/index.js';
import { calculateCompetitionRanks, compareMetrics } from '../../src/game/engine.js';
import { PHASES } from '../../src/config/constants.js';

describe('Competition Ranking Feature Specification Tests', () => {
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

  it('Requirement 1 & 2: Correctly ranks by finalLives DESC, correctCount DESC, totalTimeMs ASC', () => {
    // Exact scenario from MASTER_DOCS.md:
    // A: 7 lives, 3 correct, 92000ms
    // B: 6 lives, 5 correct, 70000ms
    // C: 6 lives, 5 correct, 70000ms
    // D: 6 lives, 4 correct, 40000ms
    const items = [
      { participantCode: 'P001', finalLives: 7, correctCount: 3, totalTimeMs: 92000 },
      { participantCode: 'P002', finalLives: 6, correctCount: 5, totalTimeMs: 70000 },
      { participantCode: 'P003', finalLives: 6, correctCount: 5, totalTimeMs: 70000 },
      { participantCode: 'P004', finalLives: 6, correctCount: 4, totalTimeMs: 40000 }
    ];

    const ranked = calculateCompetitionRanks(items);

    // Expected ranks: P001 -> Rank 1; P002 & P003 -> Rank 2 (Tie); P004 -> Rank 4
    const p1 = ranked.find(r => r.participantCode === 'P001');
    const p2 = ranked.find(r => r.participantCode === 'P002');
    const p3 = ranked.find(r => r.participantCode === 'P003');
    const p4 = ranked.find(r => r.participantCode === 'P004');

    expect(p1.rank).toBe(1);
    expect(p1.isTie).toBe(false);

    expect(p2.rank).toBe(2);
    expect(p2.isTie).toBe(true);

    expect(p3.rank).toBe(2);
    expect(p3.isTie).toBe(true);

    expect(p4.rank).toBe(4);
    expect(p4.isTie).toBe(false);
  });

  it('Requirement 3 & 4: Ranking is strictly deterministic across repeated runs and respects tie flags', () => {
    const items = [
      { participantCode: 'P005', finalLives: 5, correctCount: 4, totalTimeMs: 30000 },
      { participantCode: 'P001', finalLives: 5, correctCount: 4, totalTimeMs: 30000 },
      { participantCode: 'P003', finalLives: 5, correctCount: 5, totalTimeMs: 25000 }
    ];

    const run1 = calculateCompetitionRanks([...items]);
    const run2 = calculateCompetitionRanks([...items]);

    expect(run1).toEqual(run2);

    // P003 is Rank 1 (5 lives, 5 correct, 25s)
    expect(run1[0].participantCode).toBe('P003');
    expect(run1[0].rank).toBe(1);

    // P001 and P005 tie for Rank 2.
    // Display order sorts by participantCode ASC -> P001 before P005
    expect(run1[1].participantCode).toBe('P001');
    expect(run1[1].rank).toBe(2);
    expect(run1[1].isTie).toBe(true);

    expect(run1[2].participantCode).toBe('P005');
    expect(run1[2].rank).toBe(2);
    expect(run1[2].isTie).toBe(true);
  });

  it('Requirement 5 & 6: LeaderboardService ranks only valid results and excludes voided or incomplete results', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    // Fast-forward session to COMPLETED & create Result records
    await GameplayService.completeSessionInternal(session);

    // Retrieve leaderboard via LeaderboardService
    const { rankedRows } = await LeaderboardService.getLeaderboard({ eventId: seed.event._id });

    expect(rankedRows.length).toBe(6);

    // Host voids the completed results
    await HostControlService.voidCompletedResults({
      sessionId,
      reason: 'Administrative void test',
      actorId: 'ADMIN'
    });

    // Re-fetch leaderboard: voided results (valid: false) must be excluded!
    const { rankedRows: afterVoid } = await LeaderboardService.getLeaderboard({ eventId: seed.event._id });
    expect(afterVoid.length).toBe(0);
  });

  it('Requirement 7: AdminController getSessionResults includes computed ranks and tie indicators', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    await GameplayService.completeSessionInternal(session);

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
      expect(r.rank).toBeDefined();
      expect(typeof r.rank).toBe('number');
      expect(typeof r.isTie).toBe('boolean');
    }
  });
});
