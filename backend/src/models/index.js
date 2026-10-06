import mongoose from 'mongoose';
import { PHASES, SCORING_VALIDITY, ACTOR_TYPES, ROUND_ATTEMPT_STATUS, QUESTION_SET_STATUS } from '../config/constants.js';

const { Schema } = mongoose;

// 1. Event
const eventSchema = new Schema({
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  title: { type: String, required: true, trim: true },
  themeLabel: { type: String, default: 'Digital Apocalypse' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  rulesVersion: { type: String, default: '1.0.0' },
  rulesSnapshot: { type: Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['DRAFT', 'ACTIVE', 'FINALIZED'], default: 'ACTIVE' },
  leaderboardVersion: { type: Number, default: 1 },
  approvedMetadata: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true });

// 2. Organizer
const organizerSchema = new Schema({
  emailNormalized: { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: [ACTOR_TYPES.HOST, ACTOR_TYPES.ADMIN], default: ACTOR_TYPES.HOST },
  eventIds: [{ type: Schema.Types.ObjectId, ref: 'Event' }],
  enabled: { type: Boolean, default: true },
  credentialVersion: { type: Number, default: 1 }
}, { timestamps: true });

// 3. AuthSession
const authSessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true, index: true },
  actorType: { type: String, enum: [ACTOR_TYPES.PLAYER, ACTOR_TYPES.HOST, ACTOR_TYPES.ADMIN], required: true },
  actorId: { type: Schema.Types.Mixed, required: true },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  gameSessionId: { type: Schema.Types.ObjectId, ref: 'GameSession' },
  participantId: { type: Schema.Types.ObjectId, ref: 'Participant' },
  generation: { type: Number, default: 1 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  revokedAt: { type: Date, default: null }
}, { timestamps: true });

// 4. Participant
const participantSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  participantCode: { type: String, required: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  displayName: { type: String, required: true, trim: true },
  college: { type: String, trim: true },
  privateContact: { type: String, trim: true },
  activeSessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', default: null },
  completedScoredSessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', default: null }
}, { timestamps: true });

participantSchema.index({ eventId: 1, participantCode: 1 }, { unique: true });
participantSchema.index({ eventId: 1, activeSessionId: 1 });

// 5. QuestionVersion
const questionVersionSchema = new Schema({
  questionId: { type: String, required: true, index: true },
  version: { type: Number, required: true, default: 1 },
  questionType: { type: String, enum: ['MCQ', 'TRUE_FALSE', 'SCENARIO'], default: 'MCQ' },
  difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'MEDIUM' },
  topic: { type: String, trim: true },
  prompt: { type: String, required: true, trim: true },
  options: [{
    id: { type: String, required: true, enum: ['A', 'B', 'C', 'D'] },
    text: { type: String, required: true, trim: true }
  }],
  correctOptionId: { type: String, required: true, enum: ['A', 'B', 'C', 'D'] },
  explanation: { type: String, trim: true },
  authorId: { type: Schema.Types.ObjectId, ref: 'Organizer' },
  status: { type: String, enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'], default: 'PUBLISHED' }
}, { timestamps: true });

questionVersionSchema.index({ questionId: 1, version: 1 }, { unique: true });

// 6. QuestionSet
const questionSetSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  title: { type: String, required: true, trim: true },
  version: { type: Number, default: 1 },
  status: { type: String, enum: [QUESTION_SET_STATUS.DRAFT, QUESTION_SET_STATUS.PUBLISHED, QUESTION_SET_STATUS.ARCHIVED], default: QUESTION_SET_STATUS.PUBLISHED },
  fiveQuestionVersionIds: [{ type: Schema.Types.ObjectId, ref: 'QuestionVersion' }],
  reserveQuestionVersionIds: [{ type: Schema.Types.ObjectId, ref: 'QuestionVersion' }],
  difficultyLabel: { type: String, default: 'Standard' }
}, { timestamps: true });

// 7. GameSession
const seatSchema = new Schema({
  participantId: { type: Schema.Types.ObjectId, ref: 'Participant', required: true },
  participantCode: { type: String, required: true },
  displayNameSnapshot: { type: String, required: true },
  startingLives: { type: Number, default: 5 },
  currentLives: { type: Number, default: 5 },
  ready: { type: Boolean, default: false },
  credentialGeneration: { type: Number, default: 1 }
}, { _id: false });

const pauseIntervalSchema = new Schema({
  pausedAt: { type: Date, required: true },
  resumedAt: { type: Date, default: null }
}, { _id: false });

const gameSessionSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  publicCode: { type: String, required: true, unique: true, index: true, uppercase: true },
  phase: { type: String, enum: Object.values(PHASES), default: PHASES.WAITING, index: true },
  paused: { type: Boolean, default: false, index: true },
  stateVersion: { type: Number, default: 1 },
  currentRoundNumber: { type: Number, default: 0 },
  currentRoundAttemptId: { type: Schema.Types.ObjectId, ref: 'RoundAttempt', default: null },
  bigShotParticipantId: { type: Schema.Types.ObjectId, ref: 'Participant', required: true },
  ruleSnapshot: { type: Schema.Types.Mixed, required: true },
  questionSnapshot: { type: Schema.Types.Mixed, required: true }, // Frozen 5 main + reserves
  seats: [seatSchema],
  openedAt: { type: Date, default: null },
  deadlineAt: { type: Date, default: null },
  pauseIntervals: [pauseIntervalSchema],
  submittedCount: { type: Number, default: 0 },
  startedAt: { type: Date, default: null },
  endedAt: { type: Date, default: null },
  supersedesSessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', default: null },
  scoringValidity: { type: String, enum: Object.values(SCORING_VALIDITY), default: SCORING_VALIDITY.VALID }
}, { timestamps: true });

gameSessionSchema.index({ phase: 1, paused: 1, deadlineAt: 1 });
gameSessionSchema.index({ eventId: 1, createdAt: -1 });

// 8. RoundAttempt
const roundAttemptSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', required: true, index: true },
  logicalRoundNumber: { type: Number, required: true },
  attemptNumber: { type: Number, required: true, default: 1 },
  questionSnapshot: { type: Schema.Types.Mixed, required: true }, // { prompt, options, correctOptionId, explanation }
  openedAt: { type: Date, required: true },
  closedAt: { type: Date, default: null },
  status: { type: String, enum: Object.values(ROUND_ATTEMPT_STATUS), default: ROUND_ATTEMPT_STATUS.ACTIVE },
  supersededBy: { type: Schema.Types.ObjectId, ref: 'RoundAttempt', default: null },
  voidReason: { type: String, default: null }
}, { timestamps: true });

roundAttemptSchema.index({ sessionId: 1, logicalRoundNumber: 1, attemptNumber: 1 }, { unique: true });

// 9. Response
const responseSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', required: true, index: true },
  roundAttemptId: { type: Schema.Types.ObjectId, ref: 'RoundAttempt', required: true, index: true },
  participantId: { type: Schema.Types.ObjectId, ref: 'Participant', required: true, index: true },
  selectedOptionId: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
  isCorrect: { type: Boolean, required: true },
  responseTimeMs: { type: Number, required: true },
  receivedAt: { type: Date, default: null },
  timedOut: { type: Boolean, default: false },
  commandId: { type: String, required: true }
}, { timestamps: true });

responseSchema.index({ sessionId: 1, roundAttemptId: 1, participantId: 1 }, { unique: true });

// 10. Guess
const guessSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', required: true, index: true },
  roundAttemptId: { type: Schema.Types.ObjectId, ref: 'RoundAttempt', required: true, index: true },
  bigShotParticipantId: { type: Schema.Types.ObjectId, ref: 'Participant', required: true },
  targetParticipantId: { type: Schema.Types.ObjectId, ref: 'Participant', default: null },
  outcome: { type: String, required: true },
  lifeDeltas: { type: Schema.Types.Mixed, default: {} },
  actorId: { type: Schema.Types.Mixed, required: true },
  proxyReason: { type: String, default: null },
  settledAt: { type: Date, default: Date.now }
}, { timestamps: true });

guessSchema.index({ sessionId: 1, roundAttemptId: 1 }, { unique: true });

// 11. Result
const resultSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', required: true, index: true },
  participantId: { type: Schema.Types.ObjectId, ref: 'Participant', required: true, index: true },
  finalLives: { type: Number, required: true },
  correctCount: { type: Number, required: true },
  totalTimeMs: { type: Number, required: true },
  valid: { type: Boolean, default: true, index: true },
  rulesVersion: { type: String, default: '1.0.0' },
  completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

resultSchema.index({ sessionId: 1, participantId: 1 }, { unique: true });
resultSchema.index(
  { eventId: 1, participantId: 1 },
  { unique: true, partialFilterExpression: { valid: true } }
);
resultSchema.index({ eventId: 1, valid: 1, finalLives: -1, correctCount: -1, totalTimeMs: 1 });

