import { z } from 'zod';
import { PHASES, ACTOR_TYPES, QUESTION_SET_STATUS } from '../config/constants.js';

// Base helper schemas
export const uuidSchema = z.string().uuid({ message: 'Must be a valid UUID' });

export const participantCodeSchema = z.string()
  .min(3, 'Code must be at least 3 characters')
  .max(20, 'Code cannot exceed 20 characters')
  .regex(/^[A-Z0-9-]+$/i, 'Code must contain only alphanumeric characters and hyphens')
  .transform(val => val.trim().toUpperCase());

export const displayNameSchema = z.string()
  .min(1, 'Display name cannot be empty')
  .max(80, 'Display name cannot exceed 80 characters')
  .transform(val => val.trim());

export const roomCodeSchema = z.string()
  .min(4, 'Room code too short')
  .max(10, 'Room code too long')
  .regex(/^[A-Z0-9]+$/i, 'Room code must be alphanumeric')
  .transform(val => val.trim().toUpperCase());

export const claimSecretSchema = z.string()
  .min(8, 'Claim secret must be at least 8 characters')
  .max(128, 'Claim secret too long')
  .transform(val => val.trim());

export const optionIdSchema = z.enum(['A', 'B', 'C', 'D'], {
  errorMap: () => ({ message: 'Option must be one of A, B, C, or D' })
});

// Participant registration
export const registerParticipantSchema = z.object({
  participantCode: participantCodeSchema.optional(),
  name: z.string().min(1).max(80).transform(val => val.trim()),
  displayName: displayNameSchema.optional(),
  college: z.string().max(120).optional().transform(val => val ? val.trim() : undefined),
  privateContact: z.string().max(120).optional().transform(val => val ? val.trim() : undefined),
  eventId: z.string().optional()
});

// Participant update
export const updateParticipantSchema = z.object({
  name: z.string().min(1).max(80).optional().transform(val => val ? val.trim() : undefined),
  displayName: displayNameSchema.optional(),
  college: z.string().max(120).optional().transform(val => val ? val.trim() : undefined),
  expectedVersion: z.number().int().nonnegative().optional()
});

// Seat Claim (Join)
export const claimSeatSchema = z.object({
  roomCode: roomCodeSchema,
  participantCode: participantCodeSchema,
  claimSecret: z.string().optional()
});

// Ready toggle
export const readyToggleSchema = z.object({
  ready: z.boolean()
});

// Answer Submission
export const submitAnswerSchema = z.object({
  commandId: uuidSchema,
  roundAttemptId: z.string().min(1, 'roundAttemptId is required'),
  optionId: optionIdSchema
});

// Guess Submission (Big Shot)
export const submitGuessSchema = z.object({
  commandId: uuidSchema,
  roundAttemptId: z.string().min(1, 'roundAttemptId is required'),
  targetParticipantId: z.string().min(1, 'targetParticipantId is required')
});

// Host Proxy Guess
export const proxyGuessSchema = z.object({
  commandId: uuidSchema,
  roundAttemptId: z.string().min(1, 'roundAttemptId is required'),
  targetParticipantId: z.string().min(1, 'targetParticipantId is required'),
  reason: z.string().min(3, 'A reason is required for host proxy guess').max(300)
});

// Host session controls
export const startSessionSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative()
});

export const pauseSessionSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative(),
  reason: z.string().min(3, 'Pause reason required').max(300)
});

export const resumeSessionSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative(),
  reason: z.string().min(3, 'Resume reason required').max(300)
});

export const nextRoundSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative()
});

export const voidRoundSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative(),
  roundAttemptId: z.string().min(1),
  replacementQuestionVersionId: z.string().min(1).optional(),
  reason: z.string().min(3, 'Void reason required').max(300)
});

export const restartSessionSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative(),
  reason: z.string().min(3, 'Restart reason required').max(300)
});

export const cancelSessionSchema = z.object({
  commandId: uuidSchema,
  expectedVersion: z.number().int().nonnegative(),
  reason: z.string().min(3, 'Cancel reason required').max(300),
  confirm: z.boolean().refine(val => val === true, { message: 'Explicit confirmation required' })
});

export const voidResultsSchema = z.object({
  reason: z.string().min(3, 'Void reason required').max(300)
});

