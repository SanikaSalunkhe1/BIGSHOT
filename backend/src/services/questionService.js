import { QuestionVersion, QuestionSet, Event } from '../models/index.js';
import { QUESTION_SET_STATUS } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';
import { generateSecureToken } from '../utils/crypto.js';

export class QuestionService {
  /**
   * Creates or versions a question.
   */
  static async createQuestion({ questionId = null, prompt, options, correctOptionId, explanation = null, authorId = null }) {
    const qId = questionId || `q-${generateSecureToken(8)}`;

    // Find latest version if questionId provided
    const latest = await QuestionVersion.findOne({ questionId: qId }).sort({ version: -1 });
    const version = latest ? latest.version + 1 : 1;

    const qv = await QuestionVersion.create({
      questionId: qId,
      version,
      prompt: prompt.trim(),
      options: options.map(o => ({ id: o.id.toUpperCase(), text: o.text.trim() })),
      correctOptionId: correctOptionId.toUpperCase(),
      explanation: explanation ? explanation.trim() : null,
      authorId
    });

    return qv;
  }

  /**
   * Creates a question set.
   */
  static async createQuestionSet({ eventId, title, fiveQuestionVersionIds, reserveQuestionVersionIds, difficultyLabel }) {
    let event = null;
    if (eventId) {
      event = await Event.findById(eventId);
    } else {
      event = await Event.findOne({ status: 'ACTIVE' });
    }

    if (!event) {
      throw AppError.notFound('Active event not found');
    }

    // Verify questions exist
    const allIds = [...fiveQuestionVersionIds, ...reserveQuestionVersionIds];
    const found = await QuestionVersion.find({ _id: { $in: allIds } });
    if (found.length !== allIds.length) {
      throw AppError.invalidInput('One or more question version IDs were not found');
    }

    const set = await QuestionSet.create({
      eventId: event._id,
      title: title.trim(),
      fiveQuestionVersionIds,
      reserveQuestionVersionIds,
      difficultyLabel: difficultyLabel || 'Standard',
      status: QUESTION_SET_STATUS.PUBLISHED
    });

    return set;
  }

  /**
   * Fetches full frozen snapshot for a question set.
   */
  static async getFrozenQuestionSnapshot(questionSetId) {
    const set = await QuestionSet.findById(questionSetId)
      .populate('fiveQuestionVersionIds')
      .populate('reserveQuestionVersionIds');

    if (!set) {
      throw AppError.notFound('Question set not found');
    }

    const primaryQuestions = set.fiveQuestionVersionIds.map((q, idx) => ({
      logicalRoundNumber: idx + 1,
      questionVersionId: String(q._id),
      questionId: q.questionId,
      version: q.version,
      prompt: q.prompt,
      options: q.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: q.correctOptionId,
      explanation: q.explanation
    }));

    const reserveQuestions = set.reserveQuestionVersionIds.map(q => ({
      questionVersionId: String(q._id),
      questionId: q.questionId,
      version: q.version,
      prompt: q.prompt,
      options: q.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: q.correctOptionId,
      explanation: q.explanation
    }));

    return {
      questionSetId: String(set._id),
      title: set.title,
      primaryQuestions,
      reserveQuestions,
      usedReserveIds: []
    };
  }
}
