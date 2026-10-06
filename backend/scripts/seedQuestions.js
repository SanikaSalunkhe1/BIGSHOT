import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { QuestionVersion, Organizer, Event } from '../models/index.js';

dotenv.config();

const questions = [
  // MCQ - Easy
  {
    questionId: 'Q-001',
    prompt: 'What does "M" stand for in MERN stack?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'MySQL' },
      { id: 'B', text: 'MongoDB' },
      { id: 'C', text: 'MariaDB' },
      { id: 'D', text: 'Memcached' }
    ],
    correctOptionId: 'B',
    explanation: 'MERN stands for MongoDB, Express, React, Node.js.'
  },
  // True/False - Medium
  {
    questionId: 'Q-002',
    prompt: 'In JavaScript, the "===" operator checks for both value and type equality.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'The strict equality operator (===) checks whether its two operands are equal, returning a Boolean result without attempting to convert them to a common type.'
  },
  // Scenario-Based - Medium
  {
    questionId: 'Q-003',
    prompt: 'A user reports that your React web application is extremely slow when rendering a list of 10,000 items. What is the most effective approach to solve this performance issue?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Frontend/MERN',
    options: [
      { id: 'A', text: 'Move the list to a separate HTML file' },
      { id: 'B', text: 'Implement virtual scrolling (windowing) for the list' },
      { id: 'C', text: 'Use CSS to hide items that are off-screen' },
      { id: 'D', text: 'Upgrade the server to have more RAM' }
    ],
    correctOptionId: 'B',
    explanation: 'Virtual scrolling (like react-window) only renders the DOM nodes that are currently visible in the viewport, significantly reducing rendering time and memory usage.'
  },
  // Add more as needed, this is just a seed to get started
  {
    questionId: 'Q-004',
    prompt: 'Which data structure uses LIFO (Last In First Out) principle?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'Queue' },
      { id: 'B', text: 'Tree' },
      { id: 'C', text: 'Stack' },
      { id: 'D', text: 'Graph' }
    ],
    correctOptionId: 'C',
    explanation: 'A stack follows the LIFO principle, where the last element added is the first one to be removed.'
  },
  {
    questionId: 'Q-005',
    prompt: 'A "git rebase" command merges branches by creating a new merge commit.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. Git rebase rewrites commit history by moving the base of a branch, whereas git merge creates a new merge commit.'
  }
];

async function seed() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bigshot';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Optional: find an organizer to associate as author
    let organizer = await Organizer.findOne();
    const authorId = organizer ? organizer._id : null;

    let inserted = 0;

    for (const q of questions) {
      // Upsert based on questionId
      const exists = await QuestionVersion.findOne({ questionId: q.questionId, version: 1 });
      if (!exists) {
        await QuestionVersion.create({
          ...q,
          version: 1,
          authorId,
          status: 'PUBLISHED'
        });
        inserted++;
      }
    }

    console.log(`Seeded ${inserted} new questions successfully!`);
  } catch (error) {
    console.error('Error seeding questions:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seed();
