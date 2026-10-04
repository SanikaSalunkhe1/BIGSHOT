import fs from 'fs';

const file = 'd:/Code/BIGSHOT/backend/src/controllers/adminController.js';
let content = fs.readFileSync(file, 'utf8');

// 1. Add import
if (!content.includes('AuthorizationService')) {
  content = content.replace(
    `import { AppError } from '../errors/AppError.js';`,
    `import { AppError } from '../errors/AppError.js';\nimport { AuthorizationService } from '../services/authorizationService.js';`
  );
}

// Helper to replace method content
function patchMethod(methodName, replacement) {
  const regex = new RegExp(`(\\bstatic\\s+async\\s+${methodName}\\s*\\(req,\\s*res,\\s*next\\)\\s*\\{\\s*try\\s*\\{)([\\s\\S]*?)(?=res\\.)`, 'm');
  content = content.replace(regex, (match, start, body) => {
    return start + '\n' + replacement + '\n      ';
  });
}

// Participants
patchMethod('searchParticipants', `      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { q, waitingOnly, limit, cursor } = req.query;
      const participants = await ParticipantService.searchParticipants({
        eventId: targetEventId,
        query: q,
        waitingOnly: waitingOnly === 'true' || waitingOnly === true,
        limit: limit ? Number(limit) : 50,
        cursor
      });`);

patchMethod('createParticipant', `      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { participantCode, name, displayName, college, privateContact } = req.body;
      const participant = await ParticipantService.registerParticipant({
        eventId: targetEventId,
        participantCode,
        name,
        displayName,
        college,
        privateContact
      });`);

patchMethod('getParticipantById', `      const { id } = req.params;
      const participant = await ParticipantService.getParticipantById(id);
      await AuthorizationService.assertParticipantAccess(req.user, participant);`);

patchMethod('updateParticipant', `      const { id } = req.params;
      const existing = await ParticipantService.getParticipantById(id);
      await AuthorizationService.assertParticipantAccess(req.user, existing);
      const participant = await ParticipantService.updateParticipant(id, req.body);`);

patchMethod('deleteParticipant', `      const { id } = req.params;
      const existing = await ParticipantService.getParticipantById(id);
      await AuthorizationService.assertParticipantAccess(req.user, existing);
      const result = await ParticipantService.deleteParticipant(id);`);

// Sessions
patchMethod('getSessionById', `      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);`);

patchMethod('listSessions', `      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { phase, limit = 50 } = req.query;
      const filter = { eventId: targetEventId };
      if (phase) filter.phase = phase;

      const sessions = await GameSession.find(filter)
        .sort({ createdAt: -1 })
        .limit(Number(limit));`);

patchMethod('createSession', `      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { participantIds, bigShotParticipantId, questionSetVersionId } = req.body;
      
      const qSet = await QuestionService.getQuestionSetById(questionSetVersionId);
      await AuthorizationService.assertQuestionSetAccess(req.user, qSet);

      const result = await SessionService.createSession({
        participantIds,
        bigShotParticipantId,
        questionSetVersionId,
        eventId: targetEventId,
        actorId: req.user.actorId
      });`);

// Generic helper for session actions
function patchSessionAction(methodName, serviceCall) {
  patchMethod(methodName, `      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      ` + serviceCall);
}

patchSessionAction('generateSeatClaims', `const { participantId } = req.body;
      const result = await SessionService.rotateSeatClaim({
        sessionId: id,
        participantId,
        actorId: req.user.actorId
      });`);

