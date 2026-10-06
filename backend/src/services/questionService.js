import { QuestionVersion, QuestionSet, Event } from '../models/index.js';
import { QUESTION_SET_STATUS, GAME_RULES } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';
import { generateSecureToken } from '../utils/crypto.js';

export class QuestionService {
  /**
   * Creates or versions a question.
   */
  static async createQuestion({ questionId = null, questionType = 'MCQ', difficulty = 'MEDIUM', topic = '', prompt, options, correctOptionId, explanation = null, authorId = null }) {
    const qId = questionId || `q-${generateSecureToken(8)}`;

    // Find latest version if questionId provided
    const latest = await QuestionVersion.findOne({ questionId: qId }).sort({ version: -1 });
    const version = latest ? latest.version + 1 : 1;

    const qv = await QuestionVersion.create({
      questionId: qId,
      version,
      questionType,
      difficulty,
      topic: topic.trim(),
      prompt: prompt.trim(),
      options: options.map(o => ({ id: o.id.toUpperCase(), text: o.text.trim() })),
      correctOptionId: correctOptionId.toUpperCase(),
      explanation: explanation ? explanation.trim() : null,
      authorId
    });

    return qv;
  }

  /**
   * Lists questions with optional filtering and pagination.
   */
  static async listQuestions({ status, limit = 50, cursor = null } = {}) {
    const filter = {};
    if (status) filter.status = status;
    if (cursor) filter._id = { $gt: cursor };

    return await QuestionVersion.find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 50, 100));
  }

  /**
   * Retrieves single question version by ID.
   */
  static async getQuestionById(id) {
    const q = await QuestionVersion.findById(id);
    if (!q) {
      throw AppError.notFound('Question not found');
    }
    return q;
  }

  /**
   * Updates a draft question or creates a new version if already published.
   */
  static async updateQuestion(id, { prompt, options, correctOptionId, explanation, status, questionType, difficulty, topic }) {
    const q = await QuestionVersion.findById(id);
    if (!q) {
      throw AppError.notFound('Question not found');
    }

    if (questionType) q.questionType = questionType;
    if (difficulty) q.difficulty = difficulty;
    if (topic !== undefined) q.topic = topic.trim();
    if (prompt) q.prompt = prompt.trim();
    if (options) q.options = options.map(o => ({ id: o.id.toUpperCase(), text: o.text.trim() }));
    if (correctOptionId) q.correctOptionId = correctOptionId.toUpperCase();
    if (explanation !== undefined) q.explanation = explanation ? explanation.trim() : null;
    if (status) q.status = status;

    await q.save();
    return q;
  }

  /**
   * Deletes a question or archives it if referenced.
   */
  static async deleteQuestion(id) {
    const q = await QuestionVersion.findById(id);
    if (!q) {
      throw AppError.notFound('Question not found');
    }

    // Check if in any active question set
    const inSet = await QuestionSet.findOne({
      $or: [{ fiveQuestionVersionIds: id }, { reserveQuestionVersionIds: id }]
    });

    if (inSet) {
      // Soft-archive if part of a set
      q.status = 'ARCHIVED';
      await q.save();
      return { deleted: false, archived: true, id };
    }

    await QuestionVersion.findByIdAndDelete(id);
    return { deleted: true, id };
  }

  /**
   * Lists question sets for an event.
   */
  static async listQuestionSets({ eventId, limit = 50 } = {}) {
    const filter = {};
    if (eventId) filter.eventId = eventId;

    return await QuestionSet.find(filter)
      .populate('fiveQuestionVersionIds')
      .populate('reserveQuestionVersionIds')
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 50, 100));
  }

  /**
   * Retrieves a single question set by ID.
   */
  static async getQuestionSetById(id) {
    const set = await QuestionSet.findById(id)
      .populate('fiveQuestionVersionIds')
      .populate('reserveQuestionVersionIds');

    if (!set) {
      throw AppError.notFound('Question set not found');
    }
    return set;
  }

  /**
   * Updates question set title or questions.
   */
  static async updateQuestionSet(id, { title, fiveQuestionVersionIds, reserveQuestionVersionIds, difficultyLabel, status }) {
    const set = await QuestionSet.findById(id);
    if (!set) {
      throw AppError.notFound('Question set not found');
    }

    if (title) set.title = title.trim();
    if (difficultyLabel) set.difficultyLabel = difficultyLabel.trim();
    if (status) set.status = status;

    if (fiveQuestionVersionIds) {
      if (fiveQuestionVersionIds.length !== GAME_RULES.TOTAL_ROUNDS) {
        throw AppError.invalidInput(`Must specify exactly ${GAME_RULES.TOTAL_ROUNDS} primary questions`);
      }
      set.fiveQuestionVersionIds = fiveQuestionVersionIds;
    }

    if (reserveQuestionVersionIds) {
      if (reserveQuestionVersionIds.length < 1) {
        throw AppError.invalidInput('Must specify at least 1 reserve question');
      }
      set.reserveQuestionVersionIds = reserveQuestionVersionIds;
    }

    await set.save();
    return set;
  }

  /**
   * Deletes a question set.
   */
  static async deleteQuestionSet(id) {
    const set = await QuestionSet.findById(id);
    if (!set) {
      throw AppError.notFound('Question set not found');
    }

    await QuestionSet.findByIdAndDelete(id);
    return { deleted: true, id };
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
      questionType: q.questionType,
      difficulty: q.difficulty,
      topic: q.topic,
      prompt: q.prompt,
      options: q.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: q.correctOptionId,
      explanation: q.explanation
    }));

    const reserveQuestions = set.reserveQuestionVersionIds.map(q => ({
      questionVersionId: String(q._id),
      questionId: q.questionId,
      version: q.version,
      questionType: q.questionType,
      difficulty: q.difficulty,
      topic: q.topic,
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

  /**
   * Fetches a random frozen snapshot of questions from the database.
   */
  static async getRandomFrozenQuestionSnapshot() {
    const requiredCount = GAME_RULES.TOTAL_ROUNDS + 2;
    // Use MongoDB aggregation to sample efficiently without loading the entire collection into memory
    const allQuestions = await QuestionVersion.aggregate([
      { $match: { status: 'PUBLISHED' } },
      { $sample: { size: requiredCount } }
    ]);
    
    if (allQuestions.length < requiredCount) {
      throw AppError.invalidInput(`Not enough published questions in the database. Need at least ${requiredCount}.`);
    }

    const primaryQuestionsData = allQuestions.slice(0, GAME_RULES.TOTAL_ROUNDS);
    const reserveQuestionsData = allQuestions.slice(GAME_RULES.TOTAL_ROUNDS, requiredCount);

    const primaryQuestions = primaryQuestionsData.map((q, idx) => ({
      logicalRoundNumber: idx + 1,
      questionVersionId: String(q._id),
      questionId: q.questionId,
      version: q.version,
      questionType: q.questionType,
      difficulty: q.difficulty,
      topic: q.topic,
      prompt: q.prompt,
      options: q.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: q.correctOptionId,
      explanation: q.explanation
    }));

    const reserveQuestions = reserveQuestionsData.map(q => ({
      questionVersionId: String(q._id),
      questionId: q.questionId,
      version: q.version,
      questionType: q.questionType,
      difficulty: q.difficulty,
      topic: q.topic,
      prompt: q.prompt,
      options: q.options.map(o => ({ id: o.id, text: o.text })),
      correctOptionId: q.correctOptionId,
      explanation: q.explanation
    }));

    return {
      questionSetId: 'RANDOM-SET-' + generateSecureToken(4),
      title: 'Randomized Auto Set',
      primaryQuestions,
      reserveQuestions,
      usedReserveIds: []
    };
  }
}
