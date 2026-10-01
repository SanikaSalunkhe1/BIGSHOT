import rateLimit from 'express-rate-limit';
import { AppError } from '../errors/AppError.js';

const isTest = process.env.NODE_ENV === 'test';

export const loginLimiter = isTest
  ? (req, res, next) => next()
  : rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 10,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res, next) => {
        next(AppError.rateLimited('Too many login attempts. Please try again later.'));
      }
    });

export const joinClaimLimiter = isTest
  ? (req, res, next) => next()
  : rateLimit({
      windowMs: 5 * 60 * 1000, // 5 minutes
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res, next) => {
        next(AppError.rateLimited('Too many join attempts. Please try again shortly.'));
      }
    });

export const generalApiLimiter = isTest
  ? (req, res, next) => next()
  : rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res, next) => {
        next(AppError.rateLimited('Rate limit exceeded. Please slow down.'));
      }
    });
