import { ERROR_CODES } from '../config/constants.js';

export class AppError extends Error {
  /**
   * @param {string} code - Stable error code from ERROR_CODES
   * @param {string} message - Human-readable description
   * @param {number} status - HTTP status code
   * @param {Record<string, string>} [fieldErrors] - Field-level errors for validation
   * @param {Record<string, any>} [details] - Non-sensitive error context
   */
  constructor(code, message, status = 400, fieldErrors = {}, details = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  static invalidInput(message = 'Invalid input provided', fieldErrors = {}) {
    return new AppError(ERROR_CODES.INVALID_INPUT, message, 422, fieldErrors);
  }

  static unauthorized(message = 'Authentication required') {
    return new AppError(ERROR_CODES.UNAUTHORIZED, message, 401);
  }

  static forbidden(message = 'Access forbidden for this role or seat') {
    return new AppError(ERROR_CODES.FORBIDDEN, message, 403);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(ERROR_CODES.NOT_FOUND, message, 404);
  }

  static phaseConflict(message = 'Action not allowed in current phase', details = {}) {
    return new AppError(ERROR_CODES.PHASE_CONFLICT, message, 409, {}, details);
  }

  static staleState(message = 'The session state has changed. Please refresh.', details = {}) {
    return new AppError(ERROR_CODES.STALE_STATE, message, 409, {}, details);
  }

  static deadlineExpired(message = 'Deadline has expired for this action') {
    return new AppError(ERROR_CODES.DEADLINE_EXPIRED, message, 409);
  }

  static duplicateParticipant(message = 'Participant code already registered for this event') {
    return new AppError(ERROR_CODES.DUPLICATE_PARTICIPANT, message, 409);
  }

  static seatUnavailable(message = 'Seat is not available or already assigned') {
    return new AppError(ERROR_CODES.SEAT_UNAVAILABLE, message, 409);
  }

  static invalidCredential(message = 'Invalid room code, participant code, or claim secret') {
    return new AppError(ERROR_CODES.INVALID_CREDENTIAL, message, 401);
  }

  static answerAlreadySaved(message = 'An answer has already been submitted for this round attempt') {
    return new AppError(ERROR_CODES.ANSWER_ALREADY_SAVED, message, 409);
  }

  static invalidTarget(message = 'Target seat is ineligible (must have lives > 0 and not be yourself)') {
    return new AppError(ERROR_CODES.INVALID_TARGET, message, 422);
  }

  static paused(message = 'Session is currently paused') {
    return new AppError(ERROR_CODES.PAUSED, message, 409);
  }

  static idempotencyMismatch(message = 'Command ID was reused with a different request payload') {
    return new AppError(ERROR_CODES.IDEMPOTENCY_MISMATCH, message, 409);
  }

  static rateLimited(message = 'Too many requests. Please wait and try again.') {
    return new AppError(ERROR_CODES.RATE_LIMITED, message, 429);
  }

  static roundSuperseded(message = 'This round attempt was voided or superseded') {
    return new AppError(ERROR_CODES.ROUND_SUPERSEDED, message, 409);
  }

  static transactionFailure(message = 'Transaction aborted due to concurrent modification. Please retry.') {
    return new AppError(ERROR_CODES.TRANSACTION_FAILURE, message, 409);
  }

  static internalError(message = 'An internal server error occurred') {
    return new AppError(ERROR_CODES.INTERNAL_ERROR, message, 500);
  }
}
