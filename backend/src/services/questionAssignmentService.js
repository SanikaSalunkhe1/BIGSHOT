import mongoose from 'mongoose';
import { QuestionVersion, QuestionSet, GroupQuestionHistory, GameSession, RoundAttempt } from '../models/index.js';
import { AppError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';

export class QuestionAssignmentService {
  /**
   * Generates a deterministic group key.
   */
  static getGroupKey({ groupId, sessionId, participantIds }) {
    if (groupId) return String(groupId);
    if (participantIds && participantIds.length > 0) {
      return participantIds.map(String).sort().join(':');
    }
    if (sessionId) return String(sessionId);
    return 'default-group';
  }

  /**
   * Assigns and persists one question to an entire group of 6 players for a given round.
   * Ensures:
   * 1. All 6 players in the group receive the SAME question.
   * 2. Non-repetition per group until question pool is exhausted.
   * 3. Shuffling and diversity across different groups in the same round.
   * 4. Idempotency on reconnect/refresh/concurrent access.
   */
  static async assignQuestionForGroup({
    groupId,
    sessionId,
    participantIds = [],
    roundNumber = 1,
    eventId = null,
    questionSetVersionId = null,
    mongoSession = null
  }) {
    const groupKey = this.getGroupKey({ groupId, sessionId, participantIds });

    // 1. Fetch or create GroupQuestionHistory
    let history = await GroupQuestionHistory.findOne({ groupId: groupKey }).session(mongoSession);
    if (!history) {
      history = new GroupQuestionHistory({
        groupId: groupKey,
        sessionId: sessionId ? new mongoose.Types.ObjectId(sessionId) : null,
        participantIds: participantIds.map(id => new mongoose.Types.ObjectId(id)),
        usedQuestionVersionIds: [],
        usedQuestionIds: [],
        cycleNumber: 1,
        roundAssignments: []
      });
    }

    // 2. Check if a question is ALREADY assigned to this group for this round (Idempotency)
    const existingAssignment = history.roundAssignments.find(r => r.roundNumber === roundNumber);
    if (existingAssignment) {
      return {
        questionVersionId: String(existingAssignment.questionVersionId),
        questionId: existingAssignment.questionId,
        version: 1,
        questionType: existingAssignment.questionType,
        difficulty: existingAssignment.difficulty,
        topic: existingAssignment.topic,
        prompt: existingAssignment.prompt,
        options: existingAssignment.options.map(o => ({ id: o.id, text: o.text })),
        correctOptionId: existingAssignment.correctOptionId,
        explanation: existingAssignment.explanation
      };
    }

    // 3. Check if session has a frozen questionSnapshot with primaryQuestions
    let chosen = null;
    let session = null;
    if (sessionId) {
      session = await GameSession.findById(sessionId).session(mongoSession);
    }

    if (session?.questionSnapshot?.primaryQuestions?.[roundNumber - 1]) {
      const pQ = session.questionSnapshot.primaryQuestions[roundNumber - 1];
      chosen = {
        _id: pQ.questionVersionId,
        questionId: pQ.questionId,
        version: pQ.version || 1,
        questionType: pQ.questionType,
        difficulty: pQ.difficulty,
        topic: pQ.topic,
        prompt: pQ.prompt,
        options: pQ.options,
        correctOptionId: pQ.correctOptionId,
        explanation: pQ.explanation
      };
    } else {
      // 4. Fetch pool of available published questions from MongoDB dynamically
      let publishedQuestions = await QuestionVersion.find({ status: 'PUBLISHED' }).session(mongoSession);

      // Fallback to all questions if none explicitly marked published
      if (!publishedQuestions || publishedQuestions.length === 0) {
        publishedQuestions = await QuestionVersion.find({}).session(mongoSession);
      }

      if (!publishedQuestions || publishedQuestions.length === 0) {
        throw AppError.notFound('No questions available in question pool');
      }

      // 5. Exclude questions already used by this group in the current cycle
      const usedVersionIds = new Set(history.usedQuestionVersionIds.map(String));
      const usedQIds = new Set(history.usedQuestionIds || []);

      let candidates = publishedQuestions.filter(q =>
        !usedVersionIds.has(String(q._id)) && !usedQIds.has(q.questionId)
      );

      // 6. If pool is exhausted for this group, reset the cycle and reshuffle
      if (candidates.length === 0) {
        history.cycleNumber += 1;
        history.usedQuestionVersionIds = [];
        history.usedQuestionIds = [];
        candidates = [...publishedQuestions];
      }

      // 7. Cross-group diversity: avoid questions currently assigned to other groups in this round if candidates > 1
      if (candidates.length > 1) {
        const otherGroupAssignments = await GroupQuestionHistory.find({
          groupId: { $ne: groupKey },
          'roundAssignments.roundNumber': roundNumber
        }).session(mongoSession);

        const otherAssignedIds = new Set();
        for (const other of otherGroupAssignments) {
          const match = other.roundAssignments.find(r => r.roundNumber === roundNumber);
          if (match) {
            otherAssignedIds.add(String(match.questionVersionId));
            otherAssignedIds.add(match.questionId);
          }
        }

        const disjointCandidates = candidates.filter(q =>
          !otherAssignedIds.has(String(q._id)) && !otherAssignedIds.has(q.questionId)
        );

        if (disjointCandidates.length > 0) {
          candidates = disjointCandidates;
        }
      }

      // 8. Randomly shuffle and select one question
      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      chosen = shuffled[Math.floor(Math.random() * shuffled.length)];
    }

    // 8. Record assignment in GroupQuestionHistory
    const assignedRecord = {
      roundNumber,
      questionVersionId: chosen._id,
      questionId: chosen.questionId,
      questionType: chosen.questionType,
      difficulty: chosen.difficulty,
      topic: chosen.topic,
      prompt: chosen.prompt,
      options: chosen.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: chosen.correctOptionId,
      explanation: chosen.explanation,
      assignedAt: new Date()
    };

    history.roundAssignments.push(assignedRecord);
    history.usedQuestionVersionIds.push(chosen._id);
    history.usedQuestionIds.push(chosen.questionId);

    if (sessionId) history.sessionId = new mongoose.Types.ObjectId(sessionId);
    if (participantIds && participantIds.length > 0) {
      history.participantIds = participantIds.map(id => new mongoose.Types.ObjectId(id));
    }

    await history.save({ session: mongoSession });

    logger.info('Assigned question for group round', {
      groupKey,
      roundNumber,
      questionId: chosen.questionId,
      cycle: history.cycleNumber
    });

    return {
      questionVersionId: String(chosen._id),
      questionId: chosen.questionId,
      version: chosen.version || 1,
      questionType: chosen.questionType,
      difficulty: chosen.difficulty,
      topic: chosen.topic,
      prompt: chosen.prompt,
      options: chosen.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: chosen.correctOptionId,
      explanation: chosen.explanation
    };
  }

  /**
   * Retrieves the current persisted question for a group and round.
   */
  static async getGroupAssignedQuestion({ groupId, sessionId, participantIds, roundNumber }) {
    const groupKey = this.getGroupKey({ groupId, sessionId, participantIds });
    const history = await GroupQuestionHistory.findOne({ groupId: groupKey });
    if (!history) return null;

    const assignment = history.roundAssignments.find(r => r.roundNumber === roundNumber);
    if (!assignment) return null;

    return {
      questionVersionId: String(assignment.questionVersionId),
      questionId: assignment.questionId,
      questionType: assignment.questionType,
      difficulty: assignment.difficulty,
      topic: assignment.topic,
      prompt: assignment.prompt,
      options: assignment.options,
      correctOptionId: assignment.correctOptionId,
      explanation: assignment.explanation,
      assignedAt: assignment.assignedAt
    };
  }
}
