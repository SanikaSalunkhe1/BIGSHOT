import crypto from 'crypto';
import { ROOM_CODE_CHARSET } from '../config/constants.js';

/**
 * Computes SHA-256 hash of a string.
 * @param {string} input 
 * @returns {string} hex digest
 */
export function sha256(input) {
  return crypto.createHash('sha256').update(String(input)).digest('hex');
}

/**
 * Generates a high-entropy random token (e.g. for session cookies or claim secrets).
 * @param {number} bytes - Number of random bytes (default 32 = 256 bits)
 * @returns {string} hex string
 */
export function generateSecureToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Generates an uppercase collision-resistant room code.
 * @param {number} length 
 * @returns {string}
 */
export function generateRoomCode(length = 6) {
  let result = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += ROOM_CODE_CHARSET[bytes[i] % ROOM_CODE_CHARSET.length];
  }
  return result;
}

/**
 * Constant-time comparison to prevent timing attacks.
 * Uses SHA-256 digests to ensure fixed-length buffers for comparison.
 * @param {string} a 
 * @param {string} b 
 * @returns {boolean}
 */
export function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Generates a SHA-256 hash of a normalized request payload for idempotency checking.
 * @param {any} body 
 * @returns {string}
 */
export function hashPayload(body) {
  const normalized = JSON.stringify(body || {}, Object.keys(body || {}).sort());
  return sha256(normalized);
}