// Question creation / editing
export const questionOptionSchema = z.object({
  id: optionIdSchema,
  text: z.string().min(1).max(240).transform(val => val.trim())
});

export const createQuestionSchema = z.object({
  prompt: z.string().min(1).max(1000).transform(val => val.trim()),
  options: z.array(questionOptionSchema).length(4, 'Must provide exactly 4 options (A, B, C, D)'),
  correctOptionId: optionIdSchema,
  explanation: z.string().max(1500).optional().transform(val => val ? val.trim() : undefined)
}).refine(data => {
  const ids = data.options.map(o => o.id);
  return new Set(ids).size === 4 && ['A', 'B', 'C', 'D'].every(id => ids.includes(id));
}, { message: 'Options must uniquely contain A, B, C, and D' });

export const createQuestionSetSchema = z.object({
  title: z.string().min(1).max(120).transform(val => val.trim()),
  difficultyLabel: z.string().max(50).default('Standard'),
  fiveQuestionVersionIds: z.array(z.string()).length(5, 'Must specify exactly 5 question versions'),
  reserveQuestionVersionIds: z.array(z.string()).min(1, 'Must specify at least 1 reserve question version')
}).refine(data => {
  const allIds = [...data.fiveQuestionVersionIds, ...data.reserveQuestionVersionIds];
  return new Set(allIds).size === allIds.length;
}, { message: 'Question versions cannot be duplicated between primary and reserve sets' });

// Seat Claim Rotation
export const seatClaimSchema = z.object({
  participantId: z.string().min(1, 'Participant ID is required')
});

// Session Creation
export const createSessionSchema = z.object({
  participantIds: z.array(z.string()).length(6, 'Must specify exactly 6 participant IDs'),
  bigShotParticipantId: z.string().min(1, 'Big Shot participant ID is required'),
  questionSetVersionId: z.string().min(1, 'Question set version ID is required'),
  eventId: z.string().optional()
}).refine(data => {
  return new Set(data.participantIds).size === 6;
}, { message: 'All 6 participants must be distinct' }).refine(data => {
  return data.participantIds.includes(data.bigShotParticipantId);
}, { message: 'Big Shot must be one of the 6 selected participants' });

// Auth Login (Organizer / Host)
export const loginSchema = z.object({
  email: z.string().email().transform(val => val.trim().toLowerCase()),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

// Admin Login (Admin Key)
export const adminLoginSchema = z.object({
  adminKey: z.string({ required_error: 'Admin key is required' })
    .min(1, 'Admin key cannot be empty')
    .transform(val => val.trim())
});

// Player Login / Seat Claim
export const playerLoginSchema = z.object({
  roomCode: roomCodeSchema,
  participantCode: participantCodeSchema,
  claimSecret: claimSecretSchema.optional(),
  entryKey: claimSecretSchema.optional()
}).refine(data => Boolean(data.claimSecret || data.entryKey), {
  message: 'Claim secret or entry key is required'
});

export const updateQuestionSchema = z.object({
  prompt: z.string().min(1).max(1000).optional().transform(val => val ? val.trim() : undefined),
  options: z.array(questionOptionSchema).length(4).optional(),
  correctOptionId: optionIdSchema.optional(),
  explanation: z.string().max(1500).optional().transform(val => val ? val.trim() : undefined),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional()
});

export const updateQuestionSetSchema = z.object({
  title: z.string().min(1).max(120).optional().transform(val => val ? val.trim() : undefined),
  difficultyLabel: z.string().max(50).optional(),
  fiveQuestionVersionIds: z.array(z.string()).length(5).optional(),
  reserveQuestionVersionIds: z.array(z.string()).min(1).optional(),
  status: z.enum([QUESTION_SET_STATUS.DRAFT, QUESTION_SET_STATUS.PUBLISHED, QUESTION_SET_STATUS.ARCHIVED]).optional()
});

export const mongoIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid resource ID')
});

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  query: z.string().max(100).optional(),
  status: z.string().max(50).optional()
});

// Award resolution
export const awardResolutionSchema = z.object({
  participantIds: z.array(z.string()).min(1),
  decision: z.string().min(3).max(500),
  reason: z.string().min(3).max(500)
});
