import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';

let replSet = null;

export async function setupTestDatabase() {
  if (!replSet) {
    replSet = await MongoMemoryReplSet.create({
      replSet: { count: 1 }
    });
  }

  if (mongoose.connection.readyState === 0) {
    const uri = replSet.getUri();
    await mongoose.connect(uri, { autoIndex: true });
  }
}

export async function teardownTestDatabase() {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  } catch {}

  try {
    if (replSet) {
      await replSet.stop();
      replSet = null;
    }
  } catch {}
}

export async function clearDatabase() {
  if (mongoose.connection.readyState !== 1) {
    await setupTestDatabase();
  }
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
}

export function createTestApp() {
  return createApp();
}
