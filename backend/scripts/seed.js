import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import {
  Event,
  Organizer,
  Participant,
  QuestionVersion,
  QuestionSet
} from '../src/models/index.js';
import { ACTOR_TYPES, QUESTION_SET_STATUS } from '../src/config/constants.js';
import { technicalQuestionsPool } from '../src/scripts/questionsData.js';

export async function runSeed({ mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bigshot', silent = false } = {}) {
  const log = (...args) => {
    if (!silent) console.log(...args);
  };

  const isConnected = mongoose.connection.readyState === 1;
  if (!isConnected) {
    await mongoose.connect(mongoUri);
    log('Connected to MongoDB for seeding');
  }

  // 1. Seed or update Default Active Event
  let event = await Event.findOne({ slug: 'technitude-2026' });
  if (!event) {
    event = await Event.create({
      slug: 'technitude-2026',
      title: 'Technitude 2026 Championship',
      themeLabel: 'Digital Apocalypse',
      timezone: 'Asia/Kolkata',
      rulesVersion: '1.0.0',
      status: 'ACTIVE',
      leaderboardVersion: 1
    });
    log('Created default Event: technitude-2026');
  } else {
    log('Event technitude-2026 already exists');
  }

  // 2. Seed Default Host and Admin Organizers
  const defaultPasswordHash = await bcrypt.hash('Password123!', 10);

  let host = await Organizer.findOne({ emailNormalized: 'host@technitude.org' });
  if (!host) {
    host = await Organizer.create({
      emailNormalized: 'host@technitude.org',
      passwordHash: defaultPasswordHash,
      role: ACTOR_TYPES.HOST,
      eventIds: [event._id],
      enabled: true
    });
    log('Created default Host: host@technitude.org');
  }

  let admin = await Organizer.findOne({ emailNormalized: 'admin@technitude.org' });
  if (!admin) {
    admin = await Organizer.create({
      emailNormalized: 'admin@technitude.org',
      passwordHash: defaultPasswordHash,
      role: ACTOR_TYPES.ADMIN,
      eventIds: [event._id],
      enabled: true
    });
    log('Created default Admin: admin@technitude.org');
  }

  // 3. Seed Deterministic Synthetic Players (P001 to P006)
  const syntheticPlayers = [
    { code: 'P001', name: 'Alex Parker', displayName: 'Alpha Cipher', college: 'Tech Institute' },
    { code: 'P002', name: 'Bella Thorne', displayName: 'Beta Terminal', college: 'State University' },
    { code: 'P003', name: 'Charlie Dave', displayName: 'Gamma Vector', college: 'City College' },
    { code: 'P004', name: 'Diana Prince', displayName: 'Delta Matrix', college: 'Tech Institute' },
    { code: 'P005', name: 'Ethan Hunt', displayName: 'Epsilon Logic', college: 'National Academy' },
    { code: 'P006', name: 'Fiona Gallagher', displayName: 'Zeta Null', college: 'Metro University' }
  ];

  const participants = [];
  for (const sp of syntheticPlayers) {
    let p = await Participant.findOne({ eventId: event._id, participantCode: sp.code });
    if (!p) {
      p = await Participant.create({
        eventId: event._id,
        participantCode: sp.code,
        name: sp.name,
        displayName: sp.displayName,
        college: sp.college,
        activeSessionId: null,
        completedScoredSessionId: null
      });
      log(`Created participant: ${sp.code} (${sp.displayName})`);
    }
    participants.push(p);
  }

  // 4. Seed Questions (5 Primary + 2 Reserve)
  const questionFixtures = technicalQuestionsPool.map(q => ({
    qId: q.questionId,
    prompt: q.prompt,
    options: q.options,
    correctOptionId: q.correctOptionId,
    explanation: q.explanation,
    questionType: q.questionType || 'MCQ',
    difficulty: q.difficulty || 'MEDIUM',
    topic: q.topic || 'General'
  }));

  const qvDocs = [];
  for (const q of questionFixtures) {
    let qv = await QuestionVersion.findOne({ questionId: q.qId, version: 1 });
    if (!qv) {
      qv = await QuestionVersion.create({
        questionId: q.qId,
        version: 1,
        prompt: q.prompt,
        options: q.options,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
        questionType: q.questionType,
        difficulty: q.difficulty,
        topic: q.topic,
        authorId: admin._id,
        status: 'PUBLISHED'
      });
      log(`Created QuestionVersion: ${q.qId} v1`);
    }
    qvDocs.push(qv);
  }

  const primaryQVs = qvDocs.slice(0, 5);
  const reserveQVs = qvDocs.slice(5);

  // 5. Seed QuestionSet
  let questionSet = await QuestionSet.findOne({
    eventId: event._id,
    title: 'Technitude 2026 Official Championship Set'
  });

  if (!questionSet) {
    questionSet = await QuestionSet.create({
      eventId: event._id,
      title: 'Technitude 2026 Official Championship Set',
      version: 1,
      fiveQuestionVersionIds: primaryQVs.map(q => q._id),
      reserveQuestionVersionIds: reserveQVs.map(q => q._id),
      difficultyLabel: 'Championship',
      status: QUESTION_SET_STATUS.PUBLISHED
    });
    log('Created QuestionSet: Technitude 2026 Official Championship Set');
  }

  log('Seed finished successfully!');
  return {
    event,
    host,
    admin,
    participants,
    questionSet,
    primaryQVs,
    reserveQVs
  };
}

// Direct execution CLI runner
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSeed()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed script error:', err);
      process.exit(1);
    });
}
