import bcrypt from 'bcryptjs';
import { Event, Organizer, Participant, QuestionVersion, QuestionSet } from '../../src/models/index.js';
import { ACTOR_TYPES, QUESTION_SET_STATUS } from '../../src/config/constants.js';

export async function seedSyntheticEventAndData(slug = 'technitude-test') {
  // 1. Create Event
  const event = await Event.create({
    slug,
    title: 'Technitude 2026 - Big Shot Tournament',
    themeLabel: 'Digital Apocalypse',
    timezone: 'Asia/Kolkata',
    rulesVersion: '1.0.0',
    status: 'ACTIVE',
    leaderboardVersion: 1
  });

  // 2. Create Host & Admin Organizers
  const passwordHash = await bcrypt.hash('Password123!', 8);

  const host = await Organizer.create({
    emailNormalized: `host-${slug}@technitude.org`.toLowerCase(),
    passwordHash,
    role: ACTOR_TYPES.HOST,
    eventIds: [event._id],
    enabled: true
  });

  const admin = await Organizer.create({
    emailNormalized: `admin-${slug}@technitude.org`.toLowerCase(),
    passwordHash,
    role: ACTOR_TYPES.ADMIN,
    eventIds: [event._id],
    enabled: true
  });

  // 3. Create 6 Synthetic Participants (P001 - P006)
  const participantData = [
    { code: 'P001', name: 'Alpha Participant', displayName: 'Alpha Cipher', college: 'Tech Institute' },
    { code: 'P002', name: 'Beta Participant', displayName: 'Beta Terminal', college: 'Data College' },
    { code: 'P003', name: 'Gamma Participant', displayName: 'Gamma Vector', college: 'Cyber Academy' },
    { code: 'P004', name: 'Delta Participant', displayName: 'Delta Matrix', college: 'Quantum University' },
    { code: 'P005', name: 'Epsilon Participant', displayName: 'Epsilon Logic', college: 'Code College' },
    { code: 'P006', name: 'Zeta Participant', displayName: 'Zeta Null', college: 'Silicon Institute' }
  ];

  const participants = await Promise.all(
    participantData.map(p =>
      Participant.create({
        eventId: event._id,
        participantCode: `${slug}-${p.code}`,
        name: p.name,
        displayName: p.displayName,
        college: p.college,
        privateContact: `+91-9876543210` // Synthetic dummy
      })
    )
  );

  // 4. Create 5 Primary MCQs + 2 Reserve MCQs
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
    // Reserve Questions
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

  const qvDocs = await Promise.all(
    questionFixtures.map(q =>
      QuestionVersion.create({
        eventId: event._id,
        questionId: `${slug}-${q.qId}`,
        version: 1,
        prompt: q.prompt,
        options: q.options,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
        authorId: admin._id,
        status: 'PUBLISHED'
      })
    )
  );

  const primaryQVs = qvDocs.slice(0, 5);
  const reserveQVs = qvDocs.slice(5);

  // 5. Create QuestionSet
  const questionSet = await QuestionSet.create({
    eventId: event._id,
    title: 'Technitude 2026 Official Championship Set',
    version: 1,
    fiveQuestionVersionIds: primaryQVs.map(q => q._id),
    reserveQuestionVersionIds: reserveQVs.map(q => q._id),
    difficultyLabel: 'Championship',
    status: QUESTION_SET_STATUS.PUBLISHED
  });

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