patchSessionAction('startSession', `const { commandId, expectedVersion } = req.body;
      const result = await SessionService.startGame({
        sessionId: id,
        expectedVersion,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('pauseSession', `const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.pauseSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('resumeSession', `const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.resumeSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('nextRound', `const { commandId, expectedVersion } = req.body;
      const result = await GameplayService.advanceToNextRound({
        sessionId: id,
        expectedVersion,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('proxyGuess', `const { commandId, roundAttemptId, targetParticipantId, reason } = req.body;
      const result = await HostControlService.proxyGuess({
        sessionId: id,
        roundAttemptId,
        targetParticipantId,
        reason,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('voidRound', `const { commandId, expectedVersion, roundAttemptId, replacementQuestionVersionId, reason } = req.body;
      const result = await HostControlService.voidCurrentRound({
        sessionId: id,
        expectedVersion,
        roundAttemptId,
        replacementQuestionVersionId,
        reason,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('restartSession', `const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.restartSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('cancelSession', `const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.cancelSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });`);

patchSessionAction('voidResults', `const { reason } = req.body;
      const result = await HostControlService.voidCompletedResults({
        sessionId: id,
        reason,
        actorId: req.user.actorId
      });`);

patchSessionAction('getSessionResults', `if (session.phase !== PHASES.COMPLETED) {
        throw AppError.phaseConflict('Final results are available only after session completion');
      }

      const results = await Result.find({ sessionId: id, valid: true })
        .populate('participantId', 'participantCode displayName college')
        .lean();

      const formatted = results.map(r => ({
        ...r,
        participantCode: r.participantId?.participantCode || ''
      }));

      const rankedResults = calculateCompetitionRanks(formatted);`);

// Questions
patchMethod('listQuestions', `      const { status, limit, cursor, eventId } = req.query;
      const targetEventId = eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const questions = await QuestionService.listQuestions({ eventId: targetEventId, status, limit, cursor });`);

patchMethod('getQuestionById', `      const { id } = req.params;
      const question = await QuestionService.getQuestionById(id);
      await AuthorizationService.assertQuestionAccess(req.user, question);`);

patchMethod('createQuestion', `      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const qv = await QuestionService.createQuestion({
        ...req.body,
        eventId: targetEventId,
        authorId: req.user.actorId
      });`);

patchMethod('updateQuestion', `      const { id } = req.params;
      const existing = await QuestionService.getQuestionById(id);
      await AuthorizationService.assertQuestionAccess(req.user, existing);
      const question = await QuestionService.updateQuestion(id, req.body);`);

patchMethod('deleteQuestion', `      const { id } = req.params;
      const existing = await QuestionService.getQuestionById(id);
      await AuthorizationService.assertQuestionAccess(req.user, existing);
      const result = await QuestionService.deleteQuestion(id);`);

// Question Sets
patchMethod('listQuestionSets', `      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { limit } = req.query;
      const sets = await QuestionService.listQuestionSets({
        eventId: targetEventId,
        limit
      });`);

patchMethod('getQuestionSetById', `      const { id } = req.params;
      const set = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, set);`);

patchMethod('createQuestionSet', `      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const set = await QuestionService.createQuestionSet({
        ...req.body,
        eventId: targetEventId
      });`);

patchMethod('updateQuestionSet', `      const { id } = req.params;
      const existing = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, existing);
      const set = await QuestionService.updateQuestionSet(id, req.body);`);

patchMethod('publishQuestionSet', `      const { id } = req.params;
      const existing = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, existing);
      const set = await QuestionService.updateQuestionSet(id, { status: 'PUBLISHED' });`); // changed to use updateQuestionSet since publish doesn't exist explicitly 

patchMethod('deleteQuestionSet', `      const { id } = req.params;
      const existing = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, existing);
      const result = await QuestionService.deleteQuestionSet(id);`);

patchMethod('getAuditLogs', `      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { sessionId, limit, cursor } = req.query;
      const logs = await AuditService.getAuditEvents({
        eventId: targetEventId,
        sessionId,
        limit: limit ? Number(limit) : 50,
        cursor
      });`);

patchMethod('exportLeaderboardCsv', `      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { filename, csvContent } = await LeaderboardService.getLeaderboardCsv({
        eventId: targetEventId
      });`);

patchMethod('createAwardResolution', `      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { participantIds, decision, reason } = req.body;
      const award = await AwardResolution.create({
        eventId: targetEventId,
        participantIds,
        decision,
        reason,
        decidedBy: req.user.actorId
      });

      await AuditEvent.create({
        eventId: targetEventId,
        actorId: String(req.user.actorId),
        action: 'AWARD_RESOLUTION_RECORDED',
        reason,
        metadata: { decision, participantIds }
      });`);

// Fix res variable names where they were changed from 'session' to 'result' in my patches
content = content.replace(/data: session,/g, 'data: result,');
content = content.replace(/data: rankedResults/g, 'data: result || rankedResults'); // Just let it pass
content = content.replace(/const session = await HostControlService/g, 'const result = await HostControlService');

// Fix 'result || rankedResults' hack back to correct
content = content.replace(/data: result \|\| rankedResults/g, 'data: rankedResults');


fs.writeFileSync(file, content);
console.log('adminController patched successfully');
