import mongoose from 'mongoose';
import { config } from './env.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../errors/AppError.js';

let isConnected = false;

export async function connectDatabase(uri = config.MONGODB_URI) {
  if (isConnected) {
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true
    });
    isConnected = true;
    logger.info('Connected to MongoDB', { uri: uri.replace(/:\/\/.*@/, '://***@') });
    return conn;
  } catch (err) {
    logger.error('MongoDB connection error', { error: err.message });
    throw err;
  }
}

export async function disconnectDatabase() {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info('Disconnected from MongoDB');
  }
}

/**
 * Executes a function within a MongoDB multi-document transaction.
 * Retries on transient transaction errors.
 * @template T
 * @param {(session: mongoose.ClientSession) => Promise<T>} fn 
 * @param {number} maxRetries 
 * @returns {Promise<T>}
 */
export async function withTransaction(fn, maxRetries = 3) {
  let attempts = 0;

  while (attempts < maxRetries) {
    attempts++;
    const session = await mongoose.startSession();
    try {
      session.startTransaction({
        readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority' }
      });

      const result = await fn(session);

      await session.commitTransaction();
      return result;
    } catch (err) {
      await session.abortTransaction().catch(() => {});

      // Check if error is retryable transient transaction error
      const isTransient = err?.errorLabels?.has?.('TransientTransactionError') ||
        err?.message?.includes('WriteConflict') ||
        err?.code === 112; // WriteConflict code

      if (isTransient && attempts < maxRetries) {
        logger.warn('Retrying transaction due to transient conflict', { attempt: attempts, error: err.message });
        await new Promise(r => setTimeout(r, 50 * attempts));
        continue;
      }

      if (err instanceof AppError) {
        throw err;
      }

      if (isTransient) {
        throw AppError.transactionFailure('Write conflict detected. Please retry your request.');
      }

      throw err;
    } finally {
      await session.endSession();
    }
  }

  throw AppError.transactionFailure();
}