// 12. CommandReceipt
const commandReceiptSchema = new Schema({
  actorId: { type: String, required: true, index: true },
  commandId: { type: String, required: true, index: true },
  action: { type: String, required: true },
  requestHash: { type: String, required: true },
  result: { type: Schema.Types.Mixed, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

commandReceiptSchema.index({ actorId: 1, commandId: 1 }, { unique: true });

// 13. Outbox
const outboxSchema = new Schema({
  aggregateId: { type: String, required: true, index: true },
  stateVersion: { type: Number, required: true },
  eventType: { type: String, required: true },
  payload: { type: Schema.Types.Mixed, required: true },
  publishedAt: { type: Date, default: null, index: true },
  attempts: { type: Number, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

outboxSchema.index({ aggregateId: 1, stateVersion: 1, eventType: 1 }, { unique: true });

// 14. AuditEvent
const auditEventSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', default: null, index: true },
  actorId: { type: String, required: true },
  action: { type: String, required: true },
  reason: { type: String, default: null },
  beforeVersion: { type: Number, default: null },
  afterVersion: { type: Number, default: null },
  commandId: { type: String, default: null },
  timestamp: { type: Date, default: Date.now },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: false });

auditEventSchema.index({ eventId: 1, timestamp: -1 });

// 15. SeatClaim
const seatClaimSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', required: true, index: true },
  participantId: { type: Schema.Types.ObjectId, ref: 'Participant', required: true, index: true },
  claimSecretHash: { type: String, required: true },
  generation: { type: Number, default: 1 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  consumedAt: { type: Date, default: null }
}, { timestamps: true });

seatClaimSchema.index({ sessionId: 1, participantId: 1, generation: 1 }, { unique: true });

// 16. AwardResolution
const awardResolutionSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  participantIds: [{ type: Schema.Types.ObjectId, ref: 'Participant' }],
  decision: { type: String, required: true },
  reason: { type: String, required: true },
  decidedBy: { type: Schema.Types.ObjectId, ref: 'Organizer', required: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: false });

// 17. GroupQuestionHistory
const groupQuestionHistorySchema = new Schema({
  groupId: { type: String, required: true, index: true },
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', index: true },
  participantIds: [{ type: Schema.Types.ObjectId, ref: 'Participant' }],
  usedQuestionVersionIds: [{ type: Schema.Types.ObjectId, ref: 'QuestionVersion' }],
  usedQuestionIds: [{ type: String }],
  cycleNumber: { type: Number, default: 1 },
  roundAssignments: [{
    roundNumber: { type: Number, required: true },
    questionVersionId: { type: Schema.Types.ObjectId, ref: 'QuestionVersion', required: true },
    questionId: { type: String, required: true },
    questionType: { type: String },
    difficulty: { type: String },
    topic: { type: String },
    prompt: { type: String },
    options: [{ id: String, text: String }],
    correctOptionId: String,
    explanation: String,
    assignedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

groupQuestionHistorySchema.index({ groupId: 1, cycleNumber: 1 });

export const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);
export const Organizer = mongoose.models.Organizer || mongoose.model('Organizer', organizerSchema);
export const AuthSession = mongoose.models.AuthSession || mongoose.model('AuthSession', authSessionSchema);
export const Participant = mongoose.models.Participant || mongoose.model('Participant', participantSchema);
export const QuestionVersion = mongoose.models.QuestionVersion || mongoose.model('QuestionVersion', questionVersionSchema);
export const QuestionSet = mongoose.models.QuestionSet || mongoose.model('QuestionSet', questionSetSchema);
export const GameSession = mongoose.models.GameSession || mongoose.model('GameSession', gameSessionSchema);
export const RoundAttempt = mongoose.models.RoundAttempt || mongoose.model('RoundAttempt', roundAttemptSchema);
export const Response = mongoose.models.Response || mongoose.model('Response', responseSchema);
export const Guess = mongoose.models.Guess || mongoose.model('Guess', guessSchema);
export const Result = mongoose.models.Result || mongoose.model('Result', resultSchema);
export const CommandReceipt = mongoose.models.CommandReceipt || mongoose.model('CommandReceipt', commandReceiptSchema);
export const Outbox = mongoose.models.Outbox || mongoose.model('Outbox', outboxSchema);
export const AuditEvent = mongoose.models.AuditEvent || mongoose.model('AuditEvent', auditEventSchema);
export const SeatClaim = mongoose.models.SeatClaim || mongoose.model('SeatClaim', seatClaimSchema);
export const AwardResolution = mongoose.models.AwardResolution || mongoose.model('AwardResolution', awardResolutionSchema);
export const GroupQuestionHistory = mongoose.models.GroupQuestionHistory || mongoose.model('GroupQuestionHistory', groupQuestionHistorySchema);
