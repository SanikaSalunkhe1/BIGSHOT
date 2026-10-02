import { AppError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

export function errorHandler(err, req, res, next) {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();

  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let message = 'An unexpected internal error occurred';
  let fieldErrors = {};

  if (err instanceof AppError) {
    statusCode = err.status;
    errorCode = err.code;
    message = err.message;
    fieldErrors = err.fieldErrors || {};
    logger.warn('AppError handled', { statusCode, errorCode, message, fieldErrors });
  } else if (err.name === 'ValidationError') {
    // Mongoose validation error
    statusCode = 422;
    errorCode = 'INVALID_INPUT';
    message = 'Validation failed';
    for (const [key, val] of Object.entries(err.errors || {})) {
      fieldErrors[key] = val.message;
    }
    logger.warn('Mongoose ValidationError', { statusCode, errorCode, message, fieldErrors });
  } else if (err.name === 'CastError') {
    statusCode = 422;
    errorCode = 'INVALID_INPUT';
    message = `Invalid format for field ${err.path}`;
    logger.warn('Mongoose CastError', { statusCode, errorCode, message, path: err.path });
  } else if (err.code === 11000) {
    // Duplicate key in Mongo
    statusCode = 409;
    errorCode = 'DUPLICATE_RESOURCE';
    message = 'A duplicate resource already exists';
    logger.warn('Mongoose DuplicateKey', { statusCode, errorCode, message });
  } else {
    logger.error('Unhandled server error', {
      requestId,
      error: err.message,
      stack: err.stack
    });
  }

  res.status(statusCode).json({
    error: {
      code: errorCode,
      message,
      fieldErrors
    },
    meta: {
      requestId,
      serverNow: Date.now()
    }
  });
}
