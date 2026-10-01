import { config } from '../config/env.js';

const LOG_LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

const currentLevel = LOG_LEVELS[config.LOG_LEVEL] || LOG_LEVELS.info;

/**
 * Strips sensitive keys (passwords, tokens, secrets, correct answers) before logging.
 * @param {any} obj 
 * @returns {any}
 */
export function sanitizeLogData(obj) {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeLogData);
  }

  const SENSITIVE_KEYS = new Set([
    'password',
    'passwordHash',
    'token',
    'tokenHash',
    'claimSecret',
    'claimSecretHash',
    'correctOptionId',
    'correctAnswer',
    'privateContact',
    'secret'
  ]);

  const sanitized = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k)) {
      sanitized[k] = '[REDACTED]';
    } else if (typeof v === 'object' && v !== null) {
      sanitized[k] = sanitizeLogData(v);
    } else {
      sanitized[k] = v;
    }
  }
  return sanitized;
}

function log(level, message, meta = {}) {
  if (LOG_LEVELS[level] < currentLevel) {
    return;
  }

  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...sanitizeLogData(meta)
  };

  const str = JSON.stringify(logEntry);
  if (level === 'error') {
    console.error(str);
  } else if (level === 'warn') {
    console.warn(str);
  } else {
    console.log(str);
  }
}

export const logger = {
  debug: (msg, meta) => log('debug', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  error: (msg, meta) => log('error', msg, meta)
};
