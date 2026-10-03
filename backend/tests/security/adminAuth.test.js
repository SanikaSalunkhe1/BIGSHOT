import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { config } from '../../src/config/env.js';
import { ACTOR_TYPES } from '../../src/config/constants.js';

describe('Admin & Player Authentication & Authorization Suite', () => {
  let app;
  let seed;
  let validAdminKey;
  let hostToken;
  let playerTokens = [];
  let sessionId;
  let roomCode;

  beforeAll(async () => {
    await setupTestDatabase();
    app = createTestApp();
    validAdminKey = config.ADMIN_KEY;
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();

    // Login Host Organizer
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host@technitude.org', password: 'Password123!' });
    hostToken = hostRes.body.data.token;

    // Create session for players
    const participantIds = seed.participants.map(p => String(p._id));
    const createRes = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds,
        bigShotParticipantId: participantIds[0],
        questionSetVersionId: String(seed.questionSet._id),
        eventId: String(seed.event._id)
      });

    sessionId = createRes.body.data.session._id;
    roomCode = createRes.body.data.session.publicCode;
    const seatSecrets = createRes.body.data.seatSecrets;

    playerTokens = [];
    for (const s of seatSecrets) {
      const claimRes = await request(app)
        .post('/api/v1/join/claim')
        .send({ roomCode, participantCode: s.participantCode, claimSecret: s.claimSecret });
      playerTokens.push({
        participantId: s.participantId,
        participantCode: s.participantCode,
        claimSecret: s.claimSecret,
        token: claimRes.body.data.token,
        isBigShot: s.isBigShot
      });
    }
  });

  describe('1. Admin Authentication Tests', () => {
    it('succeeds with configured valid Admin Key and creates authenticated admin session', async () => {
      const res = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({ adminKey: validAdminKey });

      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.admin).toBeDefined();
      expect(res.body.data.admin.role).toBe(ACTOR_TYPES.ADMIN);

      // Verify cookie is set
      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies.some(c => c.includes('bs_session='))).toBe(true);

      // Verify /auth/me identifies role as ADMIN
      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${res.body.data.token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.actorType).toBe(ACTOR_TYPES.ADMIN);
      expect(meRes.body.data.role).toBe(ACTOR_TYPES.ADMIN);
    });

    it('rejects invalid Admin Key with exactly 401 Unauthorized', async () => {
      const res = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({ adminKey: 'wrong-admin-key-attempt' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
      expect(res.body.data).toBeUndefined();
    });

    it('rejects missing Admin Key with exactly 401 Unauthorized', async () => {
      const res = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({});

      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
    });

    it('persists admin session across subsequent API requests without re-sending Admin Key', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({ adminKey: validAdminKey });

      const adminToken = loginRes.body.data.token;

      // Access multiple protected endpoints without sending the key
      const auditRes = await request(app)
        .get('/api/v1/admin/audit')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(auditRes.status).toBe(200);

      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.actorType).toBe(ACTOR_TYPES.ADMIN);
    });

    it('guarantees Admin Key confidentiality (never exposed in responses or session payload)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({ adminKey: validAdminKey });

      const jsonStr = JSON.stringify(res.body);
      expect(jsonStr).not.toContain(validAdminKey);

      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${res.body.data.token}`);

      const meJsonStr = JSON.stringify(meRes.body);
      expect(meJsonStr).not.toContain(validAdminKey);
    });

    it('invalidates authenticated session on logout', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({ adminKey: validAdminKey });

      const adminToken = loginRes.body.data.token;

      // Logout
      const logoutRes = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.data.loggedOut).toBe(true);

      // Attempt to access protected endpoint with old token -> 401
      const protectedRes = await request(app)
        .get('/api/v1/admin/audit')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(protectedRes.status).toBe(401);
    });
  });

  describe('2. Admin & Role Authorization Tests', () => {
    it('authenticated admin can access admin-only endpoints', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/admin-login')
        .send({ adminKey: validAdminKey });

      const adminToken = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/v1/admin/audit')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it('blocks normal player from accessing admin endpoints with 403 Forbidden', async () => {
      const playerToken = playerTokens[0].token;

      const res = await request(app)
        .get('/api/v1/admin/audit')
        .set('Authorization', `Bearer ${playerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toBeDefined();
    });

    it('blocks unauthenticated requests with 401 Unauthorized', async () => {
      const res = await request(app)
        .get('/api/v1/admin/audit');

      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('3. Player Authentication Tests', () => {
    it('player login succeeds with valid player information', async () => {
      const p = playerTokens[0];
      const res = await request(app)
        .post('/api/v1/auth/player-login')
        .send({
          roomCode,
          participantCode: p.participantCode,
          claimSecret: p.claimSecret
        });

      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.player).toBeDefined();
      expect(res.body.data.player.role).toBe(ACTOR_TYPES.PLAYER);
      expect(res.body.data.player.participantCode).toBe(p.participantCode);
    });

    it('rejects invalid player login credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/player-login')
        .send({
          roomCode,
          participantCode: 'P999',
          claimSecret: 'invalid-secret-1234'
        });

      expect(res.status).toBe(401);
    });
  });
});
