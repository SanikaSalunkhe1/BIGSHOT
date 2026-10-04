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
  const questionFixtures = [
    {
      qId: 'Q01',
      prompt: 'What does CSS stand for in web technology?',
      options: [
        { id: 'A', text: 'Computer Style Sheets' },
        { id: 'B', text: 'Cascading Style Sheets' },
        { id: 'C', text: 'Creative Style System' },
        { id: 'D', text: 'Colorful Style Sheets' }
      ],
      correctOptionId: 'B',
      explanation: 'CSS stands for Cascading Style Sheets.'
    },
    {
      qId: 'Q02',
      prompt: 'Which data structure follows the First-In, First-Out (FIFO) principle?',
      options: [
        { id: 'A', text: 'Stack' },
        { id: 'B', text: 'Queue' },
        { id: 'C', text: 'Binary Tree' },
        { id: 'D', text: 'Hash Map' }
      ],
      correctOptionId: 'B',
      explanation: 'A Queue operates under FIFO principle.'
    },
    {
      qId: 'Q03',
      prompt: 'In cryptographic hash functions, what is the output length of SHA-256 in bits?',
      options: [
        { id: 'A', text: '128 bits' },
        { id: 'B', text: '256 bits' },
        { id: 'C', text: '512 bits' },
        { id: 'D', text: '1024 bits' }
      ],
      correctOptionId: 'B',
      explanation: 'SHA-256 produces a 256-bit hash digest.'
    },
    {
      qId: 'Q04',
      prompt: 'What is the primary transport protocol used by WebSocket connections?',
      options: [
        { id: 'A', text: 'UDP' },
        { id: 'B', text: 'TCP' },
        { id: 'C', text: 'ICMP' },
        { id: 'D', text: 'SCTP' }
      ],
      correctOptionId: 'B',
      explanation: 'WebSockets operate over a single, long-lived TCP connection.'
    },
    {
      qId: 'Q05',
      prompt: 'In ACID properties of database transactions, what does the letter "I" represent?',
      options: [
        { id: 'A', text: 'Integrity' },
        { id: 'B', text: 'Isolation' },
        { id: 'C', text: 'Immutable' },
        { id: 'D', text: 'Indexed' }
      ],
      correctOptionId: 'B',
      explanation: 'Isolation ensures that concurrent transactions do not interfere with each other.'
    },
    {
      qId: 'Q06_RES',
      prompt: 'Which HTTP response status code represents "409 Conflict"?',
      options: [
        { id: 'A', text: '400 Bad Request' },
        { id: 'B', text: '404 Not Found' },
        { id: 'C', text: '409 Conflict' },
        { id: 'D', text: '422 Unprocessable Entity' }
      ],
      correctOptionId: 'C',
      explanation: '409 indicates a request conflict with the current state of the resource.'
    },
    {
      qId: 'Q07_RES',
      prompt: 'What is the time complexity of searching an element in a balanced Binary Search Tree?',
      options: [
        { id: 'A', text: 'O(1)' },
        { id: 'B', text: 'O(log N)' },
        { id: 'C', text: 'O(N)' },
        { id: 'D', text: 'O(N log N)' }
      ],
      correctOptionId: 'B',
      explanation: 'A balanced BST provides O(log N) search complexity.'
    }
  ];

  const qvDocs = [];
  for (const q of questionFixtures) {
    let qv = await QuestionVersion.findOne({ questionId: q.qId, version: 1 });
    if (!qv) {
      qv = await QuestionVersion.create({
        eventId: event._id,
        questionId: q.qId,
        version: 1,
        prompt: q.prompt,
        options: q.options,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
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
