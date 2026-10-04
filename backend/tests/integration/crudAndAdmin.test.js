import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { runSeed } from '../../scripts/seed.js';
import { Participant, QuestionVersion, QuestionSet, Event, Organizer } from '../../src/models/index.js';

describe('Nimish Backend CRUD, Health, and Seed Integration Tests', () => {
  let app;
  let seed;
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
  });

  // ============================================
  // 1. Health & Readiness Checks
  // ============================================
  describe('Health and Readiness Endpoints', () => {
    it('returns 200 UP on GET /health and GET /health/live', async () => {
      const res1 = await request(app).get('/health');
      expect(res1.status).toBe(200);
      expect(res1.body.status).toBe('UP');

      const res2 = await request(app).get('/health/live');
      expect(res2.status).toBe(200);
      expect(res2.body.status).toBe('UP');
    });

    it('returns 200 READY on GET /ready and GET /health/ready when MongoDB is connected', async () => {
      const res1 = await request(app).get('/ready');
      expect(res1.status).toBe(200);
      expect(res1.body.status).toBe('READY');
      expect(res1.body.database).toBe('CONNECTED');

      const res2 = await request(app).get('/health/ready');
      expect(res2.status).toBe(200);
      expect(res2.body.status).toBe('READY');
    });
  });

  // ============================================
  // 2. Participant CRUD
  // ============================================
  describe('Participant CRUD APIs', () => {
    it('creates, reads, updates, and deletes a participant safely (CREATE -> READ -> UPDATE -> DELETE)', async () => {
      // 1. CREATE
      const createRes = await request(app)
        .post('/api/v1/admin/participants')
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          participantCode: 'P999',
          name: 'Test Candidate',
          displayName: 'Candidate Omega',
          college: 'Polytechnic Institute'
        });

      expect(createRes.status).toBe(201);
      const participantId = createRes.body.data._id;
      expect(createRes.body.data.participantCode).toBe('P999');

      // 2. READ by ID
      const getRes = await request(app)
        .get(`/api/v1/admin/participants/${participantId}`)
        .set('Authorization', `Bearer ${hostToken}`);

      expect(getRes.status).toBe(200);
      expect(getRes.body.data.displayName).toBe('Candidate Omega');

      // 3. SEARCH / LIST
      const listRes = await request(app)
        .get('/api/v1/admin/participants?q=P999')
        .set('Authorization', `Bearer ${hostToken}`);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);
      expect(listRes.body.data[0].participantCode).toBe('P999');

      // 4. UPDATE
      const updateRes = await request(app)
        .patch(`/api/v1/admin/participants/${participantId}`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          displayName: 'Candidate Prime',
          college: 'Advanced Institute'
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.displayName).toBe('Candidate Prime');

      // Verify in DB
      const dbParticipant = await Participant.findById(participantId);
      expect(dbParticipant.displayName).toBe('Candidate Prime');

      // 5. DELETE (admin role required)
      const deleteRes = await request(app)
        .delete(`/api/v1/admin/participants/${participantId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.data.deleted).toBe(true);

      const deletedCheck = await Participant.findById(participantId);
      expect(deletedCheck).toBeNull();
    });

    it('rejects duplicate participant code registration', async () => {
      const res = await request(app)
        .post('/api/v1/admin/participants')
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          participantCode: 'TECHNITUDE-TEST-P001', // Already exists from seed
          name: 'Duplicate Player',
          displayName: 'Duplicate'
        });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('DUPLICATE_PARTICIPANT');
    });

    it('prevents deletion of participant in active session or with completed scores', async () => {
      const p = seed.participants[0];
      p.activeSessionId = seed.event._id;
      await p.save();

      const deleteRes = await request(app)
        .delete(`/api/v1/admin/participants/${p._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(deleteRes.status).toBe(409);
      expect(deleteRes.body.error.code).toBe('PHASE_CONFLICT');
    });
  });

  // ============================================
  // 3. Question & QuestionSet CRUD
  // ============================================
  describe('Question and QuestionSet CRUD APIs', () => {
    it('creates, lists, updates, and deletes questions (CREATE -> READ -> UPDATE -> DELETE)', async () => {
      // 1. CREATE Question
      const createQRes = await request(app)
        .post('/api/v1/admin/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          prompt: 'What is the standard port for HTTPS traffic?',
          options: [
            { id: 'A', text: '80' },
            { id: 'B', text: '443' },
            { id: 'C', text: '8080' },
            { id: 'D', text: '22' }
          ],
          correctOptionId: 'B',
          explanation: 'HTTPS defaults to TCP port 443.'
        });

      expect(createQRes.status).toBe(201);
      const qId = createQRes.body.data._id;
      expect(createQRes.body.data.correctOptionId).toBe('B');

      // 2. READ Question by ID
      const getQRes = await request(app)
        .get(`/api/v1/admin/questions/${qId}`)
        .set('Authorization', `Bearer ${hostToken}`);

      expect(getQRes.status).toBe(200);
      expect(getQRes.body.data.prompt).toContain('HTTPS');

      // 3. LIST Questions
      const listQRes = await request(app)
        .get('/api/v1/admin/questions')
        .set('Authorization', `Bearer ${hostToken}`);

      expect(listQRes.status).toBe(200);
      expect(listQRes.body.data.length).toBeGreaterThanOrEqual(1);

      // 4. UPDATE Question
      const updateQRes = await request(app)
        .patch(`/api/v1/admin/questions/${qId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          explanation: 'HTTPS is encrypted HTTP using TLS over port 443.'
        });

      expect(updateQRes.status).toBe(200);
      expect(updateQRes.body.data.explanation).toContain('TLS');

      // 5. DELETE Question
      const delQRes = await request(app)
        .delete(`/api/v1/admin/questions/${qId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delQRes.status).toBe(200);
      const deletedQ = await QuestionVersion.findById(qId);
      expect(deletedQ).toBeNull();
    });

    it('creates, lists, updates, and deletes question sets with validation', async () => {
      // 1. CREATE QuestionSet
      const createSetRes = await request(app)
        .post('/api/v1/admin/question-sets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Semifinals Set A',
          difficultyLabel: 'Advanced',
          fiveQuestionVersionIds: seed.primaryQVs.map(q => String(q._id)),
          reserveQuestionVersionIds: seed.reserveQVs.map(q => String(q._id))
        });

      expect(createSetRes.status).toBe(201);
      const setId = createSetRes.body.data._id;

      // 2. READ QuestionSet by ID
      const getSetRes = await request(app)
        .get(`/api/v1/admin/question-sets/${setId}`)
        .set('Authorization', `Bearer ${hostToken}`);

      expect(getSetRes.status).toBe(200);
      expect(getSetRes.body.data.title).toBe('Semifinals Set A');
      expect(getSetRes.body.data.fiveQuestionVersionIds.length).toBe(5);

      // 3. UPDATE QuestionSet
      const updateSetRes = await request(app)
        .patch(`/api/v1/admin/question-sets/${setId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Semifinals Set A (Revised)'
        });

      expect(updateSetRes.status).toBe(200);
      expect(updateSetRes.body.data.title).toBe('Semifinals Set A (Revised)');

      // 4. DELETE QuestionSet
      const delSetRes = await request(app)
        .delete(`/api/v1/admin/question-sets/${setId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delSetRes.status).toBe(200);
      const deletedSet = await QuestionSet.findById(setId);
      expect(deletedSet).toBeNull();
    });

    it('rejects question creation when options are malformed or missing keys', async () => {
      const res = await request(app)
        .post('/api/v1/admin/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          prompt: 'Bad Question',
          options: [
            { id: 'A', text: 'Option 1' },
            { id: 'A', text: 'Duplicate A' } // Missing B, C, D
          ],
          correctOptionId: 'A'
        });

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('INVALID_INPUT');
    });
  });

  // ============================================
  // 4. Repeatable Seed Script
  // ============================================
  describe('Deterministic & Idempotent Seed Execution', () => {
    it('executes runSeed() multiple times without duplicate participants or question sets', async () => {
      await clearDatabase();

      // First run
      const seed1 = await runSeed({ silent: true });
      expect(seed1.participants.length).toBe(6);
      expect(seed1.primaryQVs.length).toBe(5);
      expect(seed1.reserveQVs.length).toBe(2);

      const countP1 = await Participant.countDocuments();
      const countQ1 = await QuestionVersion.countDocuments();
      const countSets1 = await QuestionSet.countDocuments();

      expect(countP1).toBe(6);
      expect(countQ1).toBe(7);
      expect(countSets1).toBe(1);

      // Second run (Idempotency test)
      const seed2 = await runSeed({ silent: true });
      expect(seed2.participants.length).toBe(6);

      const countP2 = await Participant.countDocuments();
      const countQ2 = await QuestionVersion.countDocuments();
      const countSets2 = await QuestionSet.countDocuments();

      expect(countP2).toBe(countP1);
      expect(countQ2).toBe(countQ1);
      expect(countSets2).toBe(countSets1);
    });
  });
});
